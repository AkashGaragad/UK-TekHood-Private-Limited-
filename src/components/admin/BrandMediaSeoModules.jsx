import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Database,
  Edit3,
  Globe,
  HelpCircle,
  ImagePlus,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { AdminModal, ConfirmDeleteDialog } from './AdminDialog';
import { sanitizeSafeUrl, slugify, validateImageFile } from '../../utils/adminSecurity';
import { isSupabaseConfigured } from '../../lib/supabaseClient';
import { uploadMediaToBucket } from '../../lib/supabaseSync';

const SITE_IMAGE_SLOTS = [
  { key: 'heroBanner', label: 'Home Hero Background', hint: 'Top atmospheric backdrop on Home (/)' },
  { key: 'impactBanner', label: 'Home Impact & CTA Backdrop', hint: 'Metrics & bottom CTA band on Home (/)' },
  { key: 'aboutHeroBanner', label: 'About Us Hero Banner', hint: 'Top banner on About Us (/about)' },
  { key: 'careersHeroBanner', label: 'Careers Hero Banner', hint: 'Top banner on Careers (/careers)' },
  { key: 'servicesHeroBanner', label: 'Services Hero Banner', hint: 'Top banner on Services (/services)' },
  { key: 'productsHeroBanner', label: 'Products Hero Banner', hint: 'Top banner on Products (/products)' },
  { key: 'blogHeroBanner', label: 'Blog & Insights Hero Banner', hint: 'Top banner on Insights (/blog, /insights)' },
  { key: 'contactHeroBanner', label: 'Contact Hero Banner', hint: 'Top banner on Contact (/contact)' },
  { key: 'officialLogoBadge', label: 'Official Logo Card Image', hint: 'Corporate emblem card on About Us' },
  { key: 'rentServeLogo', label: 'UK RentServe Logo', hint: 'Flagship showcase & phone mockup card' },
  { key: 'blogCover1', label: 'Default Blog Cover 1', hint: 'Fallback cover for Insight card #1' },
  { key: 'blogCover2', label: 'Default Blog Cover 2', hint: 'Fallback cover for Insight card #2' },
  { key: 'blogCover3', label: 'Default Blog Cover 3', hint: 'Fallback cover for Insight card #3' },
];

/* ============================================================================
 * 1. WEBSITE MEDIA LIBRARY MODULE
 * ==========================================================================*/
