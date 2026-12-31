import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Briefcase,
  CheckCircle2,
  Code2,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Image as ImageIcon,
  KeyRound,
  Layers,
  LayoutDashboard,
  LogOut,
  MailQuestion,
  Megaphone,
  Menu,
  SearchCheck,
  ShieldCheck,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import { TekHoodLogo } from '../components/brand/BrandLogo';
import AdminLogin from '../components/admin/AdminLogin';
import AdminOverview from '../components/admin/AdminOverview';
import AdminMobileDrawer from '../components/admin/AdminMobileDrawer';
import { AdminModal } from '../components/admin/AdminDialog';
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
import { ProtectedRoute, RoleRoute } from '../components/auth/RouteGuards';
import { useSiteData } from '../context/SiteDataContext';
import { getSupabase, isSupabaseConfigured } from '../lib/supabaseClient';
import {
  ALL_ADMIN_MODULES,
  INACTIVITY_TIMEOUT_MS,
  ROLE_LABELS,
  SESSION_TTL_MS,
  clearAdminSession,
  hasModuleAccess,
  isValidRole,
  loadAdminSession,
  saveAdminSession,
  touchAdminSession,
  validatePasswordStrength,
} from '../utils/adminSecurity';

const NAV_GROUPS = [
  {
    group: 'Control Plane',
    items: [{ key: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard }],
  },
  {
    group: 'Services & Platforms',
    items: [
      { key: 'services', label: 'Core Services & ERPs', icon: Code2 },
      { key: 'saas-products', label: 'SaaS Apps & Products', icon: Layers },
      { key: 'digital-platforms', label: 'Web, Mobile & Platforms', icon: Globe },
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
      { key: 'content', label: 'Content, FAQs & Images', icon: Sliders },
    ],
  },
  {
    group: 'Governance',
    items: [{ key: 'security-audit', label: 'Security & Audit Log', icon: ShieldCheck }],
  },
];

