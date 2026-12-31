import React, { useState } from 'react';
import { ArrowRight, Briefcase, CheckCircle2, MapPin } from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import { RevealBlock, ScrollStaggerGrid, ScrollStaggerItem } from '../components/motion/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { sanitizeMailto, sanitizeSafeUrl, validateEmail } from '../utils/adminSecurity';

export default function CareersPage() {
  const { openCareers: OPEN_ROLES, websiteContent, submitJobApplication } = useSiteData();
  const COMPANY = websiteContent.company;
  const [selectedDept, setSelectedDept] = useState('All');
  const [applyingRole, setApplyingRole] = useState(OPEN_ROLES[0]?.title || 'General Engineering / Design Application');
  const [candidate, setCandidate] = useState({ name: '', email: '', portfolio: '', note: '' });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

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
        description="Build enterprise IT systems, SaaS suites, and regional digital platforms with UK TekHood Pvt Ltd."
        path="/careers"
      />

      <section className="bg-gradient-to-b from-[#FFFDF9] via-[#FAF5EC] to-[#FFFDF9] text-[#0C131F] py-14 lg:py-20 bg-arch-grid-light border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD400]/65 bg-[#FFD400]/18 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#7A4400]">
              Careers at {COMPANY.shortName}
            </span>
            <h1 className="font-display text-[2rem] leading-[1.1] sm:text-5xl font-extrabold tracking-tight text-[#0C131F]">
              Do high-ownership engineering work across services and live products.
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[#4C5766]">
              At UK TekHood Pvt Ltd, engineers and designers collaborate directly on architecture decisions—shipping production platforms like UK RentServe alongside enterprise cloud systems.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-[#FAF5EC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 sm:mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0C131F]">Open Positions</h2>
            <div role="tablist" aria-label="Filter open positions by department" className="mobile-scroll-tabs gap-2 pb-1 sm:pb-0">
              {departments.map((dept) => (
                <button
                  key={dept}
                  role="tab"
                  type="button"
                  aria-selected={selectedDept === dept}
                  onClick={() => setSelectedDept(dept)}
                  className={`min-h-[42px] shrink-0 rounded-xl px-4 text-sm font-semibold active:scale-[0.98] transition-all cursor-pointer ${
                    selectedDept === dept
                      ? 'bg-[#E61626] text-white shadow-xs'
                      : 'bg-white border border-[#E7DEC9] text-[#4C5766] hover:text-[#0C131F]'
                  }`}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <ScrollStaggerGrid className="lg:col-span-7 space-y-4">
              {roles.map((role) => (
                <ScrollStaggerItem key={role.id}>
                  <div
                    className="rounded-2xl border border-[#E7DEC9] bg-white p-5 sm:p-6 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#C44D00]">
                        {role.department} · {role.division}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4C5766]">
                        <MapPin className="h-3.5 w-3.5 text-[#E61626]" />
                        {role.location}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#0C131F]">{role.title}</h3>
                    <p className="text-sm leading-relaxed text-[#4C5766]">{role.summary}</p>
                    <div className="pt-1">
                      <a
                        href="#apply-form"
                        onClick={() => {
                          setApplyingRole(role.title);
                          setSubmitted(false);
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-semibold text-[#E61626] hover:text-[#C4101E]"
                      >
                        <span>Apply for this role</span>
                        <ArrowRight className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                </ScrollStaggerItem>
              ))}
            </ScrollStaggerGrid>

            {/* Application Box */}
            <div id="apply-form" className="lg:col-span-5 rounded-2xl border border-[#E7DEC9] bg-white p-5 sm:p-8 shadow-sm">
              <div className="flex items-center gap-2.5 mb-4">
                <Briefcase className="h-5 w-5 text-[#E61626]" />
                <h3 className="font-display text-xl font-bold text-[#0C131F]">Direct Application</h3>
              </div>

              {submitted ? (
                <div className="py-6 space-y-3" role="status" aria-live="polite">
                  <CheckCircle2 className="h-8 w-8 text-[#E61626]" />
                  <h4 className="font-display text-lg font-bold text-[#0C131F]">
                    Application Prepared
                  </h4>
                  <p className="text-sm text-[#4C5766]">
                    Thank you, {candidate.name}. Your interest in <strong>{applyingRole}</strong> has been logged—you can also send your CV directly to{' '}
                    <a href={`mailto:${sanitizeMailto(COMPANY.careersEmail, 'careers@uktekhood.in')}`} className="font-semibold text-[#E61626]">
                      {COMPANY.careersEmail}
                    </a>.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setCandidate({ name: '', email: '', portfolio: '', note: '' });
                    }}
                    className="min-h-[44px] rounded-xl border border-[#E7DEC9] px-4 text-sm font-semibold text-[#0C131F] hover:bg-[#FAF5EC] active:scale-[0.98] transition-all cursor-pointer"
                  >
                    Submit Another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  {formErrors.submit && (
                    <div role="alert" className="rounded-xl border border-[#E61626]/30 bg-[#E61626]/8 px-3.5 py-2.5 text-xs font-semibold text-[#E61626]">
                      {formErrors.submit}
                    </div>
                  )}
                  <div>
                    <label htmlFor="car-role" className="block text-sm font-semibold text-[#0C131F] mb-1.5">
                      Target Role
                    </label>
                    <select
                      id="car-role"
                      value={applyingRole}
                      onChange={(e) => setApplyingRole(e.target.value)}
                      className="w-full min-h-[46px] rounded-xl border border-[#D6C9B0] bg-[#FFFDF9] px-3.5 text-base sm:text-sm text-[#0C131F]"
                    >
                      {OPEN_ROLES.map((r) => (
                        <option key={r.id} value={r.title}>{r.title}</option>
                      ))}
                      <option value="General Engineering / Design Application">
                        General Engineering / Design Application
                      </option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="car-name" className="block text-sm font-semibold text-[#0C131F] mb-1.5">
                      Full Name <span className="text-[#E61626]">*</span>
                    </label>
                    <input
                      id="car-name"
                      type="text"
                      autoComplete="name"
                      value={candidate.name}
                      onChange={(e) => {
                        setCandidate((p) => ({ ...p, name: e.target.value }));
                        if (formErrors.name) setFormErrors((p) => ({ ...p, name: undefined }));
                      }}
                      placeholder="Your full name"
                      aria-invalid={Boolean(formErrors.name)}
                      className="w-full min-h-[46px] rounded-xl border border-[#D6C9B0] bg-[#FFFDF9] px-3.5 text-base sm:text-sm text-[#0C131F]"
                    />
                    {formErrors.name && (
                      <p role="alert" className="mt-1 text-xs font-medium text-[#E61626]">{formErrors.name}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="car-email" className="block text-sm font-semibold text-[#0C131F] mb-1.5">
                      Email <span className="text-[#E61626]">*</span>
                    </label>
                    <input
                      id="car-email"
                      type="email"
                      autoComplete="email"
                      value={candidate.email}
                      onChange={(e) => {
                        setCandidate((p) => ({ ...p, email: e.target.value }));
                        if (formErrors.email) setFormErrors((p) => ({ ...p, email: undefined }));
                      }}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(formErrors.email)}
                      className="w-full min-h-[46px] rounded-xl border border-[#D6C9B0] bg-[#FFFDF9] px-3.5 text-base sm:text-sm text-[#0C131F]"
                    />
                    {formErrors.email && (
                      <p role="alert" className="mt-1 text-xs font-medium text-[#E61626]">{formErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="car-url" className="block text-sm font-semibold text-[#0C131F] mb-1.5">
                      GitHub / Portfolio / LinkedIn URL
                    </label>
                    <input
                      id="car-url"
                      type="url"
                      autoComplete="url"
                      value={candidate.portfolio}
                      onChange={(e) => {
                        setCandidate((p) => ({ ...p, portfolio: e.target.value }));
                        if (formErrors.portfolio) setFormErrors((p) => ({ ...p, portfolio: undefined }));
                      }}
                      placeholder="https://github.com/..."
                      aria-invalid={Boolean(formErrors.portfolio)}
                      className="w-full min-h-[46px] rounded-xl border border-[#D6C9B0] bg-[#FFFDF9] px-3.5 text-base sm:text-sm text-[#0C131F]"
                    />
                    {formErrors.portfolio && (
                      <p role="alert" className="mt-1 text-xs font-medium text-[#E61626]">{formErrors.portfolio}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="car-note" className="block text-sm font-semibold text-[#0C131F] mb-1.5">
                      Brief Engineering / Project Note
                    </label>
                    <textarea
                      id="car-note"
                      rows={3}
                      value={candidate.note}
                      onChange={(e) => setCandidate((p) => ({ ...p, note: e.target.value }))}
                      placeholder="Highlight a system or product you shipped..."
                      className="w-full rounded-xl border border-[#D6C9B0] bg-[#FFFDF9] p-3.5 text-base sm:text-sm text-[#0C131F]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-[48px] w-full rounded-xl bg-[#E61626] text-sm font-semibold text-white hover:bg-[#C4101E] disabled:opacity-60 active:scale-[0.98] transition-all cursor-pointer"
                  >
                    {submitting ? 'Submitting…' : 'Submit Application'}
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