export function MediaLibraryModule({ actor, notify }) {
  const { media, upsertMedia, deleteMedia, seedSupabaseNow } = useSiteData();
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [editing, setEditing] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [copiedId, setCopiedId] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [seeding, setSeeding] = useState(false);

  const handleSeedNow = async () => {
    setSeeding(true);
    const res = await seedSupabaseNow(actor);
    setSeeding(false);
    if (res.ok) notify('Seeded & synced all media and CMS tables to Supabase.');
    else notify(res.error || 'Failed to sync to Supabase.', 'error');
  };

  const categories = ['All', 'Brand Logo', 'Product Visual', 'Blog / Case Study', 'OG / SEO'];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return media.filter((m) => {
      const matchesCat = catFilter === 'All' || m.category === catFilter;
      const matchesQ =
        !q ||
        m.name.toLowerCase().includes(q) ||
        (m.alt || '').toLowerCase().includes(q) ||
        (m.usage || '').toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [media, query, catFilter]);

  const openNew = () => {
    setUploadError('');
    setEditing({
      id: '',
      name: '',
      url: '',
      alt: '',
      category: 'Product Visual',
      mimeType: 'image/png',
      sizeLabel: 'External / Static URL',
      usage: '',
    });
  };

  const handleFileChange = async (e) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const maxBytes = isSupabaseConfigured && actor?.authSource === 'supabase' ? 5 * 1024 * 1024 : 1.5 * 1024 * 1024;
    const validation = await validateImageFile(file, { maxBytes });
    if (!validation.ok) {
      setUploadError(validation.error);
      return;
    }

    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const baseName = file.name.replace(/\.[^.]+$/, '');

    // Upload directly to Supabase Storage when authenticated via Supabase
    if (isSupabaseConfigured && actor?.authSource === 'supabase') {
      const up = await uploadMediaToBucket(file);
      if (up.ok) {
        setEditing((p) => ({
          ...p,
          name: p.name || baseName,
          url: up.publicUrl,
          storagePath: up.storagePath,
          mimeType: file.type,
          sizeLabel: `${sizeKb} KB (Supabase Storage)`,
        }));
        notify('Uploaded image to Supabase Storage bucket.');
        return;
      }
      setUploadError(`Supabase Storage upload note: ${up.error}. Falling back to inline image.`);
    }

    if (file.size > 1.5 * 1024 * 1024) {
      setUploadError('File exceeds 1.5 MB browser storage limit. Use an optimized image or HTTPS URL.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      setEditing((p) => ({
        ...p,
        name: p.name || baseName,
        url: dataUrl,
        storagePath: '',
        mimeType: file.type,
        sizeLabel: `${sizeKb} KB`,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    setUploadError('');
    const safe = sanitizeSafeUrl(editing.url, { allowDataImage: true });
    if (!safe) {
      setUploadError('Please provide a valid /relative path, https:// URL, or uploaded PNG/JPEG/WebP image.');
      return;
    }
    const ok = upsertMedia({ ...editing, url: safe }, actor);
    if (!ok) {
      setUploadError('Media URL failed safety validation.');
      return;
    }
    notify(`Saved media asset "${editing.name}".`);
    setEditing(null);
  };

  const copyPath = (item) => {
    navigator.clipboard?.writeText(item.url);
    setCopiedId(item.id);
    notify(`Copied URL for "${item.name}".`);
    setTimeout(() => setCopiedId(''), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0C131F]">Website Media Library</h2>
          <p className="text-sm text-[#4C5766]">
            Upload image assets, manage alt text for accessibility, and assign visuals to Products & SEO Open Graph tags.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isSupabaseConfigured && actor?.role === 'super_admin' && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedNow}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-[#0C131F] bg-white px-4 text-sm font-semibold text-[#0C131F] hover:bg-[#FAF5EC] cursor-pointer disabled:opacity-60"
            >
              <Database className="h-4 w-4 text-[#E61626]" />
              <span>{seeding ? 'Seeding…' : 'Seed to Supabase'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={openNew}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#E61626] px-4 text-sm font-semibold text-white hover:bg-[#C4101E] shrink-0 cursor-pointer"
          >
            <ImagePlus className="h-4 w-4" />
            <span>Upload / Register Media</span>
          </button>
        </div>
      </div>

      <search className="rounded-2xl border border-[#E7DEC9] bg-white p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-[#667385] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            aria-label="Search media assets"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search media name, alt text, or placement…"
            className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] pl-10 pr-3 text-sm"
          />
        </div>
        <div className="mobile-scroll-tabs sm:flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`min-h-[40px] sm:min-h-[38px] shrink-0 whitespace-nowrap rounded-lg px-3 text-xs font-semibold cursor-pointer ${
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-[#E7DEC9] bg-white overflow-hidden flex flex-col justify-between shadow-xs"
          >
            <div>
              <button
                type="button"
                onClick={() => setPreviewItem(item)}
                className="w-full h-44 bg-[#FAF8F4] border-b border-[#E7DEC9] flex items-center justify-center p-4 overflow-hidden cursor-pointer group"
                aria-label={`Preview ${item.name}`}
              >
                <img
                  src={item.url}
                  alt={item.alt || item.name}
                  className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform"
                />
              </button>
              <div className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="rounded bg-[#FAF5EC] border border-[#E7DEC9] px-2 py-0.5 font-semibold text-[#E61626]">
                    {item.category}
                  </span>
                  <span className="text-[#667385]">{item.sizeLabel}</span>
                </div>
                <h3 className="font-display text-base font-bold text-[#0C131F] truncate">
                  {item.name}
                </h3>
                <p className="text-xs text-[#4C5766] line-clamp-1">
                  Alt: {item.alt || 'Missing alt text'}
                </p>
                {item.usage && (
                  <p className="text-[11px] text-[#667385] truncate">Used in: {item.usage}</p>
                )}
              </div>
            </div>

            <div className="px-4 py-3 border-t border-[#F2ECE0] bg-[#FFFDF9] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => copyPath(item)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0C131F] hover:text-[#E61626] cursor-pointer"
              >
                {copiedId === item.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Path</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setUploadError('');
                    setEditing(item);
                  }}
                  aria-label={`Edit ${item.name}`}
                  className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg border border-[#E2DDD4] bg-white text-[#0C131F] hover:border-[#E61626] cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmTarget(item)}
                  aria-label={`Delete ${item.name}`}
                  className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg border border-[#E2DDD4] bg-white text-[#E61626] hover:bg-[#E61626]/10 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Upload / Edit Modal */}
      <AdminModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Edit Media Asset' : 'Upload or Register Media'}
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            {uploadError && (
              <div role="alert" className="rounded-lg border border-[#E61626]/30 bg-[#E61626]/8 px-3 py-2 text-xs font-semibold text-[#E61626]">
                {uploadError}
              </div>
            )}

            <div className="rounded-xl border border-dashed border-[#D4CEC3] bg-[#FAF8F4] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#0C131F]">Upload Image File (PNG, JPG, WebP, GIF · max 1.5MB)</p>
                <p className="text-[11px] text-[#667385]">Stored securely as validated inline asset or specify URL below.</p>
              </div>
              <label className="min-h-[40px] inline-flex items-center gap-2 rounded-lg bg-[#0C131F] px-4 text-xs font-semibold text-white hover:bg-[#1E2B3E] cursor-pointer shrink-0">
                <Upload className="h-3.5 w-3.5" />
                <span>Choose File</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="med-name" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Asset Name *
                </label>
                <input
                  id="med-name"
                  required
                  type="text"
                  value={editing.name}
                  onChange={(e) => setEditing((p) => ({ ...p, name: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="med-cat" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Category
                </label>
                <select
                  id="med-cat"
                  value={editing.category}
                  onChange={(e) => setEditing((p) => ({ ...p, category: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                >
                  <option value="Brand Logo">Brand Logo</option>
                  <option value="Product Visual">Product Visual</option>
                  <option value="Blog / Case Study">Blog / Case Study</option>
                  <option value="OG / SEO">OG / SEO</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="med-url" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Asset URL or Path *
              </label>
              <input
                id="med-url"
                required
                type="text"
                value={editing.url}
                onChange={(e) => setEditing((p) => ({ ...p, url: e.target.value }))}
                placeholder="/images/asset-name.png or https://..."
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm font-mono"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="med-alt" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Accessible Alt Text *
                </label>
                <input
                  id="med-alt"
                  required
                  type="text"
                  value={editing.alt}
                  onChange={(e) => setEditing((p) => ({ ...p, alt: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="med-usage" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Placement / Usage Note
                </label>
                <input
                  id="med-usage"
                  type="text"
                  value={editing.usage || ''}
                  onChange={(e) => setEditing((p) => ({ ...p, usage: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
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
                Save Media
              </button>
            </div>
          </form>
        )}
      </AdminModal>

      {/* Preview Lightbox */}
      <AdminModal
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.name || 'Media Preview'}
        subtitle={previewItem?.alt}
        maxWidthClass="max-w-xl"
      >
        {previewItem && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#E7DEC9] bg-[#FAF8F4] p-6 flex items-center justify-center max-h-96">
              <img
                src={previewItem.url}
                alt={previewItem.alt || previewItem.name}
                className="max-h-80 w-auto object-contain"
              />
            </div>
            <p className="text-xs text-[#4C5766] font-mono break-all bg-[#FAF8F4] p-3 rounded-lg border border-[#E7DEC9]">
              {previewItem.url.slice(0, 180)}
              {previewItem.url.length > 180 ? '…' : ''}
            </p>
          </div>
        )}
      </AdminModal>

      <ConfirmDeleteDialog
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        title="Delete Media Asset"
        message={`Delete "${confirmTarget?.name}" from the media library?`}
        onConfirm={() => {
          deleteMedia(confirmTarget.id, actor);
          notify(`Deleted media "${confirmTarget.name}".`);
        }}
      />
    </div>
  );
}

/* ============================================================================
 * 2. SEO METADATA MANAGER MODULE
 * ==========================================================================*/
export function SeoMetadataModule({ actor, notify }) {
  const { seoMetadata, media, websiteContent, upsertSeo } = useSiteData();
  const [editing, setEditing] = useState(null);

  const openNew = () => {
    setEditing({
      path: '/',
      label: 'Custom Route',
      title: '',
      description: '',
      keywords: '',
      ogImage: '/images/uk-tekhood-logo.jpg',
      robots: 'index, follow',
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!editing.path.trim() || !editing.title.trim()) return;
    upsertSeo(editing, actor);
    notify(`Saved SEO metadata for route "${editing.path}".`);
    setEditing(null);
  };

  const companyName = websiteContent.company.legalName;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0C131F]">SEO Metadata Console</h2>
          <p className="text-sm text-[#4C5766]">
            Control route titles, meta descriptions, keywords, Open Graph preview images, and indexing directives live across the site.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#E61626] px-4 text-sm font-semibold text-white hover:bg-[#C4101E] shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Route SEO</span>
        </button>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-label="SEO metadata routes table"
        className="admin-table-wrap rounded-2xl border border-[#E7DEC9] bg-white"
      >
        <table className="admin-table admin-table--stackable text-left text-sm">
          <thead className="bg-[#FAF8F4] border-b border-[#E7DEC9] text-xs font-bold uppercase tracking-wider text-[#4C5766]">
            <tr>
              <th scope="col" className="px-5 py-3.5">Route</th>
              <th scope="col" className="px-5 py-3.5">SEO Title & Description</th>
              <th scope="col" className="px-5 py-3.5">Robots</th>
              <th scope="col" className="px-5 py-3.5 text-right">Edit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2ECE0]">
            {seoMetadata.map((entry) => (
              <tr key={entry.path} className="hover:bg-[#FFFDF9]">
                <th scope="row" className="px-5 py-4 font-normal whitespace-nowrap">
                  <span className="font-mono text-xs font-bold text-[#E61626]">{entry.path}</span>
                  <p className="text-xs text-[#667385]">{entry.label}</p>
                </th>
                <td data-label="Meta" className="px-5 py-4">
                  <p className="font-display font-bold text-[#0C131F] text-sm">{entry.title}</p>
                  <p className="text-xs text-[#4C5766] line-clamp-1 mt-0.5">{entry.description}</p>
                </td>
                <td data-label="Robots" className="px-5 py-4 whitespace-nowrap">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      entry.robots.includes('noindex')
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {entry.robots}
                  </span>
                </td>
                <td data-label="Edit" className="px-5 py-4 text-right">
                  <button
                    type="button"
                    onClick={() => setEditing({ ...entry })}
                    className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-[#E2DDD4] px-3 text-xs font-semibold text-[#0C131F] hover:border-[#E61626] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Configure</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Configure SEO · ${editing?.path || ''}`}
        maxWidthClass="max-w-3xl"
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="seo-path" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Route Path *
                </label>
                <input
                  id="seo-path"
                  required
                  type="text"
                  value={editing.path}
                  onChange={(e) => setEditing((p) => ({ ...p, path: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm font-mono"
                />
              </div>
              <div>
                <label htmlFor="seo-label" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Page Label
                </label>
                <input
                  id="seo-label"
                  type="text"
                  value={editing.label}
                  onChange={(e) => setEditing((p) => ({ ...p, label: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="seo-robots" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Robots Directive
                </label>
                <select
                  id="seo-robots"
                  value={editing.robots}
                  onChange={(e) => setEditing((p) => ({ ...p, robots: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                >
                  <option value="index, follow">index, follow</option>
                  <option value="noindex, follow">noindex, follow</option>
                  <option value="noindex, nofollow">noindex, nofollow</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label htmlFor="seo-title" className="text-xs font-semibold text-[#0C131F]">
                  Meta Title *
                </label>
                <span className="text-[11px] text-[#667385]">{editing.title.length} / 65 chars</span>
              </div>
              <input
                id="seo-title"
                required
                autoFocus
                type="text"
                value={editing.title}
                onChange={(e) => setEditing((p) => ({ ...p, title: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label htmlFor="seo-desc" className="text-xs font-semibold text-[#0C131F]">
                  Meta Description
                </label>
                <span className="text-[11px] text-[#667385]">{editing.description.length} / 160 chars</span>
              </div>
              <textarea
                id="seo-desc"
                rows={3}
                value={editing.description}
                onChange={(e) => setEditing((p) => ({ ...p, description: e.target.value }))}
                className="w-full rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] p-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="seo-kw" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Keywords (comma-separated)
                </label>
                <input
                  id="seo-kw"
                  type="text"
                  value={editing.keywords || ''}
                  onChange={(e) => setEditing((p) => ({ ...p, keywords: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="seo-og" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Open Graph Image
                </label>
                <select
                  id="seo-og"
                  value={editing.ogImage || '/images/uk-tekhood-logo.jpg'}
                  onChange={(e) => setEditing((p) => ({ ...p, ogImage: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                >
                  {media.map((m) => (
                    <option key={m.id} value={m.url}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Live Search Result Preview */}
            <div className="rounded-xl border border-[#E7DEC9] bg-[#FAF8F4] p-4 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#667385] flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-[#E61626]" />
                <span>Live Search Engine Snippet Preview</span>
              </p>
              <p className="text-xs text-emerald-800 font-mono">
                https://www.uktekhood.in{editing.path}
              </p>
              <p className="text-base font-semibold text-[#1a0dab]">
                {editing.title || 'Page Title'} | {companyName}
              </p>
              <p className="text-xs text-[#4C5766] line-clamp-2">
                {editing.description || 'Meta description will appear here.'}
              </p>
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
                Save SEO Config
              </button>
            </div>
          </form>
        )}
      </AdminModal>
    </div>
  );
}

/* ============================================================================
 * 3. WEBSITE CONTENT EDITOR MODULE
 * ==========================================================================*/
export function WebsiteContentModule({ actor, notify }) {
  const { websiteContent, updateWebsiteContent, media, upsertMedia, seedSupabaseNow } = useSiteData();
  const [section, setSection] = useState('faqs');

  const [companyForm, setCompanyForm] = useState(websiteContent.company);
  const [heroForm, setHeroForm] = useState(websiteContent.hero);
  const [bannerForm, setBannerForm] = useState(websiteContent.announcementBanner);
  const [visionForm, setVisionForm] = useState(websiteContent.vision);
  const [missionForm, setMissionForm] = useState(websiteContent.mission);
  const [calloutForm, setCalloutForm] = useState(websiteContent.calloutBanner);
  const [hubs, setHubs] = useState(websiteContent.karnatakaHubs);
  const [faqs, setFaqs] = useState(websiteContent.faqs || []);
  const [imagesForm, setImagesForm] = useState(websiteContent.siteImages || {});
  const [uploadingSlot, setUploadingSlot] = useState('');
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    setCompanyForm(websiteContent.company);
    setHeroForm(websiteContent.hero);
    setBannerForm(websiteContent.announcementBanner);
    setVisionForm(websiteContent.vision);
    setMissionForm(websiteContent.mission);
    setCalloutForm(websiteContent.calloutBanner);
    setHubs(websiteContent.karnatakaHubs);
    setFaqs(websiteContent.faqs || []);
    setImagesForm(websiteContent.siteImages || {});
  }, [websiteContent]);

  const tabs = [
    { id: 'faqs', label: 'FAQs' },
    { id: 'images', label: 'Site Images & Banners' },
    { id: 'company', label: 'Company & Contact' },
    { id: 'hero', label: 'Hero & Callout' },
    { id: 'banner', label: 'Announcement Bar' },
    { id: 'vision', label: 'Vision & Mission' },
    { id: 'hubs', label: 'Karnataka Hubs' },
  ];

  const handleSeedAllToSupabase = async () => {
    setSeeding(true);
    const res = await seedSupabaseNow(actor);
    setSeeding(false);
    if (res.ok) {
      notify('Seeded FAQs, Site Images, Media & all CMS content into Supabase.');
    } else {
      notify(res.error || 'Could not seed data into Supabase.', 'error');
    }
  };

  const saveFaqs = (e) => {
    e.preventDefault();
    const cleaned = faqs
      .filter((item) => item.question?.trim() && item.answer?.trim())
      .map((item, idx) => ({
        id: item.id || `faq-${slugify(item.question).slice(0, 32) || idx + 1}-${idx + 1}`,
        category: (item.category || 'Services').trim(),
        question: item.question.trim(),
        answer: item.answer.trim(),
      }));
    updateWebsiteContent('faqs', cleaned, actor);
    notify(`Saved ${cleaned.length} FAQ items to live website & Supabase.`);
  };

  const moveFaq = (idx, delta) => {
    setFaqs((prev) => {
      const nextIdx = idx + delta;
      if (nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
  };

  const handleSlotFileUpload = async (slotKey, slotLabel, file) => {
    if (!file) return;
    const maxBytes = isSupabaseConfigured && actor?.authSource === 'supabase' ? 5 * 1024 * 1024 : 1.5 * 1024 * 1024;
    const validation = await validateImageFile(file, { maxBytes });
    if (!validation.ok) {
      notify(validation.error, 'error');
      return;
    }

    setUploadingSlot(slotKey);
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    let finalUrl = '';
    let storagePath = '';
    let sizeLabel = `${sizeKb} KB`;

    if (isSupabaseConfigured && actor?.authSource === 'supabase') {
      const up = await uploadMediaToBucket(file);
      if (up.ok) {
        finalUrl = up.publicUrl;
        storagePath = up.storagePath;
        sizeLabel = `${sizeKb} KB (Supabase Storage)`;
      } else {
        notify(`Supabase Storage note: ${up.error}. Falling back to inline image.`, 'error');
      }
    }

    if (!finalUrl) {
      if (file.size > 1.5 * 1024 * 1024) {
        setUploadingSlot('');
        notify('File exceeds 1.5 MB inline storage limit.', 'error');
        return;
      }
      finalUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
        reader.readAsDataURL(file);
      });
    }

    setUploadingSlot('');
    if (!finalUrl) return;

    upsertMedia(
      {
        name: `${slotLabel} (${file.name.replace(/\.[^.]+$/, '')})`,
        url: finalUrl,
        storagePath,
        alt: slotLabel,
        category: slotKey.toLowerCase().includes('logo') ? 'Brand Logo' : 'Product Visual',
        mimeType: file.type,
        sizeLabel,
        usage: slotLabel,
      },
      actor
    );
    setImagesForm((prev) => ({ ...prev, [slotKey]: finalUrl }));
    notify(`Uploaded & assigned image for "${slotLabel}". Click Save Site Images to publish.`);
  };

  const saveSiteImages = (e) => {
    e.preventDefault();
    const cleaned = {};
    for (const slot of SITE_IMAGE_SLOTS) {
      const raw = imagesForm[slot.key];
      const safe = sanitizeSafeUrl(raw, { allowDataImage: true });
      if (safe) cleaned[slot.key] = safe;
    }
    updateWebsiteContent('siteImages', cleaned, actor);
    notify('Saved dynamic Website Images & Banners across all pages.');
  };

  const saveCompany = (e) => {
    e.preventDefault();
    updateWebsiteContent('company', companyForm, actor);
    notify('Updated global company & contact details across Navbar, Footer, and Contact pages.');
  };

  const saveHeroAndCallout = (e) => {
    e.preventDefault();
    updateWebsiteContent('hero', heroForm, actor);
    updateWebsiteContent('calloutBanner', calloutForm, actor);
    notify('Updated Home Hero and Callout Banner copy.');
  };

  const saveBanner = (e) => {
    e.preventDefault();
    updateWebsiteContent('announcementBanner', bannerForm, actor);
    notify('Updated sitewide announcement banner.');
  };

  const saveVisionMission = (e) => {
    e.preventDefault();
    updateWebsiteContent('vision', visionForm, actor);
    updateWebsiteContent('mission', missionForm, actor);
    notify('Updated Corporate Vision & Mission copy.');
  };

  const saveHubs = (e) => {
    e.preventDefault();
    updateWebsiteContent(
      'karnatakaHubs',
      hubs.filter((h) => h.city.trim()),
      actor
    );
    notify('Updated Karnataka regional hubs.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0C131F]">Website Content, FAQs &amp; Images</h2>
          <p className="text-sm text-[#4C5766]">
            Manage FAQs, swap page banners &amp; brand images, edit copy/hubs, and seed changes into Supabase.
          </p>
        </div>
        {isSupabaseConfigured && actor?.role === 'super_admin' && (
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeedAllToSupabase}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#0C131F] px-4 text-xs font-semibold text-white hover:bg-[#1E2B3E] shrink-0 cursor-pointer disabled:opacity-60"
          >
            <Database className="h-4 w-4 text-[#FFD400]" />
            <span>{seeding ? 'Seeding…' : 'Seed All Data to Supabase'}</span>
          </button>
        )}
      </div>

      <div role="tablist" aria-label="Website content sections" className="mobile-scroll-tabs sm:flex-wrap gap-2 border-b border-[#E7DEC9] pb-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={section === t.id}
            onClick={() => setSection(t.id)}
            className={`min-h-[42px] sm:min-h-[40px] shrink-0 whitespace-nowrap rounded-lg px-4 text-sm font-semibold cursor-pointer ${
              section === t.id
                ? 'bg-[#0C131F] text-white'
                : 'bg-white border border-[#E2DDD4] text-[#4C5766]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {section === 'faqs' && (
        <form onSubmit={saveFaqs} className="rounded-2xl border border-[#E7DEC9] bg-white p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <HelpCircle className="h-5 w-5 text-[#E61626] shrink-0" />
              <div>
                <h3 className="font-display text-lg font-bold text-[#0C131F]">
                  Frequently Asked Questions ({faqs.length})
                </h3>
                <p className="text-xs text-[#4C5766]">
                  Live accordion displayed across Home, Services, and Contact pages.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                setFaqs((prev) => [
                  ...prev,
                  {
                    id: `faq-${Date.now().toString().slice(-5)}`,
                    category: 'Services',
                    question: '',
                    answer: '',
                  },
                ])
              }
              className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3.5 text-xs font-semibold text-[#0C131F] hover:border-[#0C131F] cursor-pointer"
            >
              <Plus className="h-4 w-4 text-[#E61626]" />
              <span>Add New FAQ</span>
            </button>
          </div>

          <div className="space-y-4">
            {faqs.map((item, idx) => (
              <div
                key={item.id || idx}
                className="rounded-xl border border-[#E7DEC9] bg-[#FFFDF9] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#E61626]">FAQ #{idx + 1}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveFaq(idx, -1)}
                      aria-label={`Move FAQ ${idx + 1} up`}
                      className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg border border-[#D4CEC3] bg-white text-[#0C131F] disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === faqs.length - 1}
                      onClick={() => moveFaq(idx, 1)}
                      aria-label={`Move FAQ ${idx + 1} down`}
                      className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg border border-[#D4CEC3] bg-white text-[#0C131F] disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label={`Delete FAQ ${idx + 1}`}
                      className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg border border-[#E2DDD4] bg-white text-[#E61626] hover:bg-[#E61626]/10 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-4">
                    <label htmlFor={`faq-cat-${idx}`} className="block text-xs font-semibold text-[#0C131F] mb-1">
                      Category
                    </label>
                    <input
                      id={`faq-cat-${idx}`}
                      type="text"
                      value={item.category || ''}
                      onChange={(e) =>
                        setFaqs((prev) =>
                          prev.map((f, i) => (i === idx ? { ...f, category: e.target.value } : f))
                        )
                      }
                      placeholder="Services, ERPs & SaaS, Delivery & Support"
                      className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-white px-3 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-8">
                    <label htmlFor={`faq-q-${idx}`} className="block text-xs font-semibold text-[#0C131F] mb-1">
                      Question *
                    </label>
                    <input
                      id={`faq-q-${idx}`}
                      required
                      type="text"
                      value={item.question || ''}
                      onChange={(e) =>
                        setFaqs((prev) =>
                          prev.map((f, i) => (i === idx ? { ...f, question: e.target.value } : f))
                        )
                      }
                      placeholder="Enter question shown in FAQ accordion"
                      className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-white px-3 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor={`faq-a-${idx}`} className="block text-xs font-semibold text-[#0C131F] mb-1">
                    Answer *
                  </label>
                  <textarea
                    id={`faq-a-${idx}`}
                    required
                    rows={3}
                    value={item.answer || ''}
                    onChange={(e) =>
                      setFaqs((prev) =>
                        prev.map((f, i) => (i === idx ? { ...f, answer: e.target.value } : f))
                      )
                    }
                    placeholder="Detailed response"
                    className="w-full rounded-lg border border-[#D4CEC3] bg-white p-3 text-sm"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-2 border-t border-[#E7DEC9]">
            <button
              type="submit"
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#E61626] px-5 text-sm font-semibold text-white hover:bg-[#C4101E] cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Save FAQs</span>
            </button>
          </div>
        </form>
      )}

      {section === 'images' && (
        <form onSubmit={saveSiteImages} className="rounded-2xl border border-[#E7DEC9] bg-white p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="font-display text-lg font-bold text-[#0C131F]">
              Website Images, Page Banners &amp; Logos
            </h3>
            <p className="text-xs text-[#4C5766]">
              Pick an image from your Media Library, upload directly to Supabase Storage, or set a custom URL for any page banner or brand slot.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SITE_IMAGE_SLOTS.map((slot) => {
              const currentUrl = imagesForm[slot.key] || '';
              return (
                <div
                  key={slot.key}
                  className="rounded-xl border border-[#E7DEC9] bg-[#FFFDF9] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-[#0C131F]">{slot.label}</p>
                      <p className="text-[11px] text-[#667385]">{slot.hint}</p>
                    </div>
                    <label className="min-h-[36px] shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-[#0C131F] px-3 text-[11px] font-semibold text-white hover:bg-[#1E2B3E] cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{uploadingSlot === slot.key ? 'Uploading…' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        disabled={uploadingSlot === slot.key}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          handleSlotFileUpload(slot.key, slot.label, f);
                        }}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div className="h-28 rounded-lg border border-[#E7DEC9] bg-[#FAF8F4] overflow-hidden flex items-center justify-center p-2">
                    {currentUrl ? (
                      <img
                        src={currentUrl}
                        alt={slot.label}
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <span className="text-xs text-[#667385]">No image assigned</span>
                    )}
                  </div>

                  <div className="space-y-2">
                    <select
                      aria-label={`Select media asset for ${slot.label}`}
                      value={media.some((m) => m.url === currentUrl) ? currentUrl : '__custom__'}
                      onChange={(e) => {
                        if (e.target.value !== '__custom__') {
                          setImagesForm((prev) => ({ ...prev, [slot.key]: e.target.value }));
                        }
                      }}
                      className="w-full min-h-[40px] rounded-lg border border-[#D4CEC3] bg-white px-3 text-xs font-medium text-[#0C131F]"
                    >
                      {media.map((m) => (
                        <option key={m.id} value={m.url}>
                          {m.name} ({m.category})
                        </option>
                      ))}
                      {!media.some((m) => m.url === currentUrl) && (
                        <option value="__custom__">Custom URL / Uploaded Image</option>
                      )}
                    </select>

                    <input
                      type="text"
                      aria-label={`Image URL for ${slot.label}`}
                      value={currentUrl}
                      onChange={(e) =>
                        setImagesForm((prev) => ({ ...prev, [slot.key]: e.target.value }))
                      }
                      placeholder="/images/... or https://..."
                      className="w-full min-h-[38px] rounded-lg border border-[#D4CEC3] bg-white px-3 text-xs font-mono text-[#0C131F]"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-2 border-t border-[#E7DEC9]">
            <button
              type="submit"
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#E61626] px-5 text-sm font-semibold text-white hover:bg-[#C4101E] cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Save Site Images</span>
            </button>
          </div>
        </form>
      )}

      {section === 'company' && (
        <form onSubmit={saveCompany} className="rounded-2xl border border-[#E7DEC9] bg-white p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="wc-legal" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Legal Name
              </label>
              <input
                id="wc-legal"
                type="text"
                value={companyForm.legalName}
                onChange={(e) => setCompanyForm((p) => ({ ...p, legalName: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="wc-tag" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Primary Tagline
              </label>
              <input
                id="wc-tag"
                type="text"
                value={companyForm.tagline}
                onChange={(e) => setCompanyForm((p) => ({ ...p, tagline: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="wc-email" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Primary Email
              </label>
              <input
                id="wc-email"
                type="email"
                value={companyForm.email}
                onChange={(e) => setCompanyForm((p) => ({ ...p, email: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="wc-phone" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Phone Number
              </label>
              <input
                id="wc-phone"
                type="tel"
                value={companyForm.phone}
                onChange={(e) => setCompanyForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="wc-careers-email" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Careers Email
              </label>
              <input
                id="wc-careers-email"
                type="email"
                value={companyForm.careersEmail}
                onChange={(e) => setCompanyForm((p) => ({ ...p, careersEmail: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="wc-region" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Regional Footprint Label
              </label>
              <input
                id="wc-region"
                type="text"
                value={companyForm.region}
                onChange={(e) => setCompanyForm((p) => ({ ...p, region: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="wc-kn-hero" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Kannada Hero Banner
              </label>
              <input
                id="wc-kn-hero"
                type="text"
                value={companyForm.kannadaHeroBanner}
                onChange={(e) => setCompanyForm((p) => ({ ...p, kannadaHeroBanner: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm font-kannada"
              />
            </div>
            <div>
              <label htmlFor="wc-kn-sub" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Kannada Sub-Banner
              </label>
              <input
                id="wc-kn-sub"
                type="text"
                value={companyForm.kannadaSubBanner}
                onChange={(e) => setCompanyForm((p) => ({ ...p, kannadaSubBanner: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm font-kannada"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#E61626] px-5 text-sm font-semibold text-white hover:bg-[#C4101E] cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Save Company Content</span>
            </button>
          </div>
        </form>
      )}

      {section === 'hero' && (
        <form onSubmit={saveHeroAndCallout} className="rounded-2xl border border-[#E7DEC9] bg-white p-6 space-y-5">
          <h3 className="font-display text-lg font-bold text-[#0C131F]">Home Hero Section</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="hero-l1" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Headline Line 1
              </label>
              <input
                id="hero-l1"
                type="text"
                value={heroForm.headlineLine1}
                onChange={(e) => setHeroForm((p) => ({ ...p, headlineLine1: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="hero-l2" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Headline Line 2
              </label>
              <input
                id="hero-l2"
                type="text"
                value={heroForm.headlineLine2}
                onChange={(e) => setHeroForm((p) => ({ ...p, headlineLine2: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="hero-loc" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Badge Location
              </label>
              <input
                id="hero-loc"
                type="text"
                value={heroForm.badgeLocation}
                onChange={(e) => setHeroForm((p) => ({ ...p, badgeLocation: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="hero-cta1" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Primary CTA Label
              </label>
              <input
                id="hero-cta1"
                type="text"
                value={heroForm.primaryCtaLabel}
                onChange={(e) => setHeroForm((p) => ({ ...p, primaryCtaLabel: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="hero-cta2" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Secondary CTA Label
              </label>
              <input
                id="hero-cta2"
                type="text"
                value={heroForm.secondaryCtaLabel}
                onChange={(e) => setHeroForm((p) => ({ ...p, secondaryCtaLabel: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#0F172A]">CTA Callout Banner</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="call-kn" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Kannada / Tag Line
                </label>
                <input
                  id="call-kn"
                  type="text"
                  value={calloutForm.kannadaLine}
                  onChange={(e) => setCalloutForm((p) => ({ ...p, kannadaLine: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="call-cta" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Callout Button Label
                </label>
                <input
                  id="call-cta"
                  type="text"
                  value={calloutForm.ctaLabel}
                  onChange={(e) => setCalloutForm((p) => ({ ...p, ctaLabel: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
            </div>
            <div>
              <label htmlFor="call-head" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Callout Headline
              </label>
              <input
                id="call-head"
                type="text"
                value={calloutForm.headline}
                onChange={(e) => setCalloutForm((p) => ({ ...p, headline: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#E61626] px-5 text-sm font-semibold text-white hover:bg-[#C4101E] cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Save Hero & Callout</span>
            </button>
          </div>
        </form>
      )}

      {section === 'banner' && (
        <form onSubmit={saveBanner} className="rounded-2xl border border-[#E7DEC9] bg-white p-6 space-y-5">
          <div className="flex items-center gap-2">
            <input
              id="ban-enabled"
              type="checkbox"
              checked={Boolean(bannerForm.enabled)}
              onChange={(e) => setBannerForm((p) => ({ ...p, enabled: e.target.checked }))}
              className="h-4 w-4 accent-[#E61626]"
            />
            <label htmlFor="ban-enabled" className="text-sm font-semibold text-[#0C131F]">
              Display sitewide announcement bar under public navigation
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="ban-badge" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Badge Label
              </label>
              <input
                id="ban-badge"
                type="text"
                value={bannerForm.badge}
                onChange={(e) => setBannerForm((p) => ({ ...p, badge: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ban-link" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Destination Path
              </label>
              <input
                id="ban-link"
                type="text"
                value={bannerForm.linkPath}
                onChange={(e) => setBannerForm((p) => ({ ...p, linkPath: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm font-mono"
              />
            </div>
            <div>
              <label htmlFor="ban-cta" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Link Text
              </label>
              <input
                id="ban-cta"
                type="text"
                value={bannerForm.linkLabel}
                onChange={(e) => setBannerForm((p) => ({ ...p, linkLabel: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="ban-text" className="block text-xs font-semibold text-[#0C131F] mb-1">
              Announcement Message
            </label>
            <input
              id="ban-text"
              type="text"
              value={bannerForm.text}
              onChange={(e) => setBannerForm((p) => ({ ...p, text: e.target.value }))}
              className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#E61626] px-5 text-sm font-semibold text-white hover:bg-[#C4101E] cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Save Announcement Bar</span>
            </button>
          </div>
        </form>
      )}

      {section === 'vision' && (
        <form onSubmit={saveVisionMission} className="rounded-2xl border border-[#E7DEC9] bg-white p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label htmlFor="vis-title" className="block text-xs font-semibold text-[#0C131F]">
                Vision Title
              </label>
              <input
                id="vis-title"
                type="text"
                value={visionForm.title}
                onChange={(e) => setVisionForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
              <label htmlFor="vis-body" className="block text-xs font-semibold text-[#0C131F]">
                Vision Statement
              </label>
              <textarea
                id="vis-body"
                rows={4}
                value={visionForm.body}
                onChange={(e) => setVisionForm((p) => ({ ...p, body: e.target.value }))}
                className="w-full rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] p-3 text-sm"
              />
            </div>

            <div className="space-y-3">
              <label htmlFor="mis-title" className="block text-xs font-semibold text-[#0C131F]">
                Mission Title
              </label>
              <input
                id="mis-title"
                type="text"
                value={missionForm.title}
                onChange={(e) => setMissionForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
              <label htmlFor="mis-body" className="block text-xs font-semibold text-[#0C131F]">
                Mission Statement
              </label>
              <textarea
                id="mis-body"
                rows={4}
                value={missionForm.body}
                onChange={(e) => setMissionForm((p) => ({ ...p, body: e.target.value }))}
                className="w-full rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] p-3 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#E61626] px-5 text-sm font-semibold text-white hover:bg-[#C4101E] cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Save Vision & Mission</span>
            </button>
          </div>
        </form>
      )}

      {section === 'hubs' && (
        <form onSubmit={saveHubs} className="rounded-2xl border border-[#E7DEC9] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-[#0C131F]">Karnataka Presence Hubs</h3>
            <button
              type="button"
              onClick={() => setHubs((prev) => [...prev, { city: '', focus: '' }])}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-lg border border-[#D4CEC3] px-3 text-xs font-semibold text-[#0C131F] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add City Hub</span>
            </button>
          </div>

          <div className="space-y-3">
            {hubs.map((hub, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                <input
                  type="text"
                  aria-label={`Hub city ${idx + 1}`}
                  value={hub.city}
                  placeholder="City"
                  onChange={(e) =>
                    setHubs((prev) =>
                      prev.map((h, i) => (i === idx ? { ...h, city: e.target.value } : h))
                    )
                  }
                  className="sm:col-span-4 min-h-[40px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
                <input
                  type="text"
                  aria-label={`Hub focus ${idx + 1}`}
                  value={hub.focus}
                  placeholder="Regional Focus"
                  onChange={(e) =>
                    setHubs((prev) =>
                      prev.map((h, i) => (i === idx ? { ...h, focus: e.target.value } : h))
                    )
                  }
                  className="sm:col-span-7 min-h-[40px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setHubs((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label={`Remove hub ${idx + 1}`}
                  className="sm:col-span-1 min-h-[42px] sm:min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E2DDD4] text-xs font-semibold text-[#E61626] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sm:hidden">Remove Hub</span>
                </button>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#E61626] px-5 text-sm font-semibold text-white hover:bg-[#C4101E] cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Save Hubs</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