export default function AdminPage() {
  const prefersReduced = useReducedMotion();
  const { module: routeModuleParam } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [authStatus, setAuthStatus] = useState(
    isSupabaseConfigured ? 'checking' : 'unauthenticated'
  );
  const [session, setSession] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [seeding, setSeeding] = useState(false);
  const [pwdOpen, setPwdOpen] = useState(false);
  const [pwdForm, setPwdForm] = useState({ nextPassword: '', confirmPassword: '' });
  const [pwdError, setPwdError] = useState('');
  const [pwdSaving, setPwdSaving] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const lastUnauthorizedRef = useRef('');

  const {
    enquiries,
    dbStatus,
    dbError,
    refreshFromSupabase,
    clearProtectedAdminState,
    seedSupabaseNow,
    recordSecurityEvent,
  } = useSiteData();

  const requestedModule = routeModuleParam || 'overview';
  const activeModule = ALL_ADMIN_MODULES.includes(requestedModule)
    ? requestedModule
    : 'overview';

  const notify = useCallback((message, tone = 'success') => {
    setToast({ id: Date.now(), message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Verify Supabase Auth JWT against backend (getUser) and resolve authoritative RBAC profile.
  // Never trusts sessionStorage alone.
  useEffect(() => {
    if (!isSupabaseConfigured) {
      clearAdminSession();
      clearProtectedAdminState();
      setSession(null);
      setAuthStatus('unauthenticated');
      return;
    }

    let active = true;
    let subscription = null;

    const verifyAndHydrate = async (supabase) => {
      try {
        const { data: userData, error: userErr } = await supabase.auth.getUser();
        const user = userData?.user;
        if (!active) return;

        if (userErr || !user) {
          clearAdminSession();
          clearProtectedAdminState();
          setSession(null);
          setAuthStatus('unauthenticated');
          return;
        }

        // Check if existing ephemeral UI session metadata has timed out for this operator
        const existingMeta = loadAdminSession();
        if (existingMeta && existingMeta.operatorId !== user.id) {
          clearAdminSession();
        }

        const { data: profile, error: profErr } = await supabase
          .from('admin_profiles')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (!active) return;

        if (profErr || !profile || !isValidRole(profile.role)) {
          clearAdminSession();
          clearProtectedAdminState();
          setSession(null);
          setAuthStatus('unauthenticated');
          return;
        }

        const nextSession = {
          operatorId: profile.user_id,
          email: profile.email,
          name: profile.name,
          title: profile.title,
          role: profile.role,
          authSource: 'supabase',
          issuedAt: existingMeta?.issuedAt || Date.now(),
          expiresAt: existingMeta?.expiresAt || Date.now() + SESSION_TTL_MS,
          lastActivityAt: Date.now(),
        };
        saveAdminSession(nextSession);
        setSession(nextSession);
        setAuthStatus('authenticated');
        refreshFromSupabase({ includeProtected: true, role: profile.role });
      } catch {
        if (!active) return;
        clearAdminSession();
        clearProtectedAdminState();
        setSession(null);
        setAuthStatus('unauthenticated');
      }
    };

    getSupabase().then((supabase) => {
      if (!active || !supabase) {
        if (active) setAuthStatus('unauthenticated');
        return;
      }

      verifyAndHydrate(supabase);

      const { data: listener } = supabase.auth.onAuthStateChange((event) => {
        if (!active) return;
        if (event === 'SIGNED_OUT') {
          clearAdminSession();
          clearProtectedAdminState();
          setSession(null);
          setAuthStatus('unauthenticated');
        } else if (event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
          verifyAndHydrate(supabase);
        }
      });
      subscription = listener?.subscription || null;
    });

    return () => {
      active = false;
      subscription?.unsubscribe?.();
    };
  }, [clearProtectedAdminState, refreshFromSupabase]);

  // Redirect unknown /admin/* subpaths cleanly once authenticated
  useEffect(() => {
    if (authStatus !== 'authenticated') return;
    if (location.pathname === '/admin/login') {
      navigate('/admin/overview', { replace: true });
      return;
    }
    if (routeModuleParam && !ALL_ADMIN_MODULES.includes(routeModuleParam)) {
      navigate('/admin/overview', { replace: true });
    }
  }, [authStatus, location.pathname, navigate, routeModuleParam]);

  // Activity & inactivity session guard
  useEffect(() => {
    if (authStatus !== 'authenticated' || !session) return;
    const onActivity = () => touchAdminSession();
    window.addEventListener('pointerdown', onActivity);
    window.addEventListener('keydown', onActivity);

    const interval = setInterval(() => {
      const fresh = loadAdminSession();
      if (
        !fresh ||
        (fresh.lastActivityAt && Date.now() - fresh.lastActivityAt > INACTIVITY_TIMEOUT_MS)
      ) {
        clearAdminSession();
        clearProtectedAdminState();
        getSupabase()
          .then((supabase) => supabase?.auth.signOut())
          .catch(() => {});
        setSession(null);
        setAuthStatus('unauthenticated');
      }
    }, 30000);

    return () => {
      window.removeEventListener('pointerdown', onActivity);
      window.removeEventListener('keydown', onActivity);
      clearInterval(interval);
    };
  }, [authStatus, clearProtectedAdminState, session]);

  const handleAuthenticated = async (nextSession) => {
    setSession(nextSession);
    setAuthStatus('authenticated');
    if (nextSession.authSource === 'supabase') {
      await refreshFromSupabase({ includeProtected: true, role: nextSession.role });
    }
    recordSecurityEvent(
      nextSession,
      'AUTH_LOGIN',
      `Operator ${nextSession.email} (${ROLE_LABELS[nextSession.role]}) signed in.`
    );
    notify(`Signed in as ${nextSession.name}.`);
    if (location.pathname === '/admin/login') {
      navigate('/admin/overview', { replace: true });
    }
  };

  const handleSignOut = async () => {
    if (session) {
      recordSecurityEvent(session, 'AUTH_LOGOUT', `Operator ${session.email} signed out.`);
    }
    clearAdminSession();
    clearProtectedAdminState();
    if (session?.authSource === 'supabase') {
      const supabase = await getSupabase();
      if (supabase) {
        await supabase.auth.signOut().catch(() => {});
      }
    }
    setSession(null);
    setAuthStatus('unauthenticated');
    navigate('/admin/login', { replace: true });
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

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdError('');
    const strength = validatePasswordStrength(pwdForm.nextPassword);
    if (!strength.valid) {
      setPwdError(strength.message);
      return;
    }
    if (pwdForm.nextPassword !== pwdForm.confirmPassword) {
      setPwdError('Passwords do not match.');
      return;
    }
    const supabase = await getSupabase();
    if (!supabase) {
      setPwdError('Authentication service unavailable.');
      return;
    }
    setPwdSaving(true);
    const { error: updErr } = await supabase.auth.updateUser({
      password: pwdForm.nextPassword,
    });
    setPwdSaving(false);
    if (updErr) {
      setPwdError(updErr.message);
      return;
    }
    recordSecurityEvent(
      session,
      'PASSWORD_CHANGED',
      `Operator ${session.email} updated their account password.`
    );
    setPwdForm({ nextPassword: '', confirmPassword: '' });
    setPwdOpen(false);
    notify('Your password has been updated.');
  };

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  const selectModule = useCallback(
    (key) => {
      if (!session || !hasModuleAccess(session.role, key)) return;
      navigate(key === 'overview' ? '/admin/overview' : `/admin/${key}`);
      setMobileMenuOpen(false);
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    },
    [navigate, prefersReduced, session]
  );

  const handleUnauthorizedRoute = useCallback(
    (deniedModule) => {
      if (!session || lastUnauthorizedRef.current === deniedModule) return;
      lastUnauthorizedRef.current = deniedModule;
      recordSecurityEvent(
        session,
        'UNAUTHORIZED_ROUTE_ACCESS',
        `Blocked ${session.email} (${session.role}) from accessing restricted module "${deniedModule}".`
      );
    },
    [recordSecurityEvent, session]
  );

  // Strictly filter navigation groups & items to ONLY the operator's permitted role scope
  const visibleGroups = useMemo(() => {
    if (!session) return [];
    return NAV_GROUPS.map((grp) => ({
      ...grp,
      items: grp.items.filter((item) => hasModuleAccess(session.role, item.key)),
    })).filter((grp) => grp.items.length > 0);
  }, [session]);

  const newEnquiryCount =
    session && hasModuleAccess(session.role, 'enquiries')
      ? enquiries.filter((e) => e.status === 'New').length
      : 0;

  const safeModule =
    session && hasModuleAccess(session.role, activeModule) ? activeModule : 'overview';

  return (
    <>
      <PageMeta
        title="Admin Control Plane"
        description="Protected dynamic administration console for UK TekHood Private Limited."
        path="/admin"
        robots="noindex, nofollow"
      />

      <ProtectedRoute
        authStatus={authStatus}
        session={session}
        fallback={<AdminLogin onAuthenticated={handleAuthenticated} />}
      >
        {session && (
          <div className="min-h-screen flex bg-[#F8FAFC] text-[#0F172A] admin-shell">
          {/* Desktop Sidebar (Role-Scoped) */}
          <aside
            aria-label="Admin navigation"
            className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0B1324] text-slate-200 border-r border-white/10"
          >
            <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
              <Link to="/" aria-label="UK TekHood Home">
                <TekHoodLogo variant="dark" showSubtitle size="sm" />
              </Link>
              <span className="rounded bg-amber-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0B1324]">
                Admin
              </span>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
              {visibleGroups.map((grp) => (
                <div key={grp.group} className="space-y-1">
                  <p className="px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                    {grp.group}
                  </p>
                  {grp.items.map((item) => {
                    const Icon = item.icon;
                    const active = safeModule === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => selectModule(item.key)}
                        className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-[#0B1324] shadow-sm'
                            : 'text-slate-300 hover:bg-white/8 hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.key === 'enquiries' && newEnquiryCount > 0 && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                              active ? 'bg-[#0B1324] text-amber-300' : 'bg-amber-400 text-[#0B1324]'
                            }`}
                          >
                            {newEnquiryCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </nav>

            <div className="p-4 border-t border-white/10 space-y-3">
              <div className="rounded-xl bg-[#141E36] p-3">
                <p className="text-xs font-bold text-white truncate">{session.name}</p>
                <p className="text-[11px] text-amber-300 font-semibold">
                  {ROLE_LABELS[session.role]}
                </p>
                <p className="text-[10px] text-slate-400 truncate mt-0.5">{session.email}</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPwdError('');
                    setPwdForm({ nextPassword: '', confirmPassword: '' });
                    setPwdOpen(true);
                  }}
                  className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 text-xs font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
                >
                  <KeyRound className="h-3.5 w-3.5 text-[#FFD400]" />
                  <span>Password</span>
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 text-xs font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Main Workspace */}
          <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
            <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 sm:px-8 pt-[env(safe-area-inset-top,0px)] min-h-16 flex items-center justify-between gap-2.5 sm:gap-4">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1 py-2">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open admin menu"
                  aria-controls="admin-mobile-drawer"
                  aria-expanded={mobileMenuOpen}
                  className="lg:hidden min-h-[44px] min-w-[44px] shrink-0 inline-flex items-center justify-center rounded-xl border border-slate-200 bg-[#F8FAFC] text-[#0F172A] active:scale-95 transition-transform cursor-pointer"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-amber-700 truncate">
                    {ROLE_LABELS[session.role]}
                  </p>
                  <h1 className="font-display text-sm sm:text-base font-bold text-[#0F172A] truncate">
                    {visibleGroups
                      .flatMap((g) => g.items)
                      .find((i) => i.key === safeModule)?.label || 'Admin Console'}
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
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
                    : 'Connected'}
                </span>

                {isSupabaseConfigured &&
                  session.role === 'super_admin' &&
                  dbStatus !== 'schema_missing' && (
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={handleSeedDatabase}
                      title="Seed or synchronize local CMS data (FAQs, Images, Services, Products) to Supabase"
                      className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1.5 rounded-xl sm:rounded-lg bg-[#E61626] px-3 sm:px-3.5 text-xs font-semibold text-white hover:bg-[#C4101E] active:scale-95 transition-all cursor-pointer disabled:opacity-60"
                    >
                      <Database className="h-3.5 w-3.5" />
                      <span className="hidden md:inline">{seeding ? 'Seeding…' : 'Seed to Supabase'}</span>
                      <span className="md:hidden">{seeding ? '…' : 'Seed'}</span>
                    </button>
                  )}

                <Link
                  to="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="View Live Site"
                  className="min-h-[44px] sm:min-h-[38px] inline-flex items-center gap-1.5 rounded-xl sm:rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 sm:px-3.5 text-xs font-semibold text-[#0C131F] hover:border-[#E61626]"
                >
                  <span className="hidden sm:inline">View Live Site</span>
                  <span className="sm:hidden">Live</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  aria-label="Sign out"
                  title="Sign out"
                  className="lg:hidden min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:px-3 inline-flex items-center justify-center gap-1.5 rounded-xl sm:rounded-lg bg-[#0C131F] text-xs font-semibold text-white active:scale-95 transition-transform cursor-pointer"
                >
                  <LogOut className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                  <span className="hidden sm:inline">Lock</span>
                </button>
              </div>
            </header>

            {/* Swipeable Mobile Drawer (Role-Scoped) */}
            <AdminMobileDrawer
              id="admin-mobile-drawer"
              open={mobileMenuOpen}
              onClose={closeMobileMenu}
              visibleGroups={visibleGroups}
              safeModule={safeModule}
              newEnquiryCount={newEnquiryCount}
              session={session}
              dbStatus={dbStatus}
              onSelectModule={selectModule}
              onOpenPassword={() => {
                setPwdError('');
                setPwdForm({ nextPassword: '', confirmPassword: '' });
                setPwdOpen(true);
              }}
              onSignOut={handleSignOut}
            />

            {/* Super Admin Seed Prompt when DB is connected & empty */}
            {isSupabaseConfigured &&
              dbStatus === 'connected_empty' &&
              session.role === 'super_admin' && (
                <div className="mx-3 sm:mx-8 mt-4 sm:mt-5 rounded-2xl border border-[#FFD400]/60 bg-[#FAF5EC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#9A5B00]">
                      Database Ready — Seed Initial Corporate Data
                    </p>
                    <p className="text-xs text-[#4C5766]">
                      Populate all tables with the UK TekHood baseline dataset so live edits sync immediately.
                    </p>
                    {dbError && <p className="text-[11px] font-mono text-[#E61626]">{dbError}</p>}
                  </div>
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={handleSeedDatabase}
                    className="min-h-[44px] sm:min-h-[40px] shrink-0 rounded-lg bg-[#E61626] px-4 text-xs font-semibold text-white hover:bg-[#C4101E] cursor-pointer"
                  >
                    {seeding ? 'Seeding…' : 'Seed Initial Data to Supabase'}
                  </button>
                </div>
              )}

            {/* Active Module Body (Strictly Guarded by ProtectedRoute + RoleRoute) */}
            <main className="flex-1 p-3.5 sm:p-8 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] max-w-7xl w-full mx-auto min-w-0">
              <RoleRoute
                session={session}
                moduleKey={activeModule}
                onUnauthorized={handleUnauthorizedRoute}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={safeModule}
                    initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {safeModule === 'overview' && (
                      <AdminOverview session={session} onNavigate={selectModule} />
                    )}
                    {safeModule === 'services' && hasModuleAccess(session.role, 'services') && (
                      <ServicesModule actor={session} notify={notify} />
                    )}
                    {safeModule === 'saas-products' &&
                      hasModuleAccess(session.role, 'saas-products') && (
                        <ProductCatalogModule mode="saas" actor={session} notify={notify} />
                      )}
                    {safeModule === 'digital-platforms' &&
                      hasModuleAccess(session.role, 'digital-platforms') && (
                        <ProductCatalogModule mode="platform" actor={session} notify={notify} />
                      )}
                    {safeModule === 'case-studies' && hasModuleAccess(session.role, 'case-studies') && (
                      <CaseStudiesModule actor={session} notify={notify} />
                    )}
                    {safeModule === 'blogs-announcements' &&
                      hasModuleAccess(session.role, 'blogs-announcements') && (
                        <BlogsAnnouncementsModule actor={session} notify={notify} />
                      )}
                    {safeModule === 'careers' && hasModuleAccess(session.role, 'careers') && (
                      <CareersModule actor={session} notify={notify} />
                    )}
                    {safeModule === 'enquiries' && hasModuleAccess(session.role, 'enquiries') && (
                      <EnquiriesModule actor={session} notify={notify} />
                    )}
                    {safeModule === 'leads' && hasModuleAccess(session.role, 'leads') && (
                      <CustomerLeadsModule actor={session} notify={notify} />
                    )}
                    {safeModule === 'media' && hasModuleAccess(session.role, 'media') && (
                      <MediaLibraryModule actor={session} notify={notify} />
                    )}
                    {safeModule === 'seo' && hasModuleAccess(session.role, 'seo') && (
                      <SeoMetadataModule actor={session} notify={notify} />
                    )}
                    {safeModule === 'content' && hasModuleAccess(session.role, 'content') && (
                      <WebsiteContentModule actor={session} notify={notify} />
                    )}
                    {safeModule === 'security-audit' &&
                      hasModuleAccess(session.role, 'security-audit') && (
                        <SecurityAuditModule actor={session} notify={notify} />
                      )}
                  </motion.div>
                </AnimatePresence>
              </RoleRoute>
            </main>
          </div>

          {/* Change Own Password Modal (Available to All Logged-In Operators) */}
          <AdminModal
            open={pwdOpen}
            onClose={() => setPwdOpen(false)}
            title="Change Your Password"
            subtitle={`Signed in as ${session.email} (${ROLE_LABELS[session.role]})`}
            maxWidthClass="max-w-md"
          >
            <form onSubmit={handleChangePassword} className="space-y-4">
              {pwdError && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#E61626]/30 bg-[#E61626]/8 px-4 py-3 text-xs font-semibold text-[#E61626]"
                >
                  {pwdError}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="self-pwd-new" className="block text-xs font-semibold text-[#0C131F]">
                    New Password <span className="text-[#E61626]">*</span>
                  </label>
                  <button
                    type="button"
                    aria-pressed={showNewPwd}
                    onClick={() => setShowNewPwd((p) => !p)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#4C5766] hover:text-[#0C131F] cursor-pointer"
                  >
                    {showNewPwd ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{showNewPwd ? 'Hide' : 'Show'}</span>
                  </button>
                </div>
                <input
                  id="self-pwd-new"
                  required
                  autoFocus
                  minLength={8}
                  maxLength={128}
                  type={showNewPwd ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={pwdForm.nextPassword}
                  onChange={(e) => setPwdForm((p) => ({ ...p, nextPassword: e.target.value }))}
                  placeholder="Min 8 chars (upper, lower, number, symbol)"
                  className="w-full min-h-[44px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3.5 text-sm text-[#0C131F] focus:border-[#E61626] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="self-pwd-confirm" className="block text-xs font-semibold text-[#0C131F] mb-1.5">
                  Confirm New Password <span className="text-[#E61626]">*</span>
                </label>
                <input
                  id="self-pwd-confirm"
                  required
                  minLength={8}
                  type={showNewPwd ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={pwdForm.confirmPassword}
                  onChange={(e) => setPwdForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                  placeholder="Re-enter new password"
                  className="w-full min-h-[44px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3.5 text-sm text-[#0C131F] focus:border-[#E61626] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3 pt-3 border-t border-[#E7DEC9]">
                <button
                  type="button"
                  onClick={() => setPwdOpen(false)}
                  className="min-h-[44px] w-full sm:w-auto rounded-lg border border-[#D4CEC3] bg-white px-5 text-sm font-semibold text-[#0C131F] hover:bg-[#FAF8F4] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pwdSaving}
                  className="min-h-[44px] w-full sm:w-auto rounded-lg bg-[#E61626] px-5 text-sm font-semibold text-white hover:bg-[#C4101E] disabled:opacity-55 cursor-pointer"
                >
                  {pwdSaving ? 'Updating…' : 'Update Password'}
                </button>
              </div>
            </form>
          </AdminModal>

          <AnimatePresence>
            {toast && (
              <motion.div
                key={toast.id}
                role="status"
                aria-live="polite"
                initial={prefersReduced ? false : { opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: 8 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className={`fixed inset-x-4 sm:inset-x-auto sm:right-5 bottom-[max(1rem,env(safe-area-inset-bottom,0px))] z-50 sm:max-w-sm rounded-xl border px-4 py-3 shadow-lg flex items-center gap-2.5 text-xs font-semibold ${
                  toast.tone === 'error'
                    ? 'border-[#E61626] bg-[#E61626] text-white'
                    : 'border-[#0C131F] bg-[#0C131F] text-white'
                }`}
              >
                <CheckCircle2 className="h-4 w-4 text-[#FFD400] shrink-0" />
                <span className="min-w-0 break-words">{toast.message}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        )}
      </ProtectedRoute>
    </>
  );
}
