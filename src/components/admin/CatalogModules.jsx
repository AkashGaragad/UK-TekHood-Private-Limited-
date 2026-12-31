import React, { useMemo, useState } from 'react';
import { Edit3, ExternalLink, Plus, Search, Trash2 } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { AdminModal, ConfirmDeleteDialog } from './AdminDialog';
import { slugify } from '../../utils/adminSecurity';

/* ============================================================================
 * 1. SERVICES MANAGEMENT MODULE
 * ==========================================================================*/
export function ServicesModule({ actor, notify }) {
  const { services, upsertService, deleteService } = useSiteData();
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [editing, setEditing] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const categories = [
    'All',
    'Website Development',
    'Mobile Application Development',
    'ERPs Development',
    'SaaS Application Development',
    'ERP Suite',
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((s) => {
      const matchesCat = catFilter === 'All' || s.category === catFilter;
      const matchesQ =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.tag.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [services, query, catFilter]);

  const openNew = () => {
    setEditing({
      id: '',
      number: String(services.length + 1).padStart(2, '0'),
      title: '',
      tag: 'Web Engineering',
      category: 'Website Development',
      pricingModel: 'Fixed Scope / Milestone',
      summary: '',
      highlightsText: '',
      active: true,
    });
  };

  const openEdit = (svc) => {
    setEditing({
      ...svc,
      highlightsText: (svc.highlights || []).join('\n'),
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!editing.title.trim() || !editing.summary.trim()) return;
    upsertService(
      {
        id: editing.id || `svc-${slugify(editing.title)}`,
        number: editing.number || '01',
        title: editing.title,
        tag: editing.tag || 'Service',
        category: editing.category,
        pricingModel: editing.pricingModel,
        summary: editing.summary,
        highlights: editing.highlightsText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        active: Boolean(editing.active),
      },
      actor
    );
    notify(`Saved service "${editing.title}".`);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0F172A]">Core Services &amp; ERP Suites</h2>
          <p className="text-sm text-slate-600">
            Manage Website Development, Mobile Application Development, ERPs Development, SaaS Application Development, and industry ERP modules.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-5 text-sm font-bold text-[#0B1324] shadow-sm hover:brightness-105 shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Service</span>
        </button>
      </div>

      <search className="rounded-2xl border border-[#E7DEC9] bg-white p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-[#667385] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            aria-label="Search services"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by service title, tag, or description…"
            className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] pl-10 pr-3 text-sm text-[#0C131F]"
          />
        </div>
        <div className="mobile-scroll-tabs sm:flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`min-h-[40px] sm:min-h-[38px] shrink-0 whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold cursor-pointer ${
                catFilter === c
                  ? 'bg-[#0C131F] text-white'
                  : 'bg-[#FAF8F4] border border-[#E2DDD4] text-[#4C5766]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </search>

      <div
        tabIndex={0}
        role="region"
        aria-label="Services registry table"
        className="admin-table-wrap rounded-2xl border border-[#E7DEC9] bg-white"
      >
        <table className="admin-table admin-table--stackable text-left text-sm">
          <thead className="bg-[#FAF8F4] border-b border-[#E7DEC9] text-xs font-bold uppercase tracking-wider text-[#4C5766]">
            <tr>
              <th scope="col" className="px-5 py-3.5">Service</th>
              <th scope="col" className="px-5 py-3.5">Category</th>
              <th scope="col" className="px-5 py-3.5">Pricing Model</th>
              <th scope="col" className="px-5 py-3.5">Status</th>
              <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2ECE0]">
            {filtered.map((svc) => (
              <tr key={svc.id} className="hover:bg-[#FFFDF9]">
                <th scope="row" className="px-5 py-4 font-normal">
                  <p className="font-display font-bold text-[#0C131F]">
                    {svc.number} · {svc.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#4C5766] line-clamp-1">{svc.summary}</p>
                </th>
                <td data-label="Category" className="px-5 py-4 text-xs font-semibold text-[#0C131F]">
                  {svc.category}
                  <span className="ml-2 rounded bg-[#FAF5EC] px-2 py-0.5 text-[11px] text-[#9A5B00]">
                    {svc.tag}
                  </span>
                </td>
                <td data-label="Pricing" className="px-5 py-4 text-xs text-[#4C5766]">
                  {svc.pricingModel || 'Custom'}
                </td>
                <td data-label="Status" className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => {
                      upsertService({ ...svc, active: svc.active === false }, actor);
                      notify(`${svc.title} ${svc.active === false ? 'activated' : 'hidden'}.`);
                    }}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                      svc.active !== false
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {svc.active !== false ? 'Active' : 'Hidden'}
                  </button>
                </td>
                <td data-label="Actions" className="px-5 py-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(svc)}
                      aria-label={`Edit ${svc.title}`}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#E2DDD4] text-[#0C131F] hover:border-[#E61626] hover:text-[#E61626] cursor-pointer"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmTarget(svc)}
                      aria-label={`Delete ${svc.title}`}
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
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Edit Service Offering' : 'Create Service Offering'}
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label htmlFor="svc-num" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Index
                </label>
                <input
                  id="svc-num"
                  type="text"
                  value={editing.number}
                  onChange={(e) => setEditing((p) => ({ ...p, number: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="svc-title" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Service Title *
                </label>
                <input
                  id="svc-title"
                  required
                  autoFocus
                  type="text"
                  value={editing.title}
                  onChange={(e) => setEditing((p) => ({ ...p, title: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="svc-cat" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Category
                </label>
                <select
                  id="svc-cat"
                  value={editing.category}
                  onChange={(e) => setEditing((p) => ({ ...p, category: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 text-sm"
                >
                  <option value="Website Development">Website Development</option>
                  <option value="Mobile Application Development">Mobile Application Development</option>
                  <option value="ERPs Development">ERPs Development</option>
                  <option value="SaaS Application Development">SaaS Application Development</option>
                  <option value="ERP Suite">ERP Suite</option>
                </select>
              </div>
              <div>
                <label htmlFor="svc-tag" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Vertical Tag
                </label>
                <input
                  id="svc-tag"
                  type="text"
                  value={editing.tag}
                  onChange={(e) => setEditing((p) => ({ ...p, tag: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="svc-price" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Pricing Model
                </label>
                <input
                  id="svc-price"
                  type="text"
                  value={editing.pricingModel || ''}
                  onChange={(e) => setEditing((p) => ({ ...p, pricingModel: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="svc-summary" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Summary *
              </label>
              <textarea
                id="svc-summary"
                required
                rows={3}
                value={editing.summary}
                onChange={(e) => setEditing((p) => ({ ...p, summary: e.target.value }))}
                className="w-full rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] p-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="svc-highlights" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Key Highlights (one per line)
              </label>
              <textarea
                id="svc-highlights"
                rows={3}
                value={editing.highlightsText}
                onChange={(e) => setEditing((p) => ({ ...p, highlightsText: e.target.value }))}
                className="w-full rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] p-3 text-sm"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                id="svc-active"
                type="checkbox"
                checked={editing.active !== false}
                onChange={(e) => setEditing((p) => ({ ...p, active: e.target.checked }))}
                className="h-4 w-4 accent-[#E61626]"
              />
              <label htmlFor="svc-active" className="text-sm font-medium text-[#0C131F]">
                Visible on public website
              </label>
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
                Save Service
              </button>
            </div>
          </form>
        )}
      </AdminModal>

      <ConfirmDeleteDialog
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        title="Delete Service Offering"
        message={`Remove "${confirmTarget?.title}" from the active service catalog?`}
        onConfirm={() => {
          deleteService(confirmTarget.id, actor);
          notify(`Deleted "${confirmTarget.title}".`);
        }}
      />
    </div>
  );
}

/* ============================================================================
 * 2. SHARED PRODUCT / PLATFORM MODULE (SaaS Products & Digital Platforms)
 * ==========================================================================*/
export function ProductCatalogModule({ mode, actor, notify }) {
  const isSaas = mode === 'saas';
  const collectionKey = isSaas ? 'saasProducts' : 'digitalPlatforms';
  const { saasProducts, digitalPlatforms, media, upsertProduct, deleteProduct } = useSiteData();
  const items = isSaas ? saasProducts : digitalPlatforms;

  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.status.toLowerCase().includes(q)
    );
  }, [items, query]);

  const openNew = () => {
    setEditing({
      isNew: true,
      slug: '',
      name: '',
      subtitle: '',
      status: isSaas ? 'In Beta' : 'Production',
      statusTone: isSaas ? 'upcoming' : 'live',
      division: isSaas ? 'SaaS Products' : 'Digital Platforms',
      region: 'Karnataka, India',
      pricingTier: isSaas ? 'Monthly Subscription' : '',
      logoPath: '',
      tagline: '',
      overview: '',
      website: '',
      websiteLabel: isSaas ? 'Request Tenant Demo' : 'Visit Platform',
      featuresText: 'Role-Based Access Control | Granular workspace permissions\nCloud Telemetry | Real-time status & reporting',
      benefitsText: 'Fast regional onboarding\nTransparent operational audit logs',
      audienceText: 'Growing Karnataka enterprises\nMulti-branch operational teams',
      active: true,
    });
  };

  const openEdit = (prod) => {
    setEditing({
      ...prod,
      isNew: false,
      website: prod.links?.website || '',
      websiteLabel: prod.links?.websiteLabel || 'Learn More',
      featuresText: (prod.features || []).map((f) => `${f.title} | ${f.detail}`).join('\n'),
      benefitsText: (prod.businessBenefits || []).join('\n'),
      audienceText: (prod.targetAudience || []).join('\n'),
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!editing.name.trim() || !editing.tagline.trim()) return;
    const statusTone =
      editing.status === 'Production'
        ? 'live'
        : editing.status === 'In Beta'
        ? 'upcoming'
        : 'concept';

    const features = editing.featuresText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [title, ...rest] = line.split('|');
        return {
          title: (title || '').trim(),
          detail: rest.join('|').trim() || 'Included enterprise capability.',
        };
      });

    upsertProduct(
      collectionKey,
      {
        slug: editing.slug || slugify(editing.name),
        name: editing.name,
        subtitle: editing.subtitle || `${editing.name} — UK TekHood`,
        status: editing.status,
        statusTone,
        division: editing.division,
        region: editing.region,
        pricingTier: editing.pricingTier,
        logoPath: editing.logoPath || null,
        tagline: editing.tagline,
        overview: editing.overview || editing.tagline,
        targetAudience: editing.audienceText.split('\n').map((s) => s.trim()).filter(Boolean),
        businessBenefits: editing.benefitsText.split('\n').map((s) => s.trim()).filter(Boolean),
        features,
        demoPresets: editing.demoPresets || [
          {
            id: 'default-preview',
            tab: 'Overview',
            location: editing.region || 'Karnataka, India',
            category: editing.division,
            sampleItems: [
              { title: `${editing.name} Core Workspace`, meta: 'Production Ready · RBAC Enabled', tag: editing.status },
            ],
          },
        ],
        links: {
          website: editing.website || null,
          websiteLabel: editing.websiteLabel || 'Learn More',
          enquiryContext: `${editing.name} Enquiry`,
        },
        active: editing.active !== false,
      },
      actor
    );
    notify(`Saved ${isSaas ? 'SaaS product' : 'digital platform'} "${editing.name}".`);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0C131F]">
            {isSaas ? 'SaaS Products' : 'Digital Platforms'}
          </h2>
          <p className="text-sm text-[#4C5766]">
            {isSaas
              ? 'Manage multi-tenant SaaS suites, release maturity, pricing tiers, and demo previews.'
              : 'Manage live regional marketplaces and digital ecosystems led by UK RentServe.'}
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#E61626] px-4 text-sm font-semibold text-white hover:bg-[#C4101E] shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>{isSaas ? 'Add SaaS Product' : 'Add Digital Platform'}</span>
        </button>
      </div>

      <search className="rounded-2xl border border-[#E7DEC9] bg-white p-4">
        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-[#667385] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            aria-label={`Search ${isSaas ? 'SaaS products' : 'digital platforms'}`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product name, status, or subtitle…"
            className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] pl-10 pr-3 text-sm text-[#0C131F]"
          />
        </div>
      </search>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((prod) => (
          <div
            key={prod.slug}
            className="rounded-2xl border border-[#E7DEC9] bg-white p-4 sm:p-6 flex flex-col justify-between gap-4 shadow-xs min-w-0"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    prod.statusTone === 'live'
                      ? 'bg-[#E61626] text-white'
                      : prod.statusTone === 'upcoming'
                      ? 'bg-[#FFD400]/20 text-[#8A5000]'
                      : 'bg-[#0C131F]/10 text-[#0C131F]'
                  }`}
                >
                  {prod.status}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    upsertProduct(collectionKey, { ...prod, active: prod.active === false }, actor);
                    notify(`${prod.name} visibility updated.`);
                  }}
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold cursor-pointer ${
                    prod.active !== false
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {prod.active !== false ? 'Published' : 'Hidden'}
                </button>
              </div>

              <div className="flex items-center gap-3">
                {prod.logoPath && (
                  <img
                    src={prod.logoPath}
                    alt={`${prod.name} logo`}
                    className="h-9 w-auto object-contain rounded border border-[#E7DEC9] p-1 bg-[#FFFDF9]"
                  />
                )}
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0C131F]">{prod.name}</h3>
                  <p className="text-xs font-medium text-[#E61626]">{prod.subtitle}</p>
                </div>
              </div>

              <p className="text-sm text-[#4C5766] line-clamp-2">{prod.tagline}</p>

              <div className="flex flex-wrap gap-2 text-[11px] text-[#667385]">
                <span className="rounded bg-[#FAF5EC] px-2 py-0.5 font-semibold text-[#0C131F]">
                  /products/{prod.slug}
                </span>
                {isSaas && prod.pricingTier && (
                  <span className="rounded bg-[#FAF5EC] px-2 py-0.5">{prod.pricingTier}</span>
                )}
                {!isSaas && prod.region && (
                  <span className="rounded bg-[#FAF5EC] px-2 py-0.5">{prod.region}</span>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[#F2ECE0] flex items-center justify-between gap-2">
              <a
                href={`/products/${prod.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4C5766] hover:text-[#0C131F]"
              >
                <span>Preview Page</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(prod)}
                  className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-[#E2DDD4] px-3 text-xs font-semibold text-[#0C131F] hover:border-[#E61626] cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmTarget(prod)}
                  className="min-h-[36px] inline-flex items-center justify-center rounded-lg border border-[#E2DDD4] px-2.5 text-[#E61626] hover:bg-[#E61626]/10 cursor-pointer"
                  aria-label={`Delete ${prod.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AdminModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.isNew ? `Add ${isSaas ? 'SaaS Product' : 'Digital Platform'}` : `Edit ${editing?.name}`}
        maxWidthClass="max-w-3xl"
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prod-name" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Name *
                </label>
                <input
                  id="prod-name"
                  required
                  autoFocus
                  type="text"
                  value={editing.name}
                  onChange={(e) => setEditing((p) => ({ ...p, name: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="prod-status" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Lifecycle Status
                </label>
                <select
                  id="prod-status"
                  value={editing.status}
                  onChange={(e) => setEditing((p) => ({ ...p, status: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                >
                  <option value="Production">Production (Live)</option>
                  <option value="In Beta">In Beta</option>
                  <option value="Architecture Concept">Architecture Concept</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prod-sub" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Subtitle
                </label>
                <input
                  id="prod-sub"
                  type="text"
                  value={editing.subtitle}
                  onChange={(e) => setEditing((p) => ({ ...p, subtitle: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="prod-meta" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  {isSaas ? 'Pricing Tier' : 'Operating Region'}
                </label>
                <input
                  id="prod-meta"
                  type="text"
                  value={isSaas ? editing.pricingTier || '' : editing.region || ''}
                  onChange={(e) =>
                    setEditing((p) =>
                      isSaas ? { ...p, pricingTier: e.target.value } : { ...p, region: e.target.value }
                    )
                  }
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prod-logo" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Logo Asset (from Media Library)
                </label>
                <select
                  id="prod-logo"
                  value={editing.logoPath || ''}
                  onChange={(e) => setEditing((p) => ({ ...p, logoPath: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                >
                  <option value="">No logo image (text title)</option>
                  {media.map((m) => (
                    <option key={m.id} value={m.url}>
                      {m.name} ({m.url.slice(0, 32)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="prod-url" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  External Portal URL (https://...)
                </label>
                <input
                  id="prod-url"
                  type="url"
                  value={editing.website || ''}
                  onChange={(e) => setEditing((p) => ({ ...p, website: e.target.value }))}
                  placeholder="https://ukrentserve.com"
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="prod-tagline" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Tagline *
              </label>
              <input
                id="prod-tagline"
                required
                type="text"
                value={editing.tagline}
                onChange={(e) => setEditing((p) => ({ ...p, tagline: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="prod-overview" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Detailed Overview
              </label>
              <textarea
                id="prod-overview"
                rows={3}
                value={editing.overview}
                onChange={(e) => setEditing((p) => ({ ...p, overview: e.target.value }))}
                className="w-full rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] p-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prod-feats" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Features (Title | Detail per line)
                </label>
                <textarea
                  id="prod-feats"
                  rows={3}
                  value={editing.featuresText}
                  onChange={(e) => setEditing((p) => ({ ...p, featuresText: e.target.value }))}
                  className="w-full rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] p-3 text-xs"
                />
              </div>
              <div>
                <label htmlFor="prod-benefits" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Business Benefits (one per line)
                </label>
                <textarea
                  id="prod-benefits"
                  rows={3}
                  value={editing.benefitsText}
                  onChange={(e) => setEditing((p) => ({ ...p, benefitsText: e.target.value }))}
                  className="w-full rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] p-3 text-xs"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                id="prod-active"
                type="checkbox"
                checked={editing.active !== false}
                onChange={(e) => setEditing((p) => ({ ...p, active: e.target.checked }))}
                className="h-4 w-4 accent-[#E61626]"
              />
              <label htmlFor="prod-active" className="text-sm font-medium text-[#0C131F]">
                Published in public product ecosystem
              </label>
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
                Save Changes
              </button>
            </div>
          </form>
        )}
      </AdminModal>

      <ConfirmDeleteDialog
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        title={`Delete ${isSaas ? 'SaaS Product' : 'Digital Platform'}`}
        message={`Delete "${confirmTarget?.name}"? Its public route /products/${confirmTarget?.slug} will be removed.`}
        onConfirm={() => {
          deleteProduct(collectionKey, confirmTarget.slug, actor);
          notify(`Deleted "${confirmTarget.name}".`);
        }}
      />
    </div>
  );
}
