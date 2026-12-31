import React, { useMemo, useState } from 'react';
import {
  Edit3,
  ExternalLink,
  Megaphone,
  Pin,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { AdminModal, ConfirmDeleteDialog } from './AdminDialog';
import { sanitizeSafeUrl, slugify } from '../../utils/adminSecurity';

/* ============================================================================
 * 1. CASE STUDIES MODULE
 * ==========================================================================*/
export function CaseStudiesModule({ actor, notify }) {
  const { caseStudies, upsertCaseStudy, deleteCaseStudy } = useSiteData();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return caseStudies.filter(
      (cs) =>
        !q ||
        cs.title.toLowerCase().includes(q) ||
        cs.division.toLowerCase().includes(q) ||
        cs.region.toLowerCase().includes(q)
    );
  }, [caseStudies, query]);

  const openNew = () => {
    setEditing({
      isNew: true,
      slug: '',
      division: 'Website & Mobile Apps',
      title: '',
      clientType: 'Enterprise Client',
      region: 'Karnataka, India',
      summary: '',
      challenge: '',
      solution: '',
      architectureText: 'Modular API Gateway\nPostgreSQL Relational Core\nAutomated CI/CD Pipeline',
      tagsText: 'Enterprise, Architecture',
      status: 'published',
      featured: false,
    });
  };

  const openEdit = (cs) => {
    setEditing({
      ...cs,
      isNew: false,
      architectureText: (cs.architecture || []).join('\n'),
      tagsText: (cs.tags || []).join(', '),
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!editing.title.trim() || !editing.summary.trim()) return;
    upsertCaseStudy(
      {
        slug: editing.slug || slugify(editing.title),
        division: editing.division,
        title: editing.title,
        clientType: editing.clientType,
        region: editing.region,
        summary: editing.summary,
        challenge: editing.challenge,
        solution: editing.solution,
        architecture: editing.architectureText.split('\n').map((s) => s.trim()).filter(Boolean),
        tags: editing.tagsText.split(',').map((s) => s.trim()).filter(Boolean),
        status: editing.status,
        featured: Boolean(editing.featured),
      },
      actor
    );
    notify(`Saved case study "${editing.title}".`);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0C131F]">Case Studies</h2>
          <p className="text-sm text-[#4C5766]">
            Publish architectural case studies, problem/solution breakdowns, and client outcomes.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#E61626] px-4 text-sm font-semibold text-white hover:bg-[#C4101E] shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>New Case Study</span>
        </button>
      </div>

      <search className="rounded-2xl border border-[#E7DEC9] bg-white p-4">
        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-[#667385] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            aria-label="Search case studies"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search case studies by title, division, or region…"
            className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] pl-10 pr-3 text-sm"
          />
        </div>
      </search>

      <div
        tabIndex={0}
        role="region"
        aria-label="Case studies table"
        className="admin-table-wrap rounded-2xl border border-[#E7DEC9] bg-white"
      >
        <table className="admin-table admin-table--stackable text-left text-sm">
          <thead className="bg-[#FAF8F4] border-b border-[#E7DEC9] text-xs font-bold uppercase tracking-wider text-[#4C5766]">
            <tr>
              <th scope="col" className="px-5 py-3.5">Case Study</th>
              <th scope="col" className="px-5 py-3.5">Division</th>
              <th scope="col" className="px-5 py-3.5">Region</th>
              <th scope="col" className="px-5 py-3.5">Status</th>
              <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2ECE0]">
            {filtered.map((cs) => (
              <tr key={cs.slug} className="hover:bg-[#FFFDF9]">
                <th scope="row" className="px-5 py-4 font-normal">
                  <p className="font-display font-bold text-[#0C131F]">{cs.title}</p>
                  <p className="mt-0.5 text-xs text-[#4C5766] line-clamp-1">{cs.summary}</p>
                </th>
                <td data-label="Division" className="px-5 py-4 text-xs font-semibold text-[#E61626]">
                  {cs.division}
                </td>
                <td data-label="Region" className="px-5 py-4 text-xs text-[#4C5766]">
                  {cs.region}
                </td>
                <td data-label="Status" className="px-5 py-4">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      cs.status !== 'draft'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {cs.status === 'draft' ? 'Draft' : 'Published'}
                  </span>
                </td>
                <td data-label="Actions" className="px-5 py-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(cs)}
                      aria-label={`Edit ${cs.title}`}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#E2DDD4] text-[#0C131F] hover:border-[#E61626] cursor-pointer"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmTarget(cs)}
                      aria-label={`Delete ${cs.title}`}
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
        title={editing?.isNew ? 'Publish Case Study' : 'Edit Case Study'}
        maxWidthClass="max-w-3xl"
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label htmlFor="cs-title" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Case Study Title *
              </label>
              <input
                id="cs-title"
                required
                autoFocus
                type="text"
                value={editing.title}
                onChange={(e) => setEditing((p) => ({ ...p, title: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label htmlFor="cs-div" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Division
                </label>
                <select
                  id="cs-div"
                  value={editing.division}
                  onChange={(e) => setEditing((p) => ({ ...p, division: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 text-sm"
                >
                  <option value="Website & Mobile Apps">Website &amp; Mobile Apps</option>
                  <option value="Mobile Application Development">Mobile Application Development</option>
                  <option value="ERPs Development">ERPs Development</option>
                  <option value="SaaS Application Development">SaaS Application Development</option>
                </select>
              </div>
              <div>
                <label htmlFor="cs-client" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Client Type
                </label>
                <input
                  id="cs-client"
                  type="text"
                  value={editing.clientType}
                  onChange={(e) => setEditing((p) => ({ ...p, clientType: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cs-region" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Region
                </label>
                <input
                  id="cs-region"
                  type="text"
                  value={editing.region}
                  onChange={(e) => setEditing((p) => ({ ...p, region: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cs-status" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Visibility
                </label>
                <select
                  id="cs-status"
                  value={editing.status}
                  onChange={(e) => setEditing((p) => ({ ...p, status: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="cs-summary" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Executive Summary *
              </label>
              <textarea
                id="cs-summary"
                required
                rows={2}
                value={editing.summary}
                onChange={(e) => setEditing((p) => ({ ...p, summary: e.target.value }))}
                className="w-full rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] p-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cs-challenge" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Problem Statement
                </label>
                <textarea
                  id="cs-challenge"
                  rows={3}
                  value={editing.challenge}
                  onChange={(e) => setEditing((p) => ({ ...p, challenge: e.target.value }))}
                  className="w-full rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] p-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cs-solution" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Engineering Solution
                </label>
                <textarea
                  id="cs-solution"
                  rows={3}
                  value={editing.solution}
                  onChange={(e) => setEditing((p) => ({ ...p, solution: e.target.value }))}
                  className="w-full rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] p-3 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cs-arch" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  System Architecture Points (one per line)
                </label>
                <textarea
                  id="cs-arch"
                  rows={3}
                  value={editing.architectureText}
                  onChange={(e) => setEditing((p) => ({ ...p, architectureText: e.target.value }))}
                  className="w-full rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] p-3 text-xs"
                />
              </div>
              <div>
                <label htmlFor="cs-tags" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Tags (comma-separated)
                </label>
                <input
                  id="cs-tags"
                  type="text"
                  value={editing.tagsText}
                  onChange={(e) => setEditing((p) => ({ ...p, tagsText: e.target.value }))}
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
                Save Case Study
              </button>
            </div>
          </form>
        )}
      </AdminModal>

      <ConfirmDeleteDialog
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        title="Delete Case Study"
        message={`Delete "${confirmTarget?.title}"?`}
        onConfirm={() => {
          deleteCaseStudy(confirmTarget.slug, actor);
          notify(`Deleted case study "${confirmTarget.title}".`);
        }}
      />
    </div>
  );
}

/* ============================================================================
 * 2. BLOGS & COMPANY ANNOUNCEMENTS MODULE
 * ==========================================================================*/
export function BlogsAnnouncementsModule({ actor, notify }) {
  const { insights, upsertInsight, deleteInsight, websiteContent, updateWebsiteContent } = useSiteData();
  const [kindFilter, setKindFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return insights.filter((post) => {
      const matchesKind =
        kindFilter === 'All' ||
        (kindFilter === 'Blogs' && post.kind !== 'announcement') ||
        (kindFilter === 'Announcements' && post.kind === 'announcement');
      const matchesQ =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q);
      return matchesKind && matchesQ;
    });
  }, [insights, kindFilter, query]);

  const openNew = (defaultKind = 'blog') => {
    setEditing({
      isNew: true,
      slug: '',
      kind: defaultKind,
      category: defaultKind === 'announcement' ? 'Company Announcement' : 'SaaS Architecture',
      date: 'December 2026',
      readTime: '4 min read',
      title: '',
      excerpt: '',
      author: actor?.name || 'UK TekHood Editorial Group',
      status: 'published',
      pinned: defaultKind === 'announcement',
      contentText: '',
    });
  };

  const openEdit = (post) => {
    setEditing({
      ...post,
      isNew: false,
      contentText: (post.content || []).join('\n\n'),
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!editing.title.trim() || !editing.excerpt.trim()) return;
    const slug = editing.slug || slugify(editing.title);
    upsertInsight(
      {
        slug,
        kind: editing.kind,
        category: editing.category,
        date: editing.date,
        readTime: editing.readTime,
        title: editing.title,
        excerpt: editing.excerpt,
        author: editing.author,
        status: editing.status,
        pinned: Boolean(editing.pinned),
        content: editing.contentText
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean),
      },
      actor
    );
    notify(`Saved ${editing.kind === 'announcement' ? 'announcement' : 'blog post'} "${editing.title}".`);
    setEditing(null);
  };

  const pinToTopBar = (post) => {
    updateWebsiteContent(
      'announcementBanner',
      {
        ...websiteContent.announcementBanner,
        enabled: true,
        badge: post.kind === 'announcement' ? 'Announcement' : 'Featured Brief',
        text: post.title,
        linkPath: `/insights/${post.slug}`,
        linkLabel: 'Read More',
      },
      actor
    );
    notify(`Pinned "${post.title}" to the live public site announcement bar.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0C131F]">
            Blogs & Company Announcements
          </h2>
          <p className="text-sm text-[#4C5766]">
            Author technical engineering blogs, product release notes, and company announcements.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openNew('announcement')}
            className="min-h-[44px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg border border-[#E61626] bg-white px-4 text-sm font-semibold text-[#E61626] hover:bg-[#E61626]/5 cursor-pointer"
          >
            <Megaphone className="h-4 w-4" />
            <span>New Announcement</span>
          </button>
          <button
            type="button"
            onClick={() => openNew('blog')}
            className="min-h-[44px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg bg-[#E61626] px-4 text-sm font-semibold text-white hover:bg-[#C4101E] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>New Blog Post</span>
          </button>
        </div>
      </div>

      <search className="rounded-2xl border border-[#E7DEC9] bg-white p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-[#667385] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            aria-label="Search blogs and announcements"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search posts by title, category, or excerpt…"
            className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] pl-10 pr-3 text-sm"
          />
        </div>
        <div className="mobile-scroll-tabs sm:flex-wrap gap-2">
          {['All', 'Blogs', 'Announcements'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setKindFilter(tab)}
              className={`min-h-[40px] sm:min-h-[38px] shrink-0 whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold cursor-pointer ${
                kindFilter === tab
                  ? 'bg-[#0C131F] text-white'
                  : 'bg-[#FAF8F4] border border-[#E2DDD4] text-[#4C5766]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </search>

      <div className="grid grid-cols-1 gap-4">
        {filtered.map((post) => (
          <div
            key={post.slug}
            className="rounded-2xl border border-[#E7DEC9] bg-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`rounded-full px-2.5 py-0.5 font-semibold ${
                    post.kind === 'announcement'
                      ? 'bg-[#FF6B00]/15 text-[#B53D00]'
                      : 'bg-[#0C131F]/10 text-[#0C131F]'
                  }`}
                >
                  {post.kind === 'announcement' ? 'Announcement' : 'Blog'}
                </span>
                <span className="font-semibold text-[#E61626]">{post.category}</span>
                <span className="text-[#667385]">· {post.date}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    post.status !== 'draft'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {post.status === 'draft' ? 'Draft' : 'Published'}
                </span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#0C131F]">{post.title}</h3>
              <p className="text-xs text-[#4C5766] line-clamp-2">{post.excerpt}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => pinToTopBar(post)}
                title="Promote this item to the top sitewide announcement bar"
                className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-[#E2DDD4] px-3 text-xs font-semibold text-[#0C131F] hover:border-[#FFD400] cursor-pointer"
              >
                <Pin className="h-3.5 w-3.5 text-[#FF6B00]" />
                <span>Pin to Banner</span>
              </button>
              <a
                href={`/insights/${post.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#E2DDD4] text-[#4C5766] hover:text-[#0C131F]"
                aria-label={`View ${post.title}`}
              >
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => openEdit(post)}
                className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#E2DDD4] text-[#0C131F] hover:border-[#E61626] cursor-pointer"
                aria-label={`Edit ${post.title}`}
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setConfirmTarget(post)}
                className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#E2DDD4] text-[#E61626] hover:bg-[#E61626]/10 cursor-pointer"
                aria-label={`Delete ${post.title}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <AdminModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.isNew ? 'Create Post / Announcement' : 'Edit Post / Announcement'}
        maxWidthClass="max-w-3xl"
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="post-kind" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Type
                </label>
                <select
                  id="post-kind"
                  value={editing.kind || 'blog'}
                  onChange={(e) => setEditing((p) => ({ ...p, kind: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                >
                  <option value="blog">Engineering Blog</option>
                  <option value="announcement">Company Announcement</option>
                </select>
              </div>
              <div>
                <label htmlFor="post-cat" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Category
                </label>
                <input
                  id="post-cat"
                  type="text"
                  value={editing.category}
                  onChange={(e) => setEditing((p) => ({ ...p, category: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="post-status" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Status
                </label>
                <select
                  id="post-status"
                  value={editing.status}
                  onChange={(e) => setEditing((p) => ({ ...p, status: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="post-title" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Headline *
              </label>
              <input
                id="post-title"
                required
                autoFocus
                type="text"
                value={editing.title}
                onChange={(e) => setEditing((p) => ({ ...p, title: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="post-author" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Author / Desk
                </label>
                <input
                  id="post-author"
                  type="text"
                  value={editing.author}
                  onChange={(e) => setEditing((p) => ({ ...p, author: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="post-date" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Display Date
                </label>
                <input
                  id="post-date"
                  type="text"
                  value={editing.date}
                  onChange={(e) => setEditing((p) => ({ ...p, date: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="post-read" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Read Time
                </label>
                <input
                  id="post-read"
                  type="text"
                  value={editing.readTime}
                  onChange={(e) => setEditing((p) => ({ ...p, readTime: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="post-excerpt" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Excerpt / Summary *
              </label>
              <textarea
                id="post-excerpt"
                required
                rows={2}
                value={editing.excerpt}
                onChange={(e) => setEditing((p) => ({ ...p, excerpt: e.target.value }))}
                className="w-full rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] p-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="post-body" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Article Paragraphs (separate paragraphs with a blank line)
              </label>
              <textarea
                id="post-body"
                rows={6}
                value={editing.contentText}
                onChange={(e) => setEditing((p) => ({ ...p, contentText: e.target.value }))}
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
                Save & Publish
              </button>
            </div>
          </form>
        )}
      </AdminModal>

      <ConfirmDeleteDialog
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        title="Delete Post"
        message={`Delete "${confirmTarget?.title}"?`}
        onConfirm={() => {
          deleteInsight(confirmTarget.slug, actor);
          notify(`Deleted "${confirmTarget.title}".`);
        }}
      />
    </div>
  );
}

/* ============================================================================
 * 3. CAREER OPPORTUNITIES & APPLICATIONS MODULE
 * ==========================================================================*/
export function CareersModule({ actor, notify }) {
  const {
    careers,
    jobApplications,
    upsertCareer,
    deleteCareer,
    updateJobApplicationStatus,
  } = useSiteData();
  const [subTab, setSubTab] = useState('roles');
  const [editing, setEditing] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const openNewRole = () => {
    setEditing({
      id: '',
      title: '',
      department: 'Engineering',
      division: 'Website Development',
      location: 'Hubballi / Hybrid (Karnataka)',
      type: 'Full-Time',
      experience: '2–4 Years',
      status: 'open',
      summary: '',
    });
  };

  const handleSaveRole = (e) => {
    e.preventDefault();
    if (!editing.title.trim() || !editing.summary.trim()) return;
    upsertCareer(
      {
        ...editing,
        id: editing.id || `role-${slugify(editing.title)}`,
        postedDate: editing.postedDate || new Date().toISOString().slice(0, 10),
      },
      actor
    );
    notify(`Saved role "${editing.title}".`);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0C131F]">Career Opportunities</h2>
          <p className="text-sm text-[#4C5766]">
            Manage open job requisitions and review candidate applications submitted on the Careers page.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewRole}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#E61626] px-4 text-sm font-semibold text-white hover:bg-[#C4101E] shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Post Open Role</span>
        </button>
      </div>

      <div role="tablist" aria-label="Careers management views" className="mobile-scroll-tabs sm:flex-wrap gap-2 border-b border-[#E7DEC9] pb-3">
        <button
          role="tab"
          type="button"
          aria-selected={subTab === 'roles'}
          onClick={() => setSubTab('roles')}
          className={`min-h-[42px] sm:min-h-[40px] shrink-0 whitespace-nowrap rounded-lg px-4 text-sm font-semibold cursor-pointer ${
            subTab === 'roles' ? 'bg-[#0C131F] text-white' : 'bg-white border border-[#E2DDD4] text-[#4C5766]'
          }`}
        >
          Open Positions ({careers.length})
        </button>
        <button
          role="tab"
          type="button"
          aria-selected={subTab === 'applications'}
          onClick={() => setSubTab('applications')}
          className={`min-h-[42px] sm:min-h-[40px] shrink-0 whitespace-nowrap rounded-lg px-4 text-sm font-semibold cursor-pointer ${
            subTab === 'applications'
              ? 'bg-[#0C131F] text-white'
              : 'bg-white border border-[#E2DDD4] text-[#4C5766]'
          }`}
        >
          Candidate Applications ({jobApplications.length})
        </button>
      </div>

      {subTab === 'roles' ? (
        <div
          tabIndex={0}
          role="region"
          aria-label="Open positions table"
          className="admin-table-wrap rounded-2xl border border-[#E7DEC9] bg-white"
        >
          <table className="admin-table admin-table--stackable text-left text-sm">
            <thead className="bg-[#FAF8F4] border-b border-[#E7DEC9] text-xs font-bold uppercase tracking-wider text-[#4C5766]">
              <tr>
                <th scope="col" className="px-5 py-3.5">Role Title</th>
                <th scope="col" className="px-5 py-3.5">Department</th>
                <th scope="col" className="px-5 py-3.5">Location</th>
                <th scope="col" className="px-5 py-3.5">Status</th>
                <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2ECE0]">
              {careers.map((role) => (
                <tr key={role.id} className="hover:bg-[#FFFDF9]">
                  <th scope="row" className="px-5 py-4 font-normal">
                    <p className="font-display font-bold text-[#0C131F]">{role.title}</p>
                    <p className="text-xs text-[#667385]">{role.division} · {role.type}</p>
                  </th>
                  <td data-label="Department" className="px-5 py-4 text-xs font-semibold text-[#0C131F]">
                    {role.department}
                  </td>
                  <td data-label="Location" className="px-5 py-4 text-xs text-[#4C5766]">
                    {role.location}
                  </td>
                  <td data-label="Status" className="px-5 py-4">
                    <select
                      aria-label={`Status for ${role.title}`}
                      value={role.status}
                      onChange={(e) => {
                        upsertCareer({ ...role, status: e.target.value }, actor);
                        notify(`Role "${role.title}" marked ${e.target.value}.`);
                      }}
                      className="rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-2.5 py-1 text-xs font-semibold text-[#0C131F]"
                    >
                      <option value="open">Open</option>
                      <option value="paused">Paused</option>
                      <option value="closed">Closed</option>
                    </select>
                  </td>
                  <td data-label="Actions" className="px-5 py-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditing(role)}
                        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#E2DDD4] text-[#0C131F] hover:border-[#E61626] cursor-pointer"
                        aria-label={`Edit ${role.title}`}
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmTarget(role)}
                        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#E2DDD4] text-[#E61626] hover:bg-[#E61626]/10 cursor-pointer"
                        aria-label={`Delete ${role.title}`}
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
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-label="Candidate applications table"
          className="admin-table-wrap rounded-2xl border border-[#E7DEC9] bg-white"
        >
          <table className="admin-table admin-table--stackable text-left text-sm">
            <thead className="bg-[#FAF8F4] border-b border-[#E7DEC9] text-xs font-bold uppercase tracking-wider text-[#4C5766]">
              <tr>
                <th scope="col" className="px-5 py-3.5">Candidate</th>
                <th scope="col" className="px-5 py-3.5">Target Role</th>
                <th scope="col" className="px-5 py-3.5">Note & Portfolio</th>
                <th scope="col" className="px-5 py-3.5">Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2ECE0]">
              {jobApplications.map((app) => (
                <tr key={app.id} className="hover:bg-[#FFFDF9]">
                  <th scope="row" className="px-5 py-4 font-normal">
                    <p className="font-display font-bold text-[#0C131F]">{app.name}</p>
                    <p className="text-xs text-[#E61626]">{app.email}</p>
                  </th>
                  <td data-label="Role" className="px-5 py-4 text-xs font-semibold text-[#0C131F]">
                    {app.roleTitle}
                  </td>
                  <td data-label="Note" className="px-5 py-4 text-xs text-[#4C5766] max-w-sm">
                    <p className="line-clamp-2">{app.note || 'No note attached.'}</p>
                    {sanitizeSafeUrl(app.portfolio) && (
                      <a
                        href={sanitizeSafeUrl(app.portfolio)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 font-semibold text-[#E61626] hover:underline"
                      >
                        <span>Portfolio / GitHub</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </td>
                  <td data-label="Stage" className="px-5 py-4">
                    <select
                      aria-label={`Application status for ${app.name}`}
                      value={app.status}
                      onChange={(e) => {
                        updateJobApplicationStatus(app.id, e.target.value, actor);
                        notify(`Application ${app.id} updated to ${e.target.value}.`);
                      }}
                      className="rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-2.5 py-1 text-xs font-semibold text-[#0C131F]"
                    >
                      <option value="New">New</option>
                      <option value="Shortlisted">Shortlisted</option>
                      <option value="Interviewing">Interviewing</option>
                      <option value="Offer">Offer</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AdminModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Edit Career Opportunity' : 'Post Career Opportunity'}
      >
        {editing && (
          <form onSubmit={handleSaveRole} className="space-y-4">
            <div>
              <label htmlFor="role-title" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Role Title *
              </label>
              <input
                id="role-title"
                required
                autoFocus
                type="text"
                value={editing.title}
                onChange={(e) => setEditing((p) => ({ ...p, title: e.target.value }))}
                className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="role-dept" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Department
                </label>
                <input
                  id="role-dept"
                  type="text"
                  value={editing.department}
                  onChange={(e) => setEditing((p) => ({ ...p, department: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="role-div" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Service / Track
                </label>
                <select
                  id="role-div"
                  value={editing.division}
                  onChange={(e) => setEditing((p) => ({ ...p, division: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 text-sm"
                >
                  <option value="Website Development">Website Development</option>
                  <option value="Mobile Application Development">Mobile Application Development</option>
                  <option value="ERPs Development">ERPs Development</option>
                  <option value="SaaS Application Development">SaaS Application Development</option>
                  <option value="UK RentServe">UK RentServe</option>
                  <option value="Product Design">Product Design</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="role-loc" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Location
                </label>
                <input
                  id="role-loc"
                  type="text"
                  value={editing.location}
                  onChange={(e) => setEditing((p) => ({ ...p, location: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="role-type" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Employment Type
                </label>
                <select
                  id="role-type"
                  value={editing.type}
                  onChange={(e) => setEditing((p) => ({ ...p, type: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                >
                  <option value="Full-Time">Full-Time</option>
                  <option value="Internship">Internship</option>
                  <option value="Contract">Contract</option>
                </select>
              </div>
              <div>
                <label htmlFor="role-status" className="block text-xs font-semibold text-[#0C131F] mb-1">
                  Status
                </label>
                <select
                  id="role-status"
                  value={editing.status}
                  onChange={(e) => setEditing((p) => ({ ...p, status: e.target.value }))}
                  className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm"
                >
                  <option value="open">Open</option>
                  <option value="paused">Paused</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="role-summary" className="block text-xs font-semibold text-[#0C131F] mb-1">
                Role Summary *
              </label>
              <textarea
                id="role-summary"
                required
                rows={3}
                value={editing.summary}
                onChange={(e) => setEditing((p) => ({ ...p, summary: e.target.value }))}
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
                Save Role
              </button>
            </div>
          </form>
        )}
      </AdminModal>

      <ConfirmDeleteDialog
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        title="Delete Role"
        message={`Remove "${confirmTarget?.title}" from Careers?`}
        onConfirm={() => {
          deleteCareer(confirmTarget.id, actor);
          notify(`Removed role "${confirmTarget.title}".`);
        }}
      />
    </div>
  );
}
