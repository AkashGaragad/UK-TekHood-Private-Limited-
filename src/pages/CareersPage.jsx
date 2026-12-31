import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Code2,
  Mail,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import { RevealBlock, ScrollStaggerGrid, ScrollStaggerItem } from '../components/motion/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { sanitizeMailto, sanitizeSafeUrl, validateEmail } from '../utils/adminSecurity';

const CAREERS_PERKS = [
  {
    title: 'Learning',
    detail: 'Direct mentorship across cloud, SaaS architecture, and live platforms.',
    icon: BookOpen,
    accent: 'bg-indigo-50 text-indigo-600',
  },
  {
    title: 'Real Work',
    detail: 'Ship production features used daily by real businesses and communities.',
    icon: Code2,
    accent: 'bg-amber-50 text-amber-600',
  },
  {
    title: 'Flexibility',
    detail: 'Outcome-driven hybrid collaboration across Bengaluru and Hubballi.',
    icon: Clock,
    accent: 'bg-sky-50 text-sky-600',
  },
  {
    title: 'Great Team',
    detail: 'High-ownership peers who value clarity, craft, and steady growth.',
    icon: Users,
    accent: 'bg-orange-50 text-orange-600',
  },
];

export default function CareersPage() {
  const { openCareers: OPEN_ROLES, websiteContent, submitJobApplication } = useSiteData();
  const COMPANY = websiteContent.company;
  const [selectedDept, setSelectedDept] = useState('All');
  const defaultRoleTitle =
    OPEN_ROLES[0]?.title || 'General Talent Pool / Future Openings';
  const [applyingRole, setApplyingRole] = useState(defaultRoleTitle);
  const [candidate, setCandidate] = useState({ name: '', email: '', portfolio: '', note: '' });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (OPEN_ROLES.length === 0) {
      setApplyingRole('General Talent Pool / Future Openings');
    } else if (!OPEN_ROLES.some((r) => r.title === applyingRole)) {
      setApplyingRole(OPEN_ROLES[0].title);
    }
  }, [OPEN_ROLES, applyingRole]);

  const hasOpenings = OPEN_ROLES.length > 0;
  const departments = ['All', ...Array.from(new Set(OPEN_ROLES.map((r) => r.department).filter(Boolean)))];
  const roles =
    selectedDept === 'All'
      ? OPEN_ROLES
      : OPEN_ROLES.filter((r) => r.department === selectedDept);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const errs = {};
    if (!candidate.name.trim()) errs.name = 'Please enter your full name.';
    if (!candidate.email.trim() || !validateEmail(candidate.email)) {
      errs.email = 'Please enter a valid email address.';
    }
    if (candidate.portfolio.trim() && !sanitizeSafeUrl(candidate.portfolio)) {
      errs.portfolio = 'Please enter a valid https:// or http:// URL.';
    }
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) {
      document.getElementById(errs.name ? 'car-name' : errs.email ? 'car-email' : 'car-url')?.focus();
      return;
    }

    setSubmitting(true);
    const res = await submitJobApplication({
      roleTitle: applyingRole,
      name: candidate.name,
      email: candidate.email,
      portfolio: candidate.portfolio,
      note: candidate.note,
    });
    setSubmitting(false);
    if (!res?.ok) {
      setFormErrors({ submit: res?.error || 'Could not submit application. Please try again.' });
      return;
    }
    setSubmitted(true);
  };

  return (
    <>
      <PageMeta
        title="Careers"
        description="Work, learn and grow with a team that builds real impact at UK TekHood Private Limited."
        path="/careers"
      />

      {/* Dark Team Banner Hero */}
      <section className="relative bg-[#0B1324] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={websiteContent?.siteImages?.careersHeroBanner || '/images/careers-team-collab.jpg'}
            alt=""
            width={1600}
            height={900}
            className="h-full w-full object-cover object-center opacity-65"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#070D1B] via-[#0B1324]/88 to-[#0B1324]/35"
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
          <RevealBlock direction="up" className="max-w-2xl space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
              Careers at {COMPANY.shortName}
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.08]">
              Careers at UK TekHood
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-slate-200">
              Work, learn and grow with a team that builds real impact—shipping live platforms like UK RentServe alongside enterprise cloud and SaaS systems.
            </p>
            <div className="pt-1">
              <a
                href="#openings"
                className="min-h-[46px] inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-6 text-sm font-bold text-[#0B1324] shadow-lg hover:brightness-105 transition-all"
              >
                <span>{hasOpenings ? 'View Openings' : 'Join Talent Network'}</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* 4 Perk Cards (Learning, Real Work, Flexibility, Great Team) */}
      <section className="py-12 sm:py-14 bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollStaggerGrid className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {CAREERS_PERKS.map((perk) => {
              const Icon = perk.icon;
              return (
                <ScrollStaggerItem key={perk.title}>
                  <div className="h-full rounded-2xl border border-slate-200/90 bg-[#F8FAFC] p-5 text-center space-y-2.5">
                    <span
                      className={`mx-auto inline-flex h-11 w-11 items-center justify-center rounded-2xl ${perk.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <h2 className="font-display text-base font-bold text-[#0F172A]">{perk.title}</h2>
                    <p className="text-xs leading-relaxed text-[#475569]">{perk.detail}</p>
                  </div>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStaggerGrid>
        </div>
      </section>

      {/* Open Positions + Application Form */}
      <section id="openings" className="py-14 lg:py-20 bg-[#F8FAFC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 sm:mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
              {hasOpenings ? 'Open Positions' : 'Talent Network & Future Openings'}
            </h2>
            {hasOpenings && (
              <div role="tablist" aria-label="Filter open positions by department" className="mobile-scroll-tabs gap-2 pb-1 sm:pb-0">
                {departments.map((dept) => (
                  <button
                    key={dept}
                    role="tab"
                    type="button"
                    aria-selected={selectedDept === dept}
                    onClick={() => setSelectedDept(dept)}
                    className={`min-h-[42px] shrink-0 rounded-full px-4 text-sm font-semibold active:scale-[0.98] transition-all cursor-pointer ${
                      selectedDept === dept
                        ? 'bg-[#0B1324] text-white'
                        : 'bg-white border border-slate-200 text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {dept}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-7 space-y-4">
              {!hasOpenings ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-9 space-y-5 shadow-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-800">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Always Open to Great Builders</span>
                  </span>
                  <div className="space-y-2.5">
                    <h3 className="font-display text-2xl font-bold text-[#0F172A]">
                      No Active Openings Right Now
                    </h3>
                    <p className="text-sm sm:text-base leading-relaxed text-[#475569]">
                      We don&apos;t have specific positions listed at the moment, but we&apos;re always glad to connect with thoughtful software engineers, designers, cloud specialists, and problem-solvers.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                    <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4 space-y-1">
                      <p className="font-display text-sm font-bold text-[#0F172A]">
                        Join Our Talent Pool
                      </p>
                      <p className="text-xs leading-relaxed text-[#475569]">
                        Submit your profile using the General Application form and we&apos;ll reach out when a matching role opens.
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4 space-y-1">
                      <p className="font-display text-sm font-bold text-[#0F172A]">
                        Write to Our Team
                      </p>
                      <p className="text-xs leading-relaxed text-[#475569]">
                        Share your resume or GitHub anytime at{' '}
                        <a
                          href={`mailto:${sanitizeMailto(COMPANY.careersEmail, 'careers@uktekhood.in')}`}
                          className="font-semibold text-amber-700 underline underline-offset-2"
                        >
                          {COMPANY.careersEmail || 'careers@uktekhood.in'}
                        </a>
                      </p>
                    </div>
                  </div>

                  <div className="pt-1 flex flex-wrap gap-3">
                    <a
                      href="#apply-form"
                      onClick={() => {
                        setApplyingRole('General Talent Pool / Future Openings');
                        setSubmitted(false);
                        setTimeout(() => document.getElementById('car-name')?.focus(), 80);
                      }}
                      className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-[#0B1324] px-5 text-sm font-semibold text-white hover:bg-amber-500 hover:text-[#0B1324] transition-colors"
                    >
                      <span>Send General Application</span>
                      <ArrowRight className="h-4 w-4" />
                    </a>
                    <a
                      href={`mailto:${sanitizeMailto(COMPANY.careersEmail, 'careers@uktekhood.in')}`}
                      className="min-h-[44px] inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-[#0F172A] hover:border-amber-500 transition-colors"
                    >
                      <Mail className="h-4 w-4 text-amber-600" />
                      <span>Email Resume</span>
                    </a>
                  </div>
                </div>
              ) : roles.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-7 text-center space-y-3 shadow-xs">
                  <h3 className="font-display text-lg font-bold text-[#0F172A]">
                    No openings in {selectedDept} right now
                  </h3>
                  <p className="text-sm text-[#475569]">
                    Check other departments or send a general application on the right.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedDept('All')}
                    className="min-h-[40px] rounded-full bg-[#0B1324] px-5 text-xs font-semibold text-white hover:bg-amber-500 hover:text-[#0B1324] transition-colors cursor-pointer"
                  >
                    Show All Openings
                  </button>
                </div>
              ) : (
                <ScrollStaggerGrid className="space-y-4">
                  {roles.map((role) => (
                    <ScrollStaggerItem key={role.id}>
                      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-3 shadow-xs hover:border-amber-400 transition-colors">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                            {role.department} · {role.division}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569]">
                            <MapPin className="h-3.5 w-3.5 text-amber-600" />
                            {role.location}
                          </span>
                        </div>
                        <h3 className="font-display text-xl font-bold text-[#0F172A]">{role.title}</h3>
                        <p className="text-sm leading-relaxed text-[#475569]">{role.summary}</p>
                        <div className="pt-1">
                          <a
                            href="#apply-form"
                            onClick={() => {
                              setApplyingRole(role.title);
                              setSubmitted(false);
                            }}
                            className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-bold text-amber-700 hover:text-[#0F172A]"
                          >
                            <span>Apply for this role</span>
                            <ArrowRight className="h-4 w-4" />
                          </a>
                        </div>
                      </div>
                    </ScrollStaggerItem>
                  ))}
                </ScrollStaggerGrid>
              )}
            </div>

            {/* Application Box */}
            <div id="apply-form" className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm">
              <div className="flex items-center gap-2.5 mb-4">
                <Briefcase className="h-5 w-5 text-amber-600" />
                <h3 className="font-display text-xl font-bold text-[#0F172A]">
                  {hasOpenings ? 'Direct Application' : 'General Application'}
                </h3>
              </div>

              {submitted ? (
                <div className="py-6 space-y-3" role="status" aria-live="polite">
                  <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                  <h4 className="font-display text-lg font-bold text-[#0F172A]">
                    Application Prepared
                  </h4>
                  <p className="text-sm text-[#475569]">
                    Thank you, {candidate.name}. Your interest in <strong>{applyingRole}</strong> has been logged—you can also send your CV directly to{' '}
                    <a href={`mailto:${sanitizeMailto(COMPANY.careersEmail, 'careers@uktekhood.in')}`} className="font-semibold text-amber-700 underline">
                      {COMPANY.careersEmail}
                    </a>.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setCandidate({ name: '', email: '', portfolio: '', note: '' });
                    }}
                    className="min-h-[42px] rounded-full border border-slate-300 px-5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 cursor-pointer"
                  >
                    Submit Another Application
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} method="POST" noValidate className="space-y-4">
                  {formErrors.submit && (
                    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                      {formErrors.submit}
                    </div>
                  )}

                  <div>
                    <label htmlFor="car-role" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                      Selected Role
                    </label>
                    <input
                      id="car-role"
                      type="text"
                      value={applyingRole}
                      onChange={(e) => setApplyingRole(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-[#0F172A] focus:border-amber-500 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="car-name" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                      Full Name <span aria-hidden="true" className="text-amber-600">*</span>
                    </label>
                    <input
                      id="car-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={candidate.name}
                      onChange={(e) => {
                        setCandidate((p) => ({ ...p, name: e.target.value }));
                        if (formErrors.name) setFormErrors((p) => ({ ...p, name: undefined }));
                      }}
                      placeholder="Your full name"
                      aria-invalid={Boolean(formErrors.name)}
                      className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 text-sm text-[#0F172A] focus:border-amber-500 focus:bg-white focus:outline-none"
                    />
                    {formErrors.name && (
                      <p role="alert" className="mt-1 text-xs font-medium text-red-600">{formErrors.name}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="car-email" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                      Email Address <span aria-hidden="true" className="text-amber-600">*</span>
                    </label>
                    <input
                      id="car-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={candidate.email}
                      onChange={(e) => {
                        setCandidate((p) => ({ ...p, email: e.target.value }));
                        if (formErrors.email) setFormErrors((p) => ({ ...p, email: undefined }));
                      }}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(formErrors.email)}
                      className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 text-sm text-[#0F172A] focus:border-amber-500 focus:bg-white focus:outline-none"
                    />
                    {formErrors.email && (
                      <p role="alert" className="mt-1 text-xs font-medium text-red-600">{formErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="car-url" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                      GitHub / LinkedIn / Portfolio URL
                    </label>
                    <input
                      id="car-url"
                      type="url"
                      value={candidate.portfolio}
                      onChange={(e) => {
                        setCandidate((p) => ({ ...p, portfolio: e.target.value }));
                        if (formErrors.portfolio) setFormErrors((p) => ({ ...p, portfolio: undefined }));
                      }}
                      placeholder="https://github.com/username"
                      aria-invalid={Boolean(formErrors.portfolio)}
                      className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 text-sm text-[#0F172A] focus:border-amber-500 focus:bg-white focus:outline-none"
                    />
                    {formErrors.portfolio && (
                      <p role="alert" className="mt-1 text-xs font-medium text-red-600">{formErrors.portfolio}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="car-note" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                      Short Note
                    </label>
                    <textarea
                      id="car-note"
                      rows={3}
                      value={candidate.note}
                      onChange={(e) => setCandidate((p) => ({ ...p, note: e.target.value }))}
                      placeholder="Tell us about systems or products you have built..."
                      className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-sm text-[#0F172A] focus:border-amber-500 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-6 text-sm font-bold text-[#0B1324] shadow-sm hover:brightness-105 disabled:opacity-60 transition-all cursor-pointer"
                  >
                    <span>{submitting ? 'Submitting…' : 'Submit Application'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
