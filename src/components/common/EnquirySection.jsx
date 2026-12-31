import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { MagneticButton, RevealBlock } from '../motion/MotionPrimitives';
import { useSiteData } from '../../context/SiteDataContext';
import { sendEnquiryEmail } from '../../lib/emailService';
import { sanitizeMailto, sanitizeTel, validateEmail } from '../../utils/adminSecurity';

const INITIAL_FORM = {
  fullName: '',
  workEmail: '',
  organization: '',
  division: 'IT Services',
  projectScope: '',
  botcheck: false,
};

export default function EnquirySection({
  defaultDivision = 'IT Services',
  heading = 'Start a Technical or Business Conversation',
  subheading = 'Share your system goals, product roadmap, or platform partnership inquiry. Our engineering leadership reviews every brief directly.',
  compact = false,
}) {
  const { websiteContent, submitEnquiry } = useSiteData();
  const COMPANY = websiteContent.company;
  const [form, setForm] = useState({ ...INITIAL_FORM, division: defaultDivision });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [retryingEmail, setRetryingEmail] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedRef, setSubmittedRef] = useState(null);

  const validateField = (field, value) => {
    const val = String(value || '').trim();
    if (field === 'fullName') {
      return val ? undefined : 'Please enter your full name.';
    }
    if (field === 'workEmail') {
      return val && validateEmail(val)
        ? undefined
        : 'Enter a valid business or personal email address.';
    }
    if (field === 'projectScope') {
      return val.length >= 15
        ? undefined
        : 'Please provide at least a brief summary (15+ characters) of your requirement.';
    }
    return undefined;
  };

  const validate = () => {
    const nextErrors = {};
    const nameErr = validateField('fullName', form.fullName);
    const emailErr = validateField('workEmail', form.workEmail);
    const scopeErr = validateField('projectScope', form.projectScope);
    if (nameErr) nextErrors.fullName = nameErr;
    if (emailErr) nextErrors.workEmail = emailErr;
    if (scopeErr) nextErrors.projectScope = scopeErr;
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const firstKey = Object.keys(nextErrors)[0];
      const fieldId =
        firstKey === 'fullName'
          ? 'enq-name'
          : firstKey === 'workEmail'
          ? 'enq-email'
          : 'enq-scope';
      document.getElementById(fieldId)?.focus();
      return;
    }

    // Honeypot bot check — silently stop without logging or emailing
    if (form.botcheck) {
      setSubmittedRef({
        id: 'UKT-RECEIVED',
        division: form.division,
        email: form.workEmail,
        emailSent: true,
      });
      return;
    }

    setSubmitError('');
    setSubmitting(true);
    const savedRes = await submitEnquiry(form);
    if (!savedRes?.ok) {
      setSubmitting(false);
      setSubmitError(savedRes?.error || 'Could not submit your enquiry. Please try again.');
      return;
    }
    const saved = savedRes.record;
    const emailRes = savedRes.emailHandledByApi
      ? { ok: true }
      : await sendEnquiryEmail({
          fullName: form.fullName,
          workEmail: form.workEmail,
          organization: form.organization,
          division: form.division,
          projectScope: form.projectScope,
          referenceId: saved.id,
          companyName: COMPANY.legalName,
          botcheck: form.botcheck,
        });
    setSubmitting(false);

    setSubmittedRef({
      id: saved.id,
      division: saved.division,
      email: saved.workEmail,
      emailSent: Boolean(emailRes.ok),
      emailReason: emailRes.reason || '',
      emailMessage: emailRes.message || '',
    });
  };

  const handleRetryEmail = async () => {
    if (!submittedRef || retryingEmail) return;
    setRetryingEmail(true);
    const emailRes = await sendEnquiryEmail({
      fullName: form.fullName,
      workEmail: form.workEmail,
      organization: form.organization,
      division: form.division,
      projectScope: form.projectScope,
      referenceId: submittedRef.id,
      companyName: COMPANY.legalName,
      botcheck: form.botcheck,
    });
    setRetryingEmail(false);

    setSubmittedRef((prev) =>
      prev
        ? {
            ...prev,
            emailSent: Boolean(emailRes.ok),
            emailReason: emailRes.reason || '',
            emailMessage: emailRes.message || '',
          }
        : prev
    );
  };

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleBlur = (field) => () => {
    if (!String(form[field] || '').trim() && !errors[field]) return;
    const err = validateField(field, form[field]);
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  return (
    <section
      aria-labelledby="enquiry-heading"
      className={`${compact ? 'py-12 sm:py-14' : 'py-14 sm:py-18 lg:py-24'} bg-[#FAF5EC] border-t border-[#E7DEC9]`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Narrative */}
          <RevealBlock direction="left" className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E7DEC9] bg-white px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#E61626]">
              Business & Product Enquiry
            </span>
            <h2
              id="enquiry-heading"
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#0C131F] leading-[1.12]"
            >
              {heading}
            </h2>
            <p className="text-base leading-relaxed text-[#4C5766]">
              {subheading}
            </p>

            <div className="space-y-4 pt-3 border-t border-[#E7DEC9]">
              <div className="flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-[#E61626] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-[#0C131F]">
                    Karnataka Local Technical Support
                  </h3>
                  <p className="text-sm text-[#4C5766]">
                    Direct evaluation for ERP Suites, SaaS Apps, Digital Platforms & UK RentServe.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-[#C44D00] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-[#0C131F]">
                    Direct Contact Desk
                  </h3>
                  <p className="text-sm text-[#4C5766]">
                    Email{' '}
                    <a
                      href={`mailto:${sanitizeMailto(COMPANY.email)}`}
                      className="inline-flex items-center min-h-[32px] font-medium text-[#E61626] underline underline-offset-2"
                    >
                      {COMPANY.email}
                    </a>{' '}
                    or call{' '}
                    <a
                      href={`tel:${sanitizeTel(COMPANY.phone)}`}
                      className="inline-flex items-center min-h-[32px] font-medium text-[#0C131F] underline decoration-[#E7DEC9] underline-offset-2"
                    >
                      {COMPANY.phone}
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </RevealBlock>

          {/* Right Structured Form */}
          <RevealBlock direction="right" className="lg:col-span-7">
            <div className="rounded-2xl border border-[#E7DEC9] bg-white p-5 sm:p-8 shadow-sm">
              {submittedRef ? (
                <div className="py-8 text-center space-y-4" role="status" aria-live="polite">
                  <div
                    className={`mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full ${
                      submittedRef.emailSent
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-[#E61626]/10 text-[#E61626]'
                    }`}
                  >
                    {submittedRef.emailSent ? (
                      <CheckCircle2 className="h-6 w-6" />
                    ) : (
                      <AlertTriangle className="h-6 w-6" />
                    )}
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#0C131F]">
                    {submittedRef.emailSent
                      ? `Enquiry Sent & Logged — ${submittedRef.id}`
                      : `Enquiry Logged — ${submittedRef.id}`}
                  </h3>
                  {submittedRef.emailSent ? (
                    <p className="text-sm text-[#4C5766] max-w-md mx-auto">
                      Your brief for <strong className="text-[#0C131F]">{submittedRef.division}</strong> has been emailed to our desk (<strong className="text-[#0C131F]">{COMPANY.email}</strong>) and logged under your contact <strong className="text-[#0C131F]">{submittedRef.email}</strong>.
                    </p>
                  ) : (
                    <div className="space-y-2 max-w-md mx-auto">
                      <p className="text-sm text-[#4C5766]">
                        Your brief for <strong className="text-[#0C131F]">{submittedRef.division}</strong> is logged in our portal.
                      </p>
                      <p
                        role="alert"
                        className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-950"
                      >
                        {submittedRef.emailReason === 'unconfigured'
                          ? 'Direct email delivery awaits Web3Forms configuration. You can send via your mail app below.'
                          : submittedRef.emailMessage || 'Could not reach the email relay. You can retry or open your mail app below.'}
                      </p>
                    </div>
                  )}
                  <div className="pt-2 flex flex-col sm:flex-row flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedRef(null);
                        setForm({ ...INITIAL_FORM, division: defaultDivision });
                      }}
                      className="min-h-[46px] rounded-xl border border-[#E7DEC9] px-5 text-sm font-semibold text-[#0C131F] hover:bg-[#FAF5EC] active:scale-[0.98] transition-all cursor-pointer"
                    >
                      Submit Another Brief
                    </button>
                    {!submittedRef.emailSent && submittedRef.emailReason !== 'unconfigured' && (
                      <button
                        type="button"
                        disabled={retryingEmail}
                        onClick={handleRetryEmail}
                        className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#E61626] px-5 text-sm font-semibold text-white hover:bg-[#C4101E] disabled:opacity-60 active:scale-[0.98] transition-all cursor-pointer"
                      >
                        <RefreshCw className={`h-4 w-4 ${retryingEmail ? 'animate-spin' : ''}`} />
                        <span>{retryingEmail ? 'Retrying…' : 'Retry Email'}</span>
                      </button>
                    )}
                    <a
                      href={`mailto:${sanitizeMailto(COMPANY.email)}?subject=${encodeURIComponent(
                        `[${submittedRef.id}] ${submittedRef.division} Enquiry`
                      )}&body=${encodeURIComponent(
                        `Name: ${form.fullName}\nEmail: ${form.workEmail}\nOrganization: ${form.organization || 'Direct Prospect'}\n\n${form.projectScope}`
                      )}`}
                      className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0C131F] px-5 text-sm font-semibold text-white hover:bg-[#1E2B3E] active:scale-[0.98] transition-all"
                    >
                      <span>Open in Mail Client</span>
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  method="POST"
                  aria-labelledby="enquiry-heading"
                  noValidate
                  className="space-y-4 sm:space-y-5"
                >
                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-[#E61626]/30 bg-[#E61626]/8 px-4 py-3 text-xs font-semibold text-[#E61626]"
                    >
                      {submitError}
                    </div>
                  )}

                  {/* Accessible honeypot field hidden from assistive technology */}
                  <input
                    type="checkbox"
                    name="botcheck"
                    checked={form.botcheck}
                    onChange={handleChange('botcheck')}
                    tabIndex={-1}
                    aria-hidden="true"
                    autoComplete="off"
                    className="sr-only"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                    <div>
                      <label htmlFor="enq-name" className="block text-sm font-semibold text-[#0C131F] mb-1.5">
                        Full Name <span aria-hidden="true" className="text-[#E61626]">*</span>
                      </label>
                      <input
                        id="enq-name"
                        name="fullName"
                        type="text"
                        required
                        autoComplete="name"
                        enterKeyHint="next"
                        value={form.fullName}
                        onChange={handleChange('fullName')}
                        onBlur={handleBlur('fullName')}
                        placeholder="Aarav Kulkarni"
                        aria-invalid={Boolean(errors.fullName)}
                        aria-describedby={errors.fullName ? 'enq-name-error' : undefined}
                        className="w-full min-h-[46px] rounded-xl border border-[#D6C9B0] bg-[#FFFDF9] px-3.5 text-base sm:text-sm text-[#0C131F] placeholder:text-[#8D99A8] focus:border-[#E61626] focus:bg-white focus:outline-none"
                      />
                      {errors.fullName && (
                        <p id="enq-name-error" role="alert" className="mt-1.5 text-xs font-medium text-[#E61626]">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="enq-email" className="block text-sm font-semibold text-[#0C131F] mb-1.5">
                        Work Email <span aria-hidden="true" className="text-[#E61626]">*</span>
                      </label>
                      <input
                        id="enq-email"
                        name="workEmail"
                        type="email"
                        required
                        autoComplete="email"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        enterKeyHint="next"
                        value={form.workEmail}
                        onChange={handleChange('workEmail')}
                        onBlur={handleBlur('workEmail')}
                        placeholder="name@company.com"
                        aria-invalid={Boolean(errors.workEmail)}
                        aria-describedby={errors.workEmail ? 'enq-email-error' : undefined}
                        className="w-full min-h-[46px] rounded-xl border border-[#D6C9B0] bg-[#FFFDF9] px-3.5 text-base sm:text-sm text-[#0C131F] placeholder:text-[#8D99A8] focus:border-[#E61626] focus:bg-white focus:outline-none"
                      />
                      {errors.workEmail && (
                        <p id="enq-email-error" role="alert" className="mt-1.5 text-xs font-medium text-[#E61626]">
                          {errors.workEmail}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                    <div>
                      <label htmlFor="enq-org" className="block text-sm font-semibold text-[#0C131F] mb-1.5">
                        Company / Organization
                      </label>
                      <input
                        id="enq-org"
                        name="organization"
                        type="text"
                        autoComplete="organization"
                        enterKeyHint="next"
                        value={form.organization}
                        onChange={handleChange('organization')}
                        placeholder="Organization name"
                        className="w-full min-h-[46px] rounded-xl border border-[#D6C9B0] bg-[#FFFDF9] px-3.5 text-base sm:text-sm text-[#0C131F] placeholder:text-[#8D99A8] focus:border-[#E61626] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="enq-div" className="block text-sm font-semibold text-[#0C131F] mb-1.5">
                        Division or Product
                      </label>
                      <select
                        id="enq-div"
                        name="division"
                        value={form.division}
                        onChange={handleChange('division')}
                        className="w-full min-h-[46px] rounded-xl border border-[#D6C9B0] bg-[#FFFDF9] px-3.5 text-base sm:text-sm text-[#0C131F] focus:border-[#E61626] focus:bg-white focus:outline-none"
                      >
                        <option value="IT Services">IT Services & Modernization</option>
                        <option value="SaaS Products">SaaS Products Engineering</option>
                        <option value="Digital Platforms">Digital Platforms & Marketplaces</option>
                        <option value="UK RentServe">UK RentServe Partnership / Platform</option>
                        <option value="TekFlow Ops">TekFlow Ops (Beta Access)</option>
                        <option value="Cloud & AI Systems">Cloud & AI Architecture</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="enq-scope" className="block text-sm font-semibold text-[#0C131F] mb-1.5">
                      Project Scope or Business Objective <span aria-hidden="true" className="text-[#E61626]">*</span>
                    </label>
                    <textarea
                      id="enq-scope"
                      name="projectScope"
                      required
                      minLength={15}
                      rows={4}
                      value={form.projectScope}
                      onChange={handleChange('projectScope')}
                      onBlur={handleBlur('projectScope')}
                      placeholder="Outline the system, platform, or product challenge you want to solve..."
                      aria-invalid={Boolean(errors.projectScope)}
                      aria-describedby={errors.projectScope ? 'enq-scope-error' : undefined}
                      className="w-full rounded-xl border border-[#D6C9B0] bg-[#FFFDF9] p-3.5 text-base sm:text-sm text-[#0C131F] placeholder:text-[#8D99A8] focus:border-[#E61626] focus:bg-white focus:outline-none"
                    />
                    {errors.projectScope && (
                      <p id="enq-scope-error" role="alert" className="mt-1.5 text-xs font-medium text-[#E61626]">
                        {errors.projectScope}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                    <p className="text-xs text-[#667385]">
                      Protected under UK TekHood corporate confidentiality guidelines.
                    </p>
                    <MagneticButton
                      type="submit"
                      disabled={submitting}
                      aria-busy={submitting}
                      className="min-h-[48px] w-full sm:w-auto shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-2 rounded-xl bg-[#E61626] px-6 text-sm font-semibold text-white hover:bg-[#C4101E] disabled:opacity-60 active:scale-[0.98] transition-all cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                          <span>Sending Enquiry…</span>
                        </>
                      ) : (
                        <>
                          <span>Submit Business Enquiry</span>
                          <ArrowRight className="h-4 w-4 shrink-0" />
                        </>
                      )}
                    </MagneticButton>
                  </div>
                </form>
              )}
            </div>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
