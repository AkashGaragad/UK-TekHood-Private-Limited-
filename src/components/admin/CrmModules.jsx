import React, { useMemo, useState } from 'react';
import {
  ArrowRightCircle,
  Download,
  Edit3,
  Eye,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { AdminModal, ConfirmDeleteDialog } from './AdminDialog';

function safeCsvCell(val) {
  const str = String(val ?? '').replace(/\r?\n/g, ' ');
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

function downloadCsv(filename, headers, rows) {
  const lines = [
    headers.map(safeCsvCell).join(','),
    ...rows.map((r) => r.map(safeCsvCell).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function formatInr(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

/* ============================================================================
 * 1. BUSINESS ENQUIRIES MODULE
 * ==========================================================================*/
export function EnquiriesModule({ actor, notify }) {
  const {
    enquiries,
    updateEnquiry,
    deleteEnquiry,
    convertEnquiryToLead,
  } = useSiteData();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [inspecting, setInspecting] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const statuses = ['All', 'New', 'In Review', 'Responded', 'Converted', 'Archived'];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enquiries.filter((e) => {
      const matchesStatus = statusFilter === 'All' || e.status === statusFilter;
      const matchesQ =
        !q ||
        e.id.toLowerCase().includes(q) ||
        e.fullName.toLowerCase().includes(q) ||
        (e.organization || '').toLowerCase().includes(q) ||
        e.workEmail.toLowerCase().includes(q) ||
        e.projectScope.toLowerCase().includes(q);
      return matchesStatus && matchesQ;
    });
  }, [enquiries, query, statusFilter]);

  const handleSaveInspector = (e) => {
    e.preventDefault();
    updateEnquiry(
      inspecting.id,
      {
        status: inspecting.status,
        priority: inspecting.priority,
        notes: inspecting.notes,
      },
      actor
    );
    notify(`Updated enquiry ${inspecting.id}.`);
    setInspecting(null);
  };

  const handleExportCsv = () => {
    downloadCsv(
      `uk-tekhood-enquiries-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Ref ID', 'Name', 'Email', 'Organization', 'Division', 'Priority', 'Status', 'Scope', 'Created At'],
      filtered.map((e) => [
        e.id,
        e.fullName,
        e.workEmail,
        e.organization,
        e.division,
        e.priority,
        e.status,
        e.projectScope,
        e.createdAt,
      ])
    );
    notify('Exported filtered business enquiries to CSV.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0C131F]">Business Enquiries</h2>
          <p className="text-sm text-[#4C5766]">
            Live intake queue synced directly with all public website enquiry forms. Convert qualified briefs into CRM Customer Leads in one click.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4CEC3] bg-white px-4 text-sm font-semibold text-[#0C131F] hover:border-[#0C131F] shrink-0 cursor-pointer"
        >
          <Download className="h-4 w-4" />
          <span>Export CSV</span>
        </button>
      </div>

      <search className="rounded-2xl border border-[#E7DEC9] bg-white p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-[#667385] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            aria-label="Search business enquiries"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by ref ID, contact, company, or scope…"
            className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] pl-10 pr-3 text-sm"
          />
        </div>
        <div className="mobile-scroll-tabs sm:flex-wrap gap-2">
          {statuses.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`min-h-[40px] sm:min-h-[38px] shrink-0 whitespace-nowrap rounded-lg px-3 text-xs font-semibold cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#0C131F] text-white'
                  : 'bg-[#FAF8F4] border border-[#E2DDD4] text-[#4C5766]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </search>

      <div
        tabIndex={0}
        role="region"
        aria-label="Business enquiries table"
        className="admin-table-wrap rounded-2xl border border-[#E7DEC9] bg-white"
      >
        <table className="admin-table admin-table--stackable text-left text-sm">
          <thead className="bg-[#FAF8F4] border-b border-[#E7DEC9] text-xs font-bold uppercase tracking-wider text-[#4C5766]">
            <tr>
              <th scope="col" className="px-5 py-3.5">Enquiry & Contact</th>
              <th scope="col" className="px-5 py-3.5">Division</th>
              <th scope="col" className="px-5 py-3.5">Priority</th>
              <th scope="col" className="px-5 py-3.5">Status</th>
              <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2ECE0]">
            {filtered.map((enq) => (
              <tr key={enq.id} className="hover:bg-[#FFFDF9]">
                <th scope="row" className="px-5 py-4 font-normal">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#E61626]">{enq.id}</span>
                    <span className="font-display font-bold text-[#0C131F]">
                      {enq.fullName}
                    </span>
                    {enq.organization && (
                      <span className="text-xs text-[#667385]">· {enq.organization}</span>
                    )}
                  </div>
                  <p className="text-xs text-[#4C5766] mt-0.5">{enq.workEmail}</p>
                  <p className="text-xs text-[#4C5766] line-clamp-1 mt-1">{enq.projectScope}</p>
                </th>
                <td data-label="Division" className="px-5 py-4 text-xs font-semibold text-[#0C131F]">
                  {enq.division}
                </td>
                <td data-label="Priority" className="px-5 py-4">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      enq.priority === 'High'
                        ? 'bg-[#E61626]/10 text-[#E61626]'
                        : 'bg-[#FAF5EC] text-[#4C5766]'
                    }`}
                  >
                    {enq.priority || 'Normal'}
                  </span>
                </td>
                <td data-label="Status" className="px-5 py-4">
                  <select
                    aria-label={`Status for enquiry ${enq.id}`}
                    value={enq.status}
                    onChange={(e) => {
                      updateEnquiry(enq.id, { status: e.target.value }, actor);
                      notify(`Enquiry ${enq.id} set to ${e.target.value}.`);
                    }}
                    className="rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-2.5 py-1 text-xs font-semibold text-[#0C131F]"
                  >
                    <option value="New">New</option>
                    <option value="In Review">In Review</option>
                    <option value="Responded">Responded</option>
                    <option value="Converted">Converted</option>
                    <option value="Archived">Archived</option>
                  </select>
                </td>
                <td data-label="Actions" className="px-5 py-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    {enq.status !== 'Converted' && (
                      <button
                        type="button"
                        onClick={() => {
                          const leadId = convertEnquiryToLead(enq, actor);
                          notify(`Converted ${enq.id} into Customer Lead ${leadId}.`);
                        }}
                        title="Promote to Customer Lead"
                        className="min-h-[36px] inline-flex items-center gap-1 rounded-lg bg-[#0C131F] px-2.5 text-xs font-semibold text-white hover:bg-[#1E2B3E] cursor-pointer"
                      >
                        <ArrowRightCircle className="h-3.5 w-3.5 text-[#FFD400]" />
                        <span>Promote</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setInspecting({ ...enq })}
                      aria-label={`Inspect ${enq.id}`}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#E2DDD4] text-[#0C131F] hover:border-[#E61626] cursor-pointer"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmTarget(enq)}
                      aria-label={`Delete ${enq.id}`}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#E2DDD4] text-[#E61626] hover:bg-[#E61626]/10 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminModal
        open={Boolean(inspecting)}
        onClose={() => setInspecting(null)}
        title={`Enquiry ${inspecting?.id || ''}`}
        subtitle={inspecting ? `Received ${new Date(inspecting.createdAt).toLocaleString()}` : ''}
      >
        {inspecting && (
          <form onSubmit={handleSaveInspector} className="space-y-4">
            <div className="rounded-xl border border-[#E7DEC9] bg-[#FAF8F4] p-4 space-y-2 text-sm">
              <p>
                <strong>Contact:</strong> {inspecting.fullName} ({inspecting.workEmail})
              </p>
              <p>
                <strong>Organization:</strong> {inspecting.organization || '—'} ·{' '}
                <strong>Division:</strong> {inspecting.division}
              </p>
              <p className="pt-1 border-t border-[#E7DEC9] text-[#0C131F]">
                <strong>Scope Brief:</strong> {inspecting.projectScope}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="enq-status" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Status
                </label>
                <select
                  id="enq-status"
                  value={inspecting.status}
                  onChange={(e) => setInspecting((p) => ({ ...p, status: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                >
                  <option value="New">New</option>
                  <option value="In Review">In Review</option>
                  <option value="Responded">Responded</option>
                  <option value="Converted">Converted</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>
              <div>
                <label htmlFor="enq-prio" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Priority
                </label>
                <select
                  id="enq-prio"
                  value={inspecting.priority || 'Normal'}
                  onChange={(e) => setInspecting((p) => ({ ...p, priority: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                >
                  <option value="High">High</option>
                  <option value="Normal">Normal</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="enq-notes" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Internal Review Notes
              </label>
              <textarea
                id="enq-notes"
                rows={3}
                value={inspecting.notes || ''}
                onChange={(e) => setInspecting((p) => ({ ...p, notes: e.target.value }))}
                placeholder="Log follow-up actions, technical assessment, or demo schedule…"
                className="w-full rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] p-3 text-sm"
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3 pt-2 border-t border-[#E7DEC9]">
              <button
                type="button"
                onClick={() => setInspecting(null)}
                className="min-h-[44px] sm:min-h-[42px] w-full sm:w-auto rounded-lg border border-[#D4CEC3] px-4 text-sm font-semibold text-[#0C131F] cursor-pointer"
              >
                Close
              </button>
              <button
                type="submit"
                className="min-h-[44px] sm:min-h-[42px] w-full sm:w-auto rounded-lg bg-[#E61626] px-5 text-sm font-semibold text-white hover:bg-[#C4101E] cursor-pointer"
              >
                Save Review
              </button>
            </div>
          </form>
        )}
      </AdminModal>

      <ConfirmDeleteDialog
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        title="Delete Enquiry"
        message={`Permanently delete enquiry ${confirmTarget?.id} from ${confirmTarget?.fullName}?`}
        onConfirm={() => {
          deleteEnquiry(confirmTarget.id, actor);
          notify(`Deleted enquiry ${confirmTarget.id}.`);
        }}
      />
    </div>
  );
}

/* ============================================================================
 * 2. CUSTOMER LEADS CRM MODULE
 * ==========================================================================*/
const LEAD_STAGES = ['New', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'];

export function CustomerLeadsModule({ actor, notify }) {
  const { leads, upsertLead, deleteLead } = useSiteData();
  const [query, setQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [editing, setEditing] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((l) => {
      const matchesStage = stageFilter === 'All' || l.stage === stageFilter;
      const matchesQ =
        !q ||
        l.company.toLowerCase().includes(q) ||
        l.contactName.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.division.toLowerCase().includes(q);
      return matchesStage && matchesQ;
    });
  }, [leads, query, stageFilter]);

  const activePipeline = leads
    .filter((l) => l.stage !== 'Lost' && l.stage !== 'Won')
    .reduce((sum, l) => sum + (Number(l.estimatedValueInr) || 0), 0);
  const wonRevenue = leads
    .filter((l) => l.stage === 'Won')
    .reduce((sum, l) => sum + (Number(l.estimatedValueInr) || 0), 0);

  const openNew = () => {
    setEditing({
      id: '',
      company: '',
      contactName: '',
      email: '',
      phone: '',
      division: 'Website Development',
      stage: 'Qualified',
      estimatedValueInr: 300000,
      owner: actor?.name || 'Aarav Deshpande',
      followUpDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
      sourceEnquiryId: '',
      notes: '',
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!editing.company.trim() || !editing.contactName.trim()) return;
    upsertLead(editing, actor);
    notify(`Saved CRM lead "${editing.company}".`);
    setEditing(null);
  };

  const handleExportCsv = () => {
    downloadCsv(
      `uk-tekhood-leads-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Lead ID', 'Company', 'Contact', 'Email', 'Phone', 'Division', 'Stage', 'Value INR', 'Owner', 'Follow-Up'],
      filtered.map((l) => [
        l.id,
        l.company,
        l.contactName,
        l.email,
        l.phone,
        l.division,
        l.stage,
        l.estimatedValueInr,
        l.owner,
        l.followUpDate,
      ])
    );
    notify('Exported CRM customer leads to CSV.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0C131F]">Customer Leads CRM</h2>
          <p className="text-sm text-[#4C5766]">
            Track qualified opportunities, commercial proposals, deal values, and follow-up schedules.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[44px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4CEC3] bg-white px-4 text-sm font-semibold text-[#0C131F] cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={openNew}
            className="min-h-[44px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg bg-[#E61626] px-4 text-sm font-semibold text-white hover:bg-[#C4101E] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Lead</span>
          </button>
        </div>
      </div>

      {/* Pipeline Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#E7DEC9] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#667385]">Total Leads</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-[#0C131F]">{leads.length}</p>
        </div>
        <div className="rounded-2xl border border-[#E7DEC9] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#667385]">Active Pipeline</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-[#FF6B00]">
            {formatInr(activePipeline)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E7DEC9] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#667385]">Closed Won</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-emerald-700">
            {formatInr(wonRevenue)}
          </p>
        </div>
      </div>

      <search className="rounded-2xl border border-[#E7DEC9] bg-white p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-[#667385] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            aria-label="Search customer leads"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search company, contact, or division…"
            className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] pl-10 pr-3 text-sm"
          />
        </div>
        <div className="mobile-scroll-tabs sm:flex-wrap gap-2">
          {['All', ...LEAD_STAGES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStageFilter(st)}
              className={`min-h-[40px] sm:min-h-[38px] shrink-0 whitespace-nowrap rounded-lg px-3 text-xs font-semibold cursor-pointer ${
                stageFilter === st
                  ? 'bg-[#0C131F] text-white'
                  : 'bg-[#FAF8F4] border border-[#E2DDD4] text-[#4C5766]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </search>

      <div
        tabIndex={0}
        role="region"
        aria-label="Customer leads table"
        className="admin-table-wrap rounded-2xl border border-[#E7DEC9] bg-white"
      >
        <table className="admin-table admin-table--stackable text-left text-sm">
          <thead className="bg-[#FAF8F4] border-b border-[#E7DEC9] text-xs font-bold uppercase tracking-wider text-[#4C5766]">
            <tr>
              <th scope="col" className="px-5 py-3.5">Account & Contact</th>
              <th scope="col" className="px-5 py-3.5">Division</th>
              <th scope="col" className="px-5 py-3.5">Est. Value</th>
              <th scope="col" className="px-5 py-3.5">Stage</th>
              <th scope="col" className="px-5 py-3.5">Follow-Up</th>
              <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2ECE0]">
            {filtered.map((lead) => (
              <tr key={lead.id} className="hover:bg-[#FFFDF9]">
                <th scope="row" className="px-5 py-4 font-normal">
                  <p className="font-display font-bold text-[#0C131F]">{lead.company}</p>
                  <p className="text-xs text-[#4C5766]">
                    {lead.contactName} · {lead.email}
                  </p>
                </th>
                <td data-label="Division" className="px-5 py-4 text-xs font-semibold text-[#0C131F]">
                  {lead.division}
                </td>
                <td data-label="Value" className="px-5 py-4 text-xs font-bold text-[#0C131F]">
                  {formatInr(lead.estimatedValueInr)}
                </td>
                <td data-label="Stage" className="px-5 py-4">
                  <select
                    aria-label={`Pipeline stage for ${lead.company}`}
                    value={lead.stage}
                    onChange={(e) => {
                      upsertLead({ ...lead, stage: e.target.value }, actor);
                      notify(`Lead "${lead.company}" moved to ${e.target.value}.`);
                    }}
                    className="rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-2.5 py-1 text-xs font-semibold text-[#0C131F]"
                  >
                    {LEAD_STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </td>
                <td data-label="Follow-Up" className="px-5 py-4 text-xs text-[#4C5766]">
                  {lead.followUpDate || '—'}
                </td>
                <td data-label="Actions" className="px-5 py-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(lead)}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#E2DDD4] text-[#0C131F] hover:border-[#E61626] cursor-pointer"
                      aria-label={`Edit ${lead.company}`}
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmTarget(lead)}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#E2DDD4] text-[#E61626] hover:bg-[#E61626]/10 cursor-pointer"
                      aria-label={`Delete ${lead.company}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? `Edit Lead · ${editing.company}` : 'Add Customer Lead'}
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="lead-co" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Company / Organization *
                </label>
                <input
                  id="lead-co"
                  required
                  autoFocus
                  type="text"
                  value={editing.company}
                  onChange={(e) => setEditing((p) => ({ ...p, company: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="lead-name" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Contact Name *
                </label>
                <input
                  id="lead-name"
                  required
                  type="text"
                  value={editing.contactName}
                  onChange={(e) => setEditing((p) => ({ ...p, contactName: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="lead-email" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Email
                </label>
                <input
                  id="lead-email"
                  type="email"
                  value={editing.email}
                  onChange={(e) => setEditing((p) => ({ ...p, email: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="lead-phone" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Phone
                </label>
                <input
                  id="lead-phone"
                  type="tel"
                  value={editing.phone || ''}
                  onChange={(e) => setEditing((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="lead-div" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Division
                </label>
                <select
                  id="lead-div"
                  value={editing.division}
                  onChange={(e) => setEditing((p) => ({ ...p, division: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 text-sm"
                >
                  <option value="Website Development">Website Development</option>
                  <option value="Mobile Application Development">Mobile Application Development</option>
                  <option value="ERPs Development">ERPs Development</option>
                  <option value="SaaS Application Development">SaaS Application Development</option>
                  <option value="UK RentServe">UK RentServe</option>
                </select>
              </div>
              <div>
                <label htmlFor="lead-stage" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Stage
                </label>
                <select
                  id="lead-stage"
                  value={editing.stage}
                  onChange={(e) => setEditing((p) => ({ ...p, stage: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                >
                  {LEAD_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="lead-val" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Est. Value (INR)
                </label>
                <input
                  id="lead-val"
                  type="number"
                  min={0}
                  step={5000}
                  value={editing.estimatedValueInr}
                  onChange={(e) => setEditing((p) => ({ ...p, estimatedValueInr: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="lead-owner" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Account Owner
                </label>
                <input
                  id="lead-owner"
                  type="text"
                  value={editing.owner || ''}
                  onChange={(e) => setEditing((p) => ({ ...p, owner: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="lead-date" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Next Follow-Up Date
                </label>
                <input
                  id="lead-date"
                  type="date"
                  value={editing.followUpDate || ''}
                  onChange={(e) => setEditing((p) => ({ ...p, followUpDate: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="lead-notes" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Commercial Notes
              </label>
              <textarea
                id="lead-notes"
                rows={3}
                value={editing.notes || ''}
                onChange={(e) => setEditing((p) => ({ ...p, notes: e.target.value }))}
                className="w-full rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] p-3 text-sm"
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3 pt-2 border-t border-[#E7DEC9]">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="min-h-[44px] sm:min-h-[42px] w-full sm:w-auto rounded-lg border border-[#D4CEC3] px-4 text-sm font-semibold text-[#0C131F] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[44px] sm:min-h-[42px] w-full sm:w-auto rounded-lg bg-[#E61626] px-5 text-sm font-semibold text-white hover:bg-[#C4101E] cursor-pointer"
              >
                Save Lead
              </button>
            </div>
          </form>
        )}
      </AdminModal>

      <ConfirmDeleteDialog
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        title="Delete Customer Lead"
        message={`Remove "${confirmTarget?.company}" from the CRM pipeline?`}
        onConfirm={() => {
          deleteLead(confirmTarget.id, actor);
          notify(`Deleted lead "${confirmTarget.company}".`);
        }}
      />
    </div>
  );
}
