import React, { useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Code2,
  Database,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  MailQuestion,
  SearchCheck,
  Shield,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { ROLE_LABELS, hasModuleAccess } from '../../utils/adminSecurity';

function formatInr(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

const ROLE_SUMMARIES = {
  super_admin:
    'You have full administrative governance across Website Development, Mobile Application Development, ERPs Development, SaaS Application Development, Products, Editorial, CRM, Media, SEO, Content, and Security Audit.',
  content_editor:
    'Your workspace is scoped to Services & ERPs, SaaS Applications, Digital Platforms, Case Studies, Blogs & Announcements, Media Library, SEO Metadata, and Website Content.',
  crm_hr_manager:
    'Your workspace is scoped to Business Enquiries, Customer Leads Pipeline, Career Opportunities, and Candidate Applications.',
};

export default function AdminOverview({ session, onNavigate }) {
  const {
    services,
    saasProducts,
    digitalPlatforms,
    caseStudies,
    insights,
    careers,
    jobApplications,
    enquiries,
    leads,
    media,
    seoMetadata,
    auditLog,
    isSupabaseConfigured,
    seedSupabaseNow,
  } = useSiteData();
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState('');

  const handleSeedFromOverview = async () => {
    setSeeding(true);
    setSeedMessage('');
    const res = await seedSupabaseNow(session);
    setSeeding(false);
    setSeedMessage(
      res.ok ? 'All CMS tables, FAQs, and images synced to Supabase.' : res.error || 'Sync failed.'
    );
  };

  const canEnquiries = hasModuleAccess(session.role, 'enquiries');
  const canLeads = hasModuleAccess(session.role, 'leads');
  const canCareers = hasModuleAccess(session.role, 'careers');
  const canBlogs = hasModuleAccess(session.role, 'blogs-announcements');
  const canSecurity = hasModuleAccess(session.role, 'security-audit');
  const canSeo = hasModuleAccess(session.role, 'seo');

  const newEnquiries = enquiries.filter((e) => e.status === 'New').length;
  const openPipelineInr = leads
    .filter((l) => l.stage !== 'Lost')
    .reduce((sum, l) => sum + (Number(l.estimatedValueInr) || 0), 0);
  const wonInr = leads
    .filter((l) => l.stage === 'Won')
    .reduce((sum, l) => sum + (Number(l.estimatedValueInr) || 0), 0);

  const allCards = [
    {
      key: 'services',
      label: 'Core Services & ERPs',
      value: services.length,
      meta: `${services.filter((s) => s.active !== false).length} active on site`,
      icon: Code2,
      accent: 'bg-amber-500',
    },
    {
      key: 'saas-products',
      label: 'SaaS Applications',
      value: saasProducts.length,
      meta: `${saasProducts.filter((p) => p.active !== false).length} published`,
      icon: Layers,
      accent: 'bg-indigo-600',
    },
    {
      key: 'digital-platforms',
      label: 'Web, Mobile & Platforms',
      value: digitalPlatforms.length,
      meta: 'Led by UK RentServe',
      icon: Globe,
      accent: 'bg-sky-600',
    },
    {
      key: 'case-studies',
      label: 'Case Studies',
      value: caseStudies.length,
      meta: `${caseStudies.filter((c) => c.status !== 'draft').length} published`,
      icon: FileText,
      accent: 'bg-[#0C131F]',
    },
    {
      key: 'blogs-announcements',
      label: 'Blogs & Announcements',
      value: insights.length,
      meta: `${insights.filter((i) => i.kind === 'announcement').length} announcements`,
      icon: FileText,
      accent: 'bg-[#E61626]',
    },
    {
      key: 'careers',
      label: 'Career Opportunities',
      value: careers.filter((r) => r.status === 'open').length,
      meta: `${jobApplications.length} candidate applications`,
      icon: Briefcase,
      accent: 'bg-[#0C131F]',
    },
    {
      key: 'enquiries',
      label: 'Business Enquiries',
      value: enquiries.length,
      meta: `${newEnquiries} awaiting review`,
      icon: MailQuestion,
      accent: 'bg-[#FF6B00]',
    },
    {
      key: 'leads',
      label: 'Customer Pipeline',
      value: formatInr(openPipelineInr),
      meta: `${leads.length} leads · ${formatInr(wonInr)} won`,
      icon: TrendingUp,
      accent: 'bg-[#E61626]',
    },
    {
      key: 'media',
      label: 'Website Media',
      value: media.length,
      meta: 'Brand & product assets',
      icon: ImageIcon,
      accent: 'bg-[#0C131F]',
    },
    {
      key: 'seo',
      label: 'SEO Routes',
      value: seoMetadata.length,
      meta: 'Managed route metadata',
      icon: SearchCheck,
      accent: 'bg-[#FF6B00]',
    },
    {
      key: 'content',
      label: 'Content, FAQs & Images',
      value: 'Live',
      meta: 'FAQs, banners, copy & hubs',
      icon: Sliders,
      accent: 'bg-[#0C131F]',
    },
  ];

  // Strictly show ONLY KPI cards belonging to this operator's role
  const visibleCards = allCards.filter((c) => hasModuleAccess(session.role, c.key));

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-[#0B1324] via-[#131D33] to-[#1E293B] p-5 sm:p-8 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6 shadow-sm">
        <div className="space-y-2 min-w-0">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-amber-300">
            <Shield className="h-3.5 w-3.5 shrink-0" />
            <span>{ROLE_LABELS[session.role]}</span>
          </div>
          <h2 className="font-display text-xl sm:text-3xl font-bold break-words">
            Welcome back, {session.name}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            {ROLE_SUMMARIES[session.role]}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5 sm:gap-3 shrink-0">
          {canEnquiries && (
            <button
              type="button"
              onClick={() => onNavigate('enquiries')}
              className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-5 text-sm font-bold text-[#0B1324] hover:brightness-105 cursor-pointer"
            >
              <span>Review Enquiries ({newEnquiries})</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
          {canSeo && (
            <button
              type="button"
              onClick={() => onNavigate('seo')}
              className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 text-sm font-semibold text-white hover:bg-white/10 cursor-pointer"
            >
              <SearchCheck className="h-4 w-4 text-amber-300" />
              <span>SEO Console</span>
            </button>
          )}
          {canSecurity && isSupabaseConfigured && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedFromOverview}
              className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-5 text-sm font-semibold text-amber-200 hover:bg-amber-500/25 cursor-pointer disabled:opacity-60"
            >
              <Database className="h-4 w-4 text-amber-300" />
              <span>{seeding ? 'Seeding…' : 'Seed to Supabase'}</span>
            </button>
          )}
        </div>
      </div>

      {seedMessage && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {seedMessage}
        </div>
      )}

      {/* Role-Scoped KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
        {visibleCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => onNavigate(card.key)}
              className="text-left rounded-2xl border border-[#E7DEC9] bg-white p-4 sm:p-5 hover:border-[#E61626] hover:shadow-sm active:scale-[0.99] transition-all flex items-start justify-between gap-4 cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#667385] truncate">
                  {card.label}
                </p>
                <p className="mt-1.5 sm:mt-2 font-display text-xl sm:text-2xl font-extrabold text-[#0C131F] break-words">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-[#4C5766]">{card.meta}</p>
              </div>
              <span
                className={`inline-flex h-10 w-10 items-center justify-center rounded-xl text-white shrink-0 ${card.accent}`}
              >
                <Icon className="h-5 w-5" />
              </span>
            </button>
          );
        })}
      </div>

      {/* Role-Scoped Activity Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        {canEnquiries && (
          <div
            className={`${
              canSecurity || canCareers ? 'lg:col-span-7' : 'lg:col-span-12'
            } rounded-2xl border border-[#E7DEC9] bg-white p-4 sm:p-6 space-y-4 min-w-0`}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-base sm:text-lg font-bold text-[#0C131F]">
                Latest Business Enquiries
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('enquiries')}
                className="min-h-[36px] text-xs font-semibold text-[#E61626] hover:underline shrink-0 cursor-pointer"
              >
                Open Intake Desk →
              </button>
            </div>

            <div className="space-y-3">
              {enquiries.slice(0, 4).map((enq) => (
                <div
                  key={enq.id}
                  className="rounded-xl border border-[#E7DEC9] bg-[#FFFDF9] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#E61626]">{enq.id}</span>
                      <span className="text-sm font-bold text-[#0C131F] truncate">
                        {enq.organization || enq.fullName}
                      </span>
                      <span className="rounded-md bg-[#FAF5EC] border border-[#E7DEC9] px-2 py-0.5 text-[11px] font-medium text-[#4C5766]">
                        {enq.division}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#4C5766] line-clamp-1">{enq.projectScope}</p>
                  </div>
                  <span
                    className={`self-start sm:self-auto shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      enq.status === 'New'
                        ? 'bg-[#E61626]/10 text-[#E61626]'
                        : enq.status === 'Converted'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-[#FFD400]/20 text-[#8A5000]'
                    }`}
                  >
                    {enq.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* For Super Admin: Audit Stream */}
        {canSecurity && (
          <div className="lg:col-span-5 rounded-2xl border border-[#E7DEC9] bg-white p-4 sm:p-6 space-y-4 min-w-0">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-base sm:text-lg font-bold text-[#0C131F]">
                Security &amp; Audit Stream
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('security-audit')}
                className="min-h-[36px] text-xs font-semibold text-[#E61626] hover:underline shrink-0 cursor-pointer"
              >
                Full Log →
              </button>
            </div>

            <div className="space-y-3">
              {auditLog.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 border-b border-[#F2ECE0] pb-3 last:border-0 last:pb-0"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#E61626] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#0C131F] leading-snug break-words">
                      {item.summary}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#667385] break-words">
                      {item.actorEmail} · {item.action} · {new Date(item.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* For CRM & Talent Manager: Recent Candidate Applications & Leads */}
        {!canSecurity && canCareers && (
          <div className="lg:col-span-5 rounded-2xl border border-[#E7DEC9] bg-white p-4 sm:p-6 space-y-4 min-w-0">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-lg font-bold text-[#0C131F]">
                Recent Candidate Applications
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('careers')}
                className="text-xs font-semibold text-[#E61626] hover:underline cursor-pointer"
              >
                Manage Talent →
              </button>
            </div>

            <div className="space-y-3">
              {jobApplications.slice(0, 4).map((app) => (
                <div
                  key={app.id}
                  className="rounded-xl border border-[#E7DEC9] bg-[#FFFDF9] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0C131F] truncate">{app.name}</p>
                    <p className="text-xs text-[#4C5766] truncate">{app.roleTitle}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#FAF5EC] border border-[#E7DEC9] px-2.5 py-0.5 text-[11px] font-semibold text-[#0C131F]">
                    {app.status}
                  </span>
                </div>
              ))}
            </div>

            {canLeads && (
              <div className="pt-2 border-t border-[#F2ECE0] flex items-center justify-between text-xs">
                <span className="text-[#4C5766]">Active CRM Pipeline</span>
                <button
                  type="button"
                  onClick={() => onNavigate('leads')}
                  className="font-bold text-[#E61626] hover:underline cursor-pointer"
                >
                  {formatInr(openPipelineInr)} →
                </button>
              </div>
            )}
          </div>
        )}

        {/* For Content & SEO Editor: Editorial & Publishing Feed */}
        {!canEnquiries && canBlogs && (
          <div className="lg:col-span-12 rounded-2xl border border-[#E7DEC9] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-lg font-bold text-[#0C131F]">
                Recent Editorial &amp; Company Announcements
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('blogs-announcements')}
                className="text-xs font-semibold text-[#E61626] hover:underline cursor-pointer"
              >
                Open Editorial Desk →
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {insights.slice(0, 4).map((post) => (
                <div
                  key={post.slug}
                  className="rounded-xl border border-[#E7DEC9] bg-[#FFFDF9] p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[#E61626] uppercase">
                      {post.kind === 'announcement' ? 'Announcement' : post.category}
                    </span>
                    <span className="text-[#667385]">{post.date}</span>
                  </div>
                  <p className="font-display text-sm font-bold text-[#0C131F] line-clamp-1">
                    {post.title}
                  </p>
                  <p className="text-xs text-[#4C5766] line-clamp-1">{post.excerpt}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
