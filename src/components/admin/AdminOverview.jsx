import React from 'react';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Code2,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  MailQuestion,
  SearchCheck,
  Shield,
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
  } = useSiteData();

  const newEnquiries = enquiries.filter((e) => e.status === 'New').length;
  const openPipelineInr = leads
    .filter((l) => l.stage !== 'Lost')
    .reduce((sum, l) => sum + (Number(l.estimatedValueInr) || 0), 0);
  const wonInr = leads
    .filter((l) => l.stage === 'Won')
    .reduce((sum, l) => sum + (Number(l.estimatedValueInr) || 0), 0);

  const cards = [
    {
      key: 'services',
      label: 'IT & ERP Services',
      value: services.length,
      meta: `${services.filter((s) => s.active !== false).length} active on site`,
      icon: Code2,
      accent: 'bg-[#C8102E]',
    },
    {
      key: 'saas-products',
      label: 'SaaS Products',
      value: saasProducts.length,
      meta: `${saasProducts.filter((p) => p.active !== false).length} published`,
      icon: Layers,
      accent: 'bg-[#FF5A00]',
    },
    {
      key: 'digital-platforms',
      label: 'Digital Platforms',
      value: digitalPlatforms.length,
      meta: 'Led by UK RentServe',
      icon: Globe,
      accent: 'bg-[#F5A623]',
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
      accent: 'bg-[#C8102E]',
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
      accent: 'bg-[#FF5A00]',
    },
    {
      key: 'leads',
      label: 'Customer Pipeline',
      value: formatInr(openPipelineInr),
      meta: `${leads.length} leads · ${formatInr(wonInr)} won`,
      icon: TrendingUp,
      accent: 'bg-[#C8102E]',
    },
    {
      key: 'media',
      label: 'Media & SEO Routes',
      value: `${media.length} / ${seoMetadata.length}`,
      meta: 'Assets & indexed routes',
      icon: ImageIcon,
      accent: 'bg-[#0C131F]',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-2xl border border-[#E7DEC9] bg-gradient-to-r from-[#0C131F] via-[#131D2D] to-[#1E2B3E] p-6 sm:p-8 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#F5A623]">
            <Shield className="h-3.5 w-3.5" />
            <span>{ROLE_LABELS[session.role]}</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            Welcome back, {session.name}
          </h2>
          <p className="text-sm text-slate-300 max-w-2xl">
            Every change made across Services, Products, Case Studies, Blogs, Careers, Media, SEO, and Website Copy updates the live UK TekHood public portal immediately.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          {hasModuleAccess(session.role, 'enquiries') && (
            <button
              type="button"
              onClick={() => onNavigate('enquiries')}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#C8102E] px-4 text-sm font-semibold text-white hover:bg-[#A60D26] cursor-pointer"
            >
              <span>Review Enquiries ({newEnquiries})</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
          {hasModuleAccess(session.role, 'seo') && (
            <button
              type="button"
              onClick={() => onNavigate('seo')}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-4 text-sm font-semibold text-white hover:bg-white/10 cursor-pointer"
            >
              <SearchCheck className="h-4 w-4 text-[#F5A623]" />
              <span>SEO Console</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const allowed = hasModuleAccess(session.role, card.key);
          return (
            <button
              key={card.key}
              type="button"
              disabled={!allowed}
              onClick={() => allowed && onNavigate(card.key)}
              className={`text-left rounded-2xl border border-[#E7DEC9] bg-white p-5 transition-all flex items-start justify-between gap-4 ${
                allowed
                  ? 'hover:border-[#C8102E] hover:shadow-sm cursor-pointer'
                  : 'opacity-55 cursor-not-allowed'
              }`}
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#667385]">
                  {card.label}
                </p>
                <p className="mt-2 font-display text-2xl font-extrabold text-[#0C131F]">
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

      {/* Lower Split: Recent Enquiries + Security Audit Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-[#E7DEC9] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-lg font-bold text-[#0C131F]">
              Latest Business Enquiries
            </h3>
            {hasModuleAccess(session.role, 'enquiries') && (
              <button
                type="button"
                onClick={() => onNavigate('enquiries')}
                className="text-xs font-semibold text-[#C8102E] hover:underline cursor-pointer"
              >
                Open Intake Desk →
              </button>
            )}
          </div>

          <div className="space-y-3">
            {enquiries.slice(0, 4).map((enq) => (
              <div
                key={enq.id}
                className="rounded-xl border border-[#E7DEC9] bg-[#FFFDF9] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#C8102E]">{enq.id}</span>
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
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    enq.status === 'New'
                      ? 'bg-[#C8102E]/10 text-[#C8102E]'
                      : enq.status === 'Converted'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-[#F5A623]/20 text-[#8A5000]'
                  }`}
                >
                  {enq.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#E7DEC9] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-lg font-bold text-[#0C131F]">
              Security & Audit Stream
            </h3>
            {hasModuleAccess(session.role, 'security-audit') && (
              <button
                type="button"
                onClick={() => onNavigate('security-audit')}
                className="text-xs font-semibold text-[#C8102E] hover:underline cursor-pointer"
              >
                Full Log →
              </button>
            )}
          </div>

          <div className="space-y-3">
            {auditLog.slice(0, 5).map((item) => (
              <div key={item.id} className="flex items-start gap-3 border-b border-[#F2ECE0] pb-3 last:border-0 last:pb-0">
                <CheckCircle2 className="h-4 w-4 text-[#C8102E] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#0C131F] leading-snug">
                    {item.summary}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#667385]">
                    {item.actorEmail} · {item.action} · {new Date(item.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
