import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
} from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import FaqSection from '../components/common/FaqSection';
import { RevealBlock } from '../components/motion/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';
import { sendEnquiryEmail } from '../lib/emailService';
import { sanitizeMailto, sanitizeTel, validateEmail } from '../utils/adminSecurity';

const INITIAL_FORM = {
  fullName: '',
  workEmail: '',
  organization: '',
  division: 'Website Development',
  projectScope: '',
  botcheck: false,
};

export default function ContactPage() {
  const { websiteContent, submitEnquiry } = useSiteData();
  const COMPANY = websiteContent.company;

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [retryingEmail, setRetryingEmail] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedRef, setSubmittedRef] = useState(null);

  const validateField = (field, value) => {
    const val = String(value || '').trim();
    if (field === 'fullName') return val ? undefined : 'Please enter your name.';
    if (field === 'workEmail') {
      return val && validateEmail(val) ? undefined : 'Enter a valid email address.';
    }
    if (field === 'projectScope') {
      return val.length >= 15
        ? undefined
        : 'Please share a brief message (15+ characters).';
    }
    return undefined;
  };

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleBlur = (field) => () => {
    if (!String(form[field] || '').trim() && !errors[field]) return;
    setErrors((prev) => ({ ...prev, [field]: validateField(field, form[field]) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const nextErrors = {
      fullName: validateField('fullName', form.fullName),
      workEmail: validateField('workEmail', form.workEmail),
      projectScope: validateField('projectScope', form.projectScope),
    };
    Object.keys(nextErrors).forEach((k) => {
      if (!nextErrors[k]) delete nextErrors[k];
    });
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const firstKey = Object.keys(nextErrors)[0];
      document.getElementById(
        firstKey === 'fullName' ? 'contact-name' : firstKey === 'workEmail' ? 'contact-email' : 'contact-msg'
      )?.focus();
      return;
    }

    if (form.botcheck) {
      setSubmittedRef({ id: 'UKT-RECEIVED', division: form.division, email: form.workEmail, emailSent: true });
      return;
    }

    setSubmitError('');
    setSubmitting(true);
    const savedRes = await submitEnquiry(form);
    if (!savedRes?.ok) {
      setSubmitting(false);
      setSubmitError(savedRes?.error || 'Could not send your message. Please try again.');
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

  return (
    <>
      <PageMeta
        title="Contact Us"
        description="Contact UK TekHood Private Limited — Bengaluru & Hubballi, Karnataka, India. Let's build something together."
        path="/contact"
      />

      {/* Split Dark Hero + Contact Form Card (Matching Mockup) */}
      <section className="relative bg-[#0B1324] text-white py-14 sm:py-20 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={websiteContent?.siteImages?.contactHeroBanner || '/images/hero-mountain-sunrise.jpg'}
            alt=""
            width={1600}
            height={900}
            className="h-full w-full object-cover object-center opacity-25"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#070D1B]/95 via-[#0B1324]/92 to-[#0F172A]/90"
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Info + Map Card */}
            <RevealBlock direction="left" className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <span className="inline-flex items-center rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
                  {COMPANY.legalName}
                </span>
                <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
                  Contact Us
                </h1>
                <p className="text-base text-slate-300">
                  Let&apos;s build something together. Reach out for Website Development, Mobile Application Development, ERPs Development, SaaS Application Development, or UK RentServe partnerships.
                </p>
              </div>

              <div className="space-y-3.5 pt-2">
                <a
                  href={`mailto:${sanitizeMailto(COMPANY.email)}`}
                  className="flex items-center gap-3 text-sm text-slate-200 hover:text-amber-300 transition-colors"
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 border border-white/10 text-amber-300">
                    <Mail className="h-4 w-4" />
                  </span>
                  <span>{COMPANY.email}</span>
                </a>
                <a
                  href={`tel:${sanitizeTel(COMPANY.phone)}`}
                  className="flex items-center gap-3 text-sm text-slate-200 hover:text-amber-300 transition-colors"
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 border border-white/10 text-amber-300">
                    <Phone className="h-4 w-4" />
                  </span>
                  <span>{COMPANY.phone}</span>
                </a>
                <div className="flex items-center gap-3 text-sm text-slate-200">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 border border-white/10 text-amber-300">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <span>Mahalingapur Karnataka, India</span>
                </div>
              </div>

              {/* Stylized Bengaluru Head Office Map Card */}
              <div className="relative rounded-2xl border border-white/15 bg-[#E2E8F0] text-[#0F172A] h-48 overflow-hidden shadow-lg">
                <svg
                  viewBox="0 0 400 200"
                  fill="none"
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full opacity-70"
                >
                  <path d="M0 45 H400 M0 110 H400 M0 165 H400 M75 0 V200 M195 0 V200 M310 0 V200" stroke="#CBD5E1" strokeWidth="4" />
                  <path d="M-20 175 L420 20" stroke="#FFFFFF" strokeWidth="8" />
                  <path d="M30 0 L280 200" stroke="#F1F5F9" strokeWidth="6" />
                  <circle cx="195" cy="105" r="42" fill="#F59E0B" fillOpacity="0.16" />
                </svg>
                <div className="relative h-full flex flex-col items-center justify-center p-4 text-center">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#F59E0B] to-[#EA580C] text-white shadow-md">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div className="mt-2 rounded-xl bg-white/95 backdrop-blur-sm px-3.5 py-1.5 shadow-sm border border-slate-200">
                    <p className="font-display text-xs font-extrabold text-[#0F172A]">
                      Mahalingpur &amp; Bagalkote 
                    </p>
                    <p className="text-[11px] font-medium text-slate-600">
                      Head Office · Karnataka, India
                    </p>
                  </div>
                </div>
              </div>
            </RevealBlock>

            {/* Right Clean Light Form Card */}
            <RevealBlock direction="right" className="lg:col-span-7">
              <div className="rounded-3xl bg-white text-[#0F172A] p-6 sm:p-9 shadow-2xl border border-slate-200/80">
                {submittedRef ? (
                  <div className="py-8 text-center space-y-4" role="status" aria-live="polite">
                    <div
                      className={`mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full ${
                        submittedRef.emailSent
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {submittedRef.emailSent ? (
                        <CheckCircle2 className="h-6 w-6" />
                      ) : (
                        <AlertTriangle className="h-6 w-6" />
                      )}
                    </div>
                    <h2 className="font-display text-2xl font-bold text-[#0F172A]">
                      {submittedRef.emailSent
                        ? `Message Sent — ${submittedRef.id}`
                        : `Enquiry Logged — ${submittedRef.id}`}
                    </h2>
                    <p className="text-sm text-[#475569] max-w-md mx-auto">
                      Thank you! Your message for <strong>{submittedRef.division}</strong> has been logged under <strong>{submittedRef.email}</strong>.
                    </p>
                    {!submittedRef.emailSent && (
                      <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-950 max-w-md mx-auto">
                        {submittedRef.emailReason === 'unconfigured'
                          ? 'Direct email relay awaits Web3Forms setup. You can also send via your mail app below.'
                          : submittedRef.emailMessage || 'Could not reach the email relay. Retry or use your mail app below.'}
                      </p>
                    )}
                    <div className="pt-2 flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSubmittedRef(null);
                          setForm(INITIAL_FORM);
                        }}
                        className="min-h-[44px] rounded-full border border-slate-300 px-5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 cursor-pointer"
                      >
                        Send Another Message
                      </button>
                      {!submittedRef.emailSent && submittedRef.emailReason !== 'unconfigured' && (
                        <button
                          type="button"
                          disabled={retryingEmail}
                          onClick={handleRetryEmail}
                          className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-amber-500 px-5 text-sm font-bold text-[#0B1324] hover:brightness-105 cursor-pointer"
                        >
                          <RefreshCw className={`h-4 w-4 ${retryingEmail ? 'animate-spin' : ''}`} />
                          <span>{retryingEmail ? 'Retrying…' : 'Retry Email'}</span>
                        </button>
                      )}
                      <a
                        href={`mailto:${sanitizeMailto(COMPANY.email)}?subject=${encodeURIComponent(
                          `[${submittedRef.id}] ${submittedRef.division} Enquiry`
                        )}&body=${encodeURIComponent(
                          `Name: ${form.fullName}\nEmail: ${form.workEmail}\n\n${form.projectScope}`
                        )}`}
                        className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-[#0B1324] px-5 text-sm font-semibold text-white hover:bg-slate-800"
                      >
                        <span>Open Mail Client</span>
                        <ArrowRight className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} method="POST" noValidate className="space-y-4">
                    <div className="mb-2">
                      <h2 className="font-display text-2xl font-bold text-[#0F172A]">
                        Send us a message
                      </h2>
                      <p className="text-xs sm:text-sm text-[#475569] mt-1">
                        Our engineering and consulting team typically responds within one business day.
                      </p>
                    </div>

                    {submitError && (
                      <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                        {submitError}
                      </div>
                    )}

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

                    <div>
                      <label htmlFor="contact-name" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                        Your Name <span aria-hidden="true" className="text-amber-600">*</span>
                      </label>
                      <input
                        id="contact-name"
                        name="fullName"
                        type="text"
                        required
                        autoComplete="name"
                        value={form.fullName}
                        onChange={handleChange('fullName')}
                        onBlur={handleBlur('fullName')}
                        placeholder="Your Name"
                        aria-invalid={Boolean(errors.fullName)}
                        className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:outline-none"
                      />
                      {errors.fullName && (
                        <p role="alert" className="mt-1 text-xs font-medium text-red-600">{errors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                        Your Email <span aria-hidden="true" className="text-amber-600">*</span>
                      </label>
                      <input
                        id="contact-email"
                        name="workEmail"
                        type="email"
                        required
                        autoComplete="email"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        value={form.workEmail}
                        onChange={handleChange('workEmail')}
                        onBlur={handleBlur('workEmail')}
                        placeholder="Your Email"
                        aria-invalid={Boolean(errors.workEmail)}
                        className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:outline-none"
                      />
                      {errors.workEmail && (
                        <p role="alert" className="mt-1 text-xs font-medium text-red-600">{errors.workEmail}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="contact-org" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                          Organization
                        </label>
                        <input
                          id="contact-org"
                          name="organization"
                          type="text"
                          autoComplete="organization"
                          value={form.organization}
                          onChange={handleChange('organization')}
                          placeholder="Company (optional)"
                          className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-div" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                          Topic / Solution
                        </label>
                        <select
                          id="contact-div"
                          name="division"
                          value={form.division}
                          onChange={handleChange('division')}
                          className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 text-sm text-[#0F172A] focus:border-amber-500 focus:bg-white focus:outline-none"
                        >
                          <option value="Website Development">Website Development</option>
                          <option value="Mobile Application Development">Mobile Application Development</option>
                          <option value="ERPs Development">ERPs Development</option>
                          <option value="SaaS Application Development">SaaS Application Development</option>
                          <option value="UK RentServe">UK RentServe</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-msg" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                        Your Message <span aria-hidden="true" className="text-amber-600">*</span>
                      </label>
                      <textarea
                        id="contact-msg"
                        name="projectScope"
                        required
                        minLength={15}
                        rows={4}
                        value={form.projectScope}
                        onChange={handleChange('projectScope')}
                        onBlur={handleBlur('projectScope')}
                        placeholder="Your Message"
                        aria-invalid={Boolean(errors.projectScope)}
                        className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:outline-none"
                      />
                      {errors.projectScope && (
                        <p role="alert" className="mt-1 text-xs font-medium text-red-600">{errors.projectScope}</p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-6 text-sm font-bold text-[#0B1324] shadow-md shadow-amber-500/20 hover:brightness-105 disabled:opacity-60 active:scale-[0.99] transition-all cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Sending Message…</span>
                        </>
                      ) : (
                        <>
                          <span>Send Message</span>
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      <FaqSection compact />
    </>
  );
}
