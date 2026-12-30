import React, { useState } from 'react';
import { ArrowRight, Briefcase, CheckCircle2, MapPin } from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import { RevealBlock, ScrollStaggerGrid, ScrollStaggerItem } from '../components/motion/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';

export default function CareersPage() {
  const { openCareers: OPEN_ROLES, websiteContent, submitJobApplication } = useSiteData();
  const COMPANY = websiteContent.company;
  const [selectedDept, setSelectedDept] = useState('All');
  const [applyingRole, setApplyingRole] = useState(OPEN_ROLES[0]?.title || 'General Engineering / Design Application');
  const [candidate, setCandidate] = useState({ name: '', email: '', portfolio: '', note: '' });
  const [submitted, setSubmitted] = useState(false);

  const departments = ['All', ...Array.from(new Set(OPEN_ROLES.map((r) => r.department).filter(Boolean)))];
  const roles =
    selectedDept === 'All'
      ? OPEN_ROLES
      : OPEN_ROLES.filter((r) => r.department === selectedDept);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!candidate.name.trim() || !candidate.email.trim()) return;
    submitJobApplication({
      roleTitle: applyingRole,
      name: candidate.name,
      email: candidate.email,
      portfolio: candidate.portfolio,
      note: candidate.note,
    });
    setSubmitted(true);
  };

  return (
    <>
      <PageMeta
        title="Careers"
        description="Build enterprise IT systems, SaaS suites, and regional digital platforms with UK TekHood Pvt Ltd."
        path="/careers"
      />

      <section className="bg-gradient-to-b from-[#FFFDF9] via-[#FAF5EC] to-[#FFFDF9] text-[#0C131F] py-16 lg:py-24 bg-arch-grid-light border-b border-[#E7DEC9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 max-w-4xl space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD400]/55 bg-[#FFD400]/18 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#8A4B00]">
            Careers at {COMPANY.shortName}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-[#0C131F]">
            Do high-ownership engineering work across services and live products.
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-[#4C5766]">
            At UK TekHood Pvt Ltd, engineers and designers collaborate directly on architecture decisions—shipping production platforms like UK RentServe alongside enterprise cloud systems.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#FAF8F4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
            <h2 className="font-display text-3xl font-bold text-[#0C131F]">Open Positions</h2>
            <div className="flex flex-wrap gap-2">
              {departments.map((dept) => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedDept(dept)}
                  className={`min-h-[40px] rounded-lg px-4 text-sm font-semibold cursor-pointer ${
                    selectedDept === dept
                      ? 'bg-[#E61626] text-white'
                      : 'bg-white border border-[#E2DDD4] text-[#4C5766]'
                  }`}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <ScrollStaggerGrid className="lg:col-span-7 space-y-4">
              {roles.map((role) => (
                <ScrollStaggerItem key={role.id}>
                  <div
                    className="rounded-2xl border border-[#E7DEC9] bg-white p-6 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#FF6B00]">
                        {role.department} · {role.division}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4C5766]">
                        <MapPin className="h-3.5 w-3.5 text-[#E61626]" />
                        {role.location}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#0C131F]">{role.title}</h3>
                    <p className="text-sm leading-relaxed text-[#4C5766]">{role.summary}</p>
                    <div className="pt-2">
                      <a
                        href="#apply-form"
                        onClick={() => {
                          setApplyingRole(role.title);
                          setSubmitted(false);
                        }}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E61626] hover:text-[#C4101E]"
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
            <div id="apply-form" className="lg:col-span-5 rounded-2xl border border-[#E2DDD4] bg-white p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-2.5 mb-4">
                <Briefcase className="h-5 w-5 text-[#E61626]" />
                <h3 className="font-display text-xl font-bold text-[#0C131F]">Direct Application</h3>
              </div>

              {submitted ? (
                <div className="py-6 space-y-3">
                  <CheckCircle2 className="h-8 w-8 text-[#E61626]" />
                  <h4 className="font-display text-lg font-bold text-[#0C131F]">
                    Application Prepared
                  </h4>
                  <p className="text-sm text-[#4C5766]">
                    Thank you, {candidate.name}. Your interest in <strong>{applyingRole}</strong> is ready—you can also send your CV directly to{' '}
                    <a href={`mailto:${COMPANY.careersEmail}`} className="font-semibold text-[#E61626]">
                      {COMPANY.careersEmail}
                    </a>.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="min-h-[40px] rounded-lg border border-[#E2DDD4] px-4 text-xs font-semibold text-[#0C131F]"
                  >
                    Submit Another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="car-role" className="block text-xs font-semibold text-[#0C131F] mb-1">
                      Target Role
                    </label>
                    <select
                      id="car-role"
                      value={applyingRole}
                      onChange={(e) => setApplyingRole(e.target.value)}
                      className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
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
                    <label htmlFor="car-name" className="block text-xs font-semibold text-[#0C131F] mb-1">
                      Full Name *
                    </label>
                    <input
                      id="car-name"
                      required
                      type="text"
                      value={candidate.name}
                      onChange={(e) => setCandidate((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Your full name"
                      className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="car-email" className="block text-xs font-semibold text-[#0C131F] mb-1">
                      Email *
                    </label>
                    <input
                      id="car-email"
                      required
                      type="email"
                      value={candidate.email}
                      onChange={(e) => setCandidate((p) => ({ ...p, email: e.target.value }))}
                      placeholder="you@example.com"
                      className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="car-url" className="block text-xs font-semibold text-[#0C131F] mb-1">
                      GitHub / Portfolio / LinkedIn URL
                    </label>
                    <input
                      id="car-url"
                      type="url"
                      value={candidate.portfolio}
                      onChange={(e) => setCandidate((p) => ({ ...p, portfolio: e.target.value }))}
                      placeholder="https://github.com/..."
                      className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="car-note" className="block text-xs font-semibold text-[#0C131F] mb-1">
                      Brief Engineering / Project Note
                    </label>
                    <textarea
                      id="car-note"
                      rows={3}
                      value={candidate.note}
                      onChange={(e) => setCandidate((p) => ({ ...p, note: e.target.value }))}
                      placeholder="Highlight a system or product you shipped..."
                      className="w-full rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] p-3 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="min-h-[46px] w-full rounded-lg bg-[#E61626] text-sm font-semibold text-white hover:bg-[#C4101E] cursor-pointer"
                  >
                    Submit Application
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
