import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  Code2,
  Database,
  ExternalLink,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  MailQuestion,
  Megaphone,
  Menu,
  SearchCheck,
  ShieldCheck,
  Sliders,
  TrendingUp,
  X,
} from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import { TekHoodLogo } from '../components/brand/BrandLogo';
import AdminLogin from '../components/admin/AdminLogin';
import AdminOverview from '../components/admin/AdminOverview';
import { ProductCatalogModule, ServicesModule } from '../components/admin/CatalogModules';
import {
  BlogsAnnouncementsModule,
  CareersModule,
  CaseStudiesModule,
} from '../components/admin/EditorialModules';
import { CustomerLeadsModule, EnquiriesModule } from '../components/admin/CrmModules';
import {
  MediaLibraryModule,
  SeoMetadataModule,
  WebsiteContentModule,
} from '../components/admin/BrandMediaSeoModules';
import { SecurityAuditModule } from '../components/admin/SecurityAuditModule';
import { useSiteData } from '../context/SiteDataContext';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import {
  INACTIVITY_TIMEOUT_MS,
  ROLE_LABELS,
  clearAdminSession,
  hasModuleAccess,
  loadAdminSession,
  saveAdminSession,
  touchAdminSession,
} from '../utils/adminSecurity';

const NAV_GROUPS = [
  {
    group: 'Control Plane',
    items: [
      { key: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    ],
  },
  {
    group: 'Catalog & Platforms',
    items: [
      { key: 'services', label: 'Services & ERP', icon: Code2 },
      { key: 'saas-products', label: 'SaaS Products', icon: Layers },
      { key: 'digital-platforms', label: 'Digital Platforms', icon: Globe },
    ],
  },
  {
    group: 'Editorial & Talent',
    items: [
      { key: 'case-studies', label: 'Case Studies', icon: FileText },
      { key: 'blogs-announcements', label: 'Blogs & Announcements', icon: Megaphone },
      { key: 'careers', label: 'Career Opportunities', icon: Briefcase },
    ],
  },
  {
    group: 'CRM & Intake',
    items: [
      { key: 'enquiries', label: 'Business Enquiries', icon: MailQuestion },
      { key: 'leads', label: 'Customer Leads', icon: TrendingUp },
    ],
  },
  {
    group: 'Brand, Media & SEO',
    items: [
      { key: 'media', label: 'Website Media', icon: ImageIcon },
      { key: 'seo', label: 'SEO Metadata', icon: SearchCheck },
      { key: 'content', label: 'Website Content', icon: Sliders },
    ],
  },
  {
    group: 'Governance',
    items: [
      { key: 'security-audit', label: 'Security & Audit Log', icon: ShieldCheck },
    ],
  },
];

export default function AdminPage() {
  const [session, setSession] = useState(loadAdminSession);
  const [activeModule, setActiveModule] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [seeding, setSeeding] = useState(false);

  const {
    enquiries,
    dbStatus,
    dbError,
    refreshFromSupabase,
    seedSupabaseNow,
    recordSecurityEvent,
  } = useSiteData();

  const notify = useCallback((message, tone = 'success') => {
    setToast({ id: Date.now(), message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Hydrate existing Supabase Auth session if present
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!active || !data?.session?.user) return;
      const { data: profile } = await supabase
        .from('admin_profiles')
        .select('*')
        .eq('user_id', data.session.user.id)
        .maybeSingle();
      if (profile && active) {
        const nextSession = {
          token: data.session.access_token,
          operatorId: profile.user_id,
          email: profile.email,
          name: profile.name,
          title: profile.title,
          role: profile.role,
          authSource: 'supabase',
          issuedAt: Date.now(),
          expiresAt: Date.now() + 4 * 60 * 60 * 1000,
          lastActivityAt: Date.now(),
        };
        saveAdminSession(nextSession);
        setSession(nextSession);
        refreshFromSupabase({ includeProtected: true });
      }
    });
    return () => {
      active = false;
    };
  }, [refreshFromSupabase]);

  // Activity & inactivity session guard
  useEffect(() => {
    if (!session) return;
    const onActivity = () => touchAdminSession();
    window.addEventListener('pointerdown', onActivity);
    window.addEventListener('keydown', onActivity);

    const interval = setInterval(() => {
      const fresh = loadAdminSession();
      if (!fresh || (fresh.lastActivityAt && Date.now() - fresh.lastActivityAt > INACTIVITY_TIMEOUT_MS)) {
        clearAdminSession();
        if (supabase && session.authSource === 'supabase') {
          supabase.auth.signOut().catch(() => {});
        }
        setSession(null);
      }
    }, 30000);

    return () => {
      window.removeEventListener('pointerdown', onActivity);
      window.removeEventListener('keydown', onActivity);
      clearInterval(interval);
    };
  }, [session]);

  const handleAuthenticated = async (nextSession) => {
    setSession(nextSession);
    setActiveModule('overview');
    if (nextSession.authSource === 'supabase') {
      await refreshFromSupabase({ includeProtected: true });
    }
    recordSecurityEvent(
      nextSession,
      'AUTH_LOGIN',
      `Operator ${nextSession.email} (${ROLE_LABELS[nextSession.role]}) signed in.`
    );
    notify(`Signed in as ${nextSession.name}.`);
  };

  const handleSignOut = async () => {
    if (session) {
      recordSecurityEvent(session, 'AUTH_LOGOUT', `Operator ${session.email} signed out.`);
    }
    clearAdminSession();
    if (supabase && session?.authSource === 'supabase') {
      await supabase.auth.signOut().catch(() => {});
    }
    setSession(null);
  };

  const handleSeedDatabase = async () => {
    setSeeding(true);
    const res = await seedSupabaseNow(session);
    setSeeding(false);
    if (res.ok) {
      notify('Seeded all UK TekHood tables into Supabase PostgreSQL.');
    } else {
      notify(res.error || 'Failed to seed Supabase database.', 'error');
    }
  };

  const selectModule = (key) => {
    if (!session || !hasModuleAccess(session.role, key)) return;
    setActiveModule(key);
    setMobileMenuOpen(false);
  };

  const newEnquiryCount = enquiries.filter((e) => e.status === 'New').length;

  return (
    <>
      <PageMeta
        title="Admin Control Plane"
        description="Protected dynamic administration console for UK TekHood Pvt Ltd."
        path="/admin"
        robots="noindex, nofollow"
      />

      {!session ? (
        <AdminLogin onAuthenticated={handleAuthenticated} />
      ) : (
        <div className="min-h-screen flex bg-[#FAF8F4] text-[#0C131F]">
          {/* Desktop Sidebar */}
          <aside
            aria-label="Admin navigation"
            className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0C131F] text-slate-200 border-r border-white/10"
          >
            <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
              <Link to="/" aria-label="UK TekHood Home">
                <TekHoodLogo variant="dark" showSubtitle size="sm" />
              </Link>
              <span className="rounded bg-[#C8102E] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                Admin
              </span>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
              {NAV_GROUPS.map((grp) => (
                <div key={grp.group} className="space-y-1">
                  <p className="px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                    {grp.group}
                  </p>
                  {grp.items.map((item) => {
                    const Icon = item.icon;
                    const allowed = hasModuleAccess(session.role, item.key);
                    const active = activeModule === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        disabled={!allowed}
                        onClick={() => selectModule(item.key)}
                        className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[#C8102E] text-white'
                            : allowed
                            ? 'text-slate-300 hover:bg-white/8 hover:text-white cursor-pointer'
                            : 'text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {!allowed ? (
                          <Lock className="h-3.5 w-3.5 shrink-0 opacity-60" />
                        ) : item.key === 'enquiries' && newEnquiryCount > 0 ? (
                          <span className="rounded-full bg-[#F5A623] px-2 py-0.5 text-[10px] font-extrabold text-[#0C131F]">
                            {newEnquiryCount}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ))}
            </nav>

            <div className="p-4 border-t border-white/10 space-y-3">
              <div className="rounded-xl bg-[#131D2D] p-3">
                <p className="text-xs font-bold text-white truncate">{session.name}</p>
                <p className="text-[11px] text-[#F5A623] font-semibold">
                  {ROLE_LABELS[session.role]}
                </p>
                <p className="text-[10px] text-slate-400 truncate mt-0.5">
                  {session.email} · {session.authSource === 'supabase' ? 'Supabase Auth' : 'Local Mode'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="min-h-[40px] w-full inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 text-xs font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out & Lock</span>
              </button>
            </div>
          </aside>

          {/* Main Workspace */}
          <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
            <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E7DEC9] px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((p) => !p)}
                  aria-label="Toggle admin menu"
                  aria-expanded={mobileMenuOpen}
                  className="lg:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#E2DDD4] text-[#0C131F]"
                >
                  {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C8102E]">
                    UK TekHood CMS & CRM
                  </p>
                  <h1 className="font-display text-base font-bold text-[#0C131F]">
                    {NAV_GROUPS.flatMap((g) => g.items).find((i) => i.key === activeModule)?.label ||
                      'Admin Console'}
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span
                  className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
                    dbStatus === 'connected_seeded'
                      ? 'bg-emerald-100 text-emerald-800'
                      : dbStatus === 'connected_empty' || dbStatus === 'schema_missing'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  <Database className="h-3 w-3" />
                  {dbStatus === 'connected_seeded'
                    ? 'Supabase Live'
                    : dbStatus === 'connected_empty'
                    ? 'Supabase Empty'
                    : dbStatus === 'schema_missing'
                    ? 'Apply schema.sql'
                    : 'Local Cache'}
                </span>

                <Link
                  to="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3.5 text-xs font-semibold text-[#0C131F] hover:border-[#C8102E]"
                >
                  <span>View Live Site</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="lg:hidden min-h-[38px] inline-flex items-center gap-1.5 rounded-lg bg-[#0C131F] px-3 text-xs font-semibold text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Lock</span>
                </button>
              </div>
            </header>

            {/* Mobile Drawer */}
            {mobileMenuOpen && (
              <div className="lg:hidden border-b border-[#E7DEC9] bg-[#0C131F] text-slate-200 p-4 space-y-4">
                {NAV_GROUPS.map((grp) => (
                  <div key={grp.group} className="space-y-1">
                    <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {grp.group}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                      {grp.items.map((item) => {
                        const Icon = item.icon;
                        const allowed = hasModuleAccess(session.role, item.key);
                        const active = activeModule === item.key;
                        return (
                          <button
                            key={item.key}
                            type="button"
                            disabled={!allowed}
                            onClick={() => selectModule(item.key)}
                            className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-xs font-semibold ${
                              active
                                ? 'bg-[#C8102E] text-white'
                                : allowed
                                ? 'text-slate-200 hover:bg-white/10'
                                : 'text-slate-600 opacity-60'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <Icon className="h-4 w-4" />
                              <span>{item.label}</span>
                            </span>
                            {!allowed && <Lock className="h-3 w-3" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Supabase Setup / Seed Banner */}
            {isSupabaseConfigured && (dbStatus === 'schema_missing' || dbStatus === 'connected_empty') && (
              <div className="mx-4 sm:mx-8 mt-5 rounded-2xl border border-[#F5A623]/60 bg-[#FAF5EC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#9A5B00]">
                    {dbStatus === 'schema_missing'
                      ? 'Supabase Connected — Run Schema SQL'
                      : 'Supabase Schema Ready — Seed Initial Data'}
                  </p>
                  <p className="text-xs text-[#4C5766]">
                    {dbStatus === 'schema_missing'
                      ? 'Run supabase/schema.sql once in your Supabase SQL Editor, then refresh and sign in with "Create First Admin".'
                      : 'Your Supabase tables exist and are currently empty. Seed the initial UK TekHood data now to sync everything live.'}
                  </p>
                  {dbError && <p className="text-[11px] font-mono text-[#C8102E]">{dbError}</p>}
                </div>
                {dbStatus === 'connected_empty' && session.authSource === 'supabase' && (
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={handleSeedDatabase}
                    className="min-h-[40px] shrink-0 rounded-lg bg-[#C8102E] px-4 text-xs font-semibold text-white hover:bg-[#A60D26] cursor-pointer"
                  >
                    {seeding ? 'Seeding…' : 'Seed Initial Data to Supabase'}
                  </button>
                )}
              </div>
            )}

            {/* Active Module Body */}
            <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
              {activeModule === 'overview' && (
                <AdminOverview session={session} onNavigate={selectModule} />
              )}
              {activeModule === 'services' && (
                <ServicesModule actor={session} notify={notify} />
              )}
              {activeModule === 'saas-products' && (
                <ProductCatalogModule mode="saas" actor={session} notify={notify} />
              )}
              {activeModule === 'digital-platforms' && (
                <ProductCatalogModule mode="platform" actor={session} notify={notify} />
              )}
              {activeModule === 'case-studies' && (
                <CaseStudiesModule actor={session} notify={notify} />
              )}
              {activeModule === 'blogs-announcements' && (
                <BlogsAnnouncementsModule actor={session} notify={notify} />
              )}
              {activeModule === 'careers' && (
                <CareersModule actor={session} notify={notify} />
              )}
              {activeModule === 'enquiries' && (
                <EnquiriesModule actor={session} notify={notify} />
              )}
              {activeModule === 'leads' && (
                <CustomerLeadsModule actor={session} notify={notify} />
              )}
              {activeModule === 'media' && (
                <MediaLibraryModule actor={session} notify={notify} />
              )}
              {activeModule === 'seo' && (
                <SeoMetadataModule actor={session} notify={notify} />
              )}
              {activeModule === 'content' && (
                <WebsiteContentModule actor={session} notify={notify} />
              )}
              {activeModule === 'security-audit' && (
                <SecurityAuditModule actor={session} notify={notify} />
              )}
            </main>
          </div>

          {toast && (
            <div
              role="status"
              aria-live="polite"
              className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border px-4 py-3 shadow-lg flex items-center gap-2.5 text-xs font-semibold ${
                toast.tone === 'error'
                  ? 'border-[#C8102E] bg-[#C8102E] text-white'
                  : 'border-[#0C131F] bg-[#0C131F] text-white'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 text-[#F5A623] shrink-0" />
              <span>{toast.message}</span>
            </div>
          )}
        </div>
      )}
    </>
  );
}
