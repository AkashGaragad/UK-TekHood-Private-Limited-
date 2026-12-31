import {
  SUPABASE_ANON_KEY,
  SUPABASE_URL,
  getSupabase,
  isSupabaseConfigured,
} from './supabaseClient';
import { getClientCsrfToken, sanitizeSafeUrl } from '../utils/adminSecurity';

export function isSchemaMissingError(err) {
  if (!err) return false;
  const code = String(err.code || '');
  const msg = String(err.message || '').toLowerCase();
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes('could not find the table') ||
    msg.includes('does not exist')
  );
}

/* ============================================================================
 * Lightweight Zero-SDK REST Helpers for Public Pages (0 KB SDK overhead)
 * ==========================================================================*/
async function restGet(table, query = 'select=*') {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
  });
  if (!res.ok) {
    let body = {};
    try {
      body = await res.json();
    } catch {
      // ignore
    }
    return { data: null, error: { code: body.code || String(res.status), message: body.message || res.statusText } };
  }
  return { data: await res.json(), error: null };
}

export async function restInsertPublic(table, row) {
  if (!isSupabaseConfigured) return { error: null };
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(row),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return { error: { code: body.code, message: body.message || res.statusText } };
    }
    return { error: null };
  } catch (err) {
    return { error: { message: err?.message || 'Network error' } };
  }
}

/* ============================================================================
 * Row Mappers (camelCase UI <-> snake_case Postgres)
 * ==========================================================================*/
export const mappers = {
  serviceToRow: (s, idx = 0) => ({
    id: s.id,
    number: s.number || '01',
    title: s.title,
    tag: s.tag || 'Enterprise',
    category: s.category || 'ERP Suite',
    pricing_model: s.pricingModel || 'Custom',
    summary: s.summary,
    highlights: s.highlights || [],
    active: s.active !== false,
    sort_order: idx,
    updated_at: new Date().toISOString(),
  }),
  rowToService: (r) => ({
    id: r.id,
    number: r.number,
    title: r.title,
    tag: r.tag,
    category: r.category,
    pricingModel: r.pricing_model,
    summary: r.summary,
    highlights: Array.isArray(r.highlights) ? r.highlights : [],
    active: r.active !== false,
  }),

  productToRow: (p, catalogType) => ({
    slug: p.slug,
    catalog_type: catalogType,
    name: p.name,
    subtitle: p.subtitle || '',
    status: p.status || 'Production',
    status_tone: p.statusTone || 'live',
    division: p.division || (catalogType === 'saas' ? 'SaaS Products' : 'Digital Platforms'),
    region: p.region || 'Karnataka, India',
    pricing_tier: p.pricingTier || '',
    logo_path: p.logoPath || null,
    tagline: p.tagline || '',
    overview: p.overview || '',
    target_audience: p.targetAudience || [],
    business_benefits: p.businessBenefits || [],
    features: p.features || [],
    demo_presets: p.demoPresets || [],
    links: p.links || {},
    active: p.active !== false,
    updated_at: new Date().toISOString(),
  }),
  rowToProduct: (r) => ({
    slug: r.slug,
    catalogType: r.catalog_type,
    name: r.name,
    subtitle: r.subtitle,
    status: r.status,
    statusTone: r.status_tone,
    division: r.division,
    region: r.region,
    pricingTier: r.pricing_tier,
    logoPath: sanitizeSafeUrl(r.logo_path, { allowDataImage: true }) || null,
    tagline: r.tagline,
    overview: r.overview,
    targetAudience: Array.isArray(r.target_audience) ? r.target_audience : [],
    businessBenefits: Array.isArray(r.business_benefits) ? r.business_benefits : [],
    features: Array.isArray(r.features) ? r.features : [],
    demoPresets: Array.isArray(r.demo_presets) ? r.demo_presets : [],
    links: {
      ...(r.links || {}),
      website: sanitizeSafeUrl(r.links?.website) || null,
    },
    active: r.active !== false,
  }),

  caseStudyToRow: (c) => ({
    slug: c.slug,
    division: c.division,
    title: c.title,
    client_type: c.clientType || '',
    region: c.region || '',
    summary: c.summary,
    challenge: c.challenge || '',
    solution: c.solution || '',
    architecture: c.architecture || [],
    tags: c.tags || [],
    status: c.status || 'published',
    featured: Boolean(c.featured),
    updated_at: new Date().toISOString(),
  }),
  rowToCaseStudy: (r) => ({
    id: r.slug,
    slug: r.slug,
    division: r.division,
    title: r.title,
    clientType: r.client_type,
    region: r.region,
    summary: r.summary,
    challenge: r.challenge,
    solution: r.solution,
    architecture: Array.isArray(r.architecture) ? r.architecture : [],
    tags: Array.isArray(r.tags) ? r.tags : [],
    status: r.status,
    featured: Boolean(r.featured),
  }),

  insightToRow: (i) => ({
    slug: i.slug,
    kind: i.kind || 'blog',
    category: i.category || 'Engineering',
    date: i.date || '',
    read_time: i.readTime || '4 min read',
    title: i.title,
    excerpt: i.excerpt,
    author: i.author || 'UK TekHood Editorial Group',
    status: i.status || 'published',
    pinned: Boolean(i.pinned),
    content: i.content || [],
    updated_at: new Date().toISOString(),
  }),
  rowToInsight: (r) => ({
    id: r.slug,
    slug: r.slug,
    kind: r.kind,
    category: r.category,
    date: r.date,
    readTime: r.read_time,
    title: r.title,
    excerpt: r.excerpt,
    author: r.author,
    status: r.status,
    pinned: Boolean(r.pinned),
    content: Array.isArray(r.content) ? r.content : [],
  }),

  careerToRow: (c) => ({
    id: c.id,
    title: c.title,
    department: c.department || 'Engineering',
    division: c.division || 'Digital Platforms',
    location: c.location || 'Karnataka',
    type: c.type || 'Full-Time',
    experience: c.experience || '2–4 Years',
    status: c.status || 'open',
    summary: c.summary || '',
    posted_date: c.postedDate || '',
    updated_at: new Date().toISOString(),
  }),
  rowToCareer: (r) => ({
    id: r.id,
    title: r.title,
    department: r.department,
    division: r.division,
    location: r.location,
    type: r.type,
    experience: r.experience,
    status: r.status,
    summary: r.summary,
    postedDate: r.posted_date,
  }),

  appToRow: (a) => ({
    id: a.id,
    role_title: a.roleTitle,
    name: a.name,
    email: a.email,
    portfolio: a.portfolio || '',
    note: a.note || '',
    status: a.status || 'New',
    submitted_at: a.submittedAt || new Date().toISOString(),
  }),
  rowToApp: (r) => ({
    id: r.id,
    roleTitle: r.role_title,
    name: r.name,
    email: r.email,
    portfolio: sanitizeSafeUrl(r.portfolio) || '',
    note: r.note,
    status: r.status,
    submittedAt: r.submitted_at,
  }),

  enquiryToRow: (e) => ({
    id: e.id,
    full_name: e.fullName,
    work_email: e.workEmail,
    organization: e.organization || '',
    division: e.division || 'IT Services',
    project_scope: e.projectScope,
    status: e.status || 'New',
    priority: e.priority || 'Normal',
    notes: e.notes || '',
    created_at: e.createdAt || new Date().toISOString(),
  }),
  rowToEnquiry: (r) => ({
    id: r.id,
    fullName: r.full_name,
    workEmail: r.work_email,
    organization: r.organization,
    division: r.division,
    projectScope: r.project_scope,
    status: r.status,
    priority: r.priority,
    notes: r.notes,
    createdAt: r.created_at,
  }),

  leadToRow: (l) => ({
    id: l.id,
    company: l.company,
    contact_name: l.contactName,
    email: l.email || '',
    phone: l.phone || '',
    division: l.division || 'IT Services',
    stage: l.stage || 'Qualified',
    estimated_value_inr: Number(l.estimatedValueInr) || 0,
    owner: l.owner || '',
    follow_up_date: l.followUpDate || '',
    source_enquiry_id: l.sourceEnquiryId || '',
    notes: l.notes || '',
    updated_at: l.updatedAt || new Date().toISOString(),
  }),
  rowToLead: (r) => ({
    id: r.id,
    company: r.company,
    contactName: r.contact_name,
    email: r.email,
    phone: r.phone,
    division: r.division,
    stage: r.stage,
    estimatedValueInr: Number(r.estimated_value_inr) || 0,
    owner: r.owner,
    followUpDate: r.follow_up_date,
    sourceEnquiryId: r.source_enquiry_id,
    notes: r.notes,
    updatedAt: r.updated_at,
  }),

  mediaToRow: (m) => ({
    id: m.id,
    name: m.name,
    url: m.url,
    storage_path: m.storagePath || '',
    alt: m.alt || '',
    category: m.category || 'Product Visual',
    mime_type: m.mimeType || 'image/png',
    size_label: m.sizeLabel || '',
    usage: m.usage || '',
    created_at: m.createdAt || new Date().toISOString(),
  }),
  rowToMedia: (r) => ({
    id: r.id,
    name: r.name,
    url: sanitizeSafeUrl(r.url, { allowDataImage: true }) || '/images/uk-tekhood-logo.jpg',
    storagePath: r.storage_path || '',
    alt: r.alt,
    category: r.category,
    mimeType: r.mime_type,
    sizeLabel: r.size_label,
    usage: r.usage,
    createdAt: r.created_at,
  }),

  seoToRow: (s) => ({
    path: s.path,
    label: s.label || '',
    title: s.title,
    description: s.description || '',
    keywords: s.keywords || '',
    og_image: sanitizeSafeUrl(s.ogImage, { allowDataImage: true }) || '/images/uk-tekhood-logo.jpg',
    robots: s.robots || 'index, follow',
    updated_at: new Date().toISOString(),
  }),
  rowToSeo: (r) => ({
    path: r.path,
    label: r.label,
    title: r.title,
    description: r.description,
    keywords: r.keywords,
    ogImage: sanitizeSafeUrl(r.og_image, { allowDataImage: true }) || '/images/uk-tekhood-logo.jpg',
    robots: r.robots,
    updatedAt: String(r.updated_at || '').slice(0, 10),
  }),

  auditToRow: (a) => ({
    id: a.id,
    timestamp: a.timestamp || new Date().toISOString(),
    actor_email: a.actorEmail,
    actor_role: a.actorRole,
    action: a.action,
    module: a.module,
    summary: a.summary,
  }),
  rowToAudit: (r) => ({
    id: r.id,
    timestamp: r.timestamp,
    actorEmail: r.actor_email,
    actorRole: r.actor_role,
    action: r.action,
    module: r.module,
    summary: r.summary,
  }),
};

/* ============================================================================
 * Public & Admin Fetch Helpers
 * ==========================================================================*/
export async function fetchPublicSnapshot() {
  if (!isSupabaseConfigured) {
    return { status: 'offline' };
  }

  const [
    svcRes,
    prodRes,
    csRes,
    insRes,
    carRes,
    medRes,
    seoRes,
    wcRes,
  ] = await Promise.all([
    restGet('services', 'select=*&order=sort_order.asc'),
    restGet('products', 'select=*'),
    restGet('case_studies', 'select=*'),
    restGet('insights', 'select=*'),
    restGet('careers', 'select=*'),
    restGet('website_media', 'select=*&order=created_at.desc'),
    restGet('seo_metadata', 'select=*'),
    restGet('website_content', 'select=*'),
  ]);

  const firstErr = [svcRes, prodRes, csRes, insRes, carRes, medRes, seoRes, wcRes]
    .map((r) => r.error)
    .find(Boolean);

  if (firstErr) {
    if (isSchemaMissingError(firstErr)) {
      return { status: 'schema_missing', error: firstErr.message };
    }
    return { status: 'error', error: firstErr.message };
  }

  const totalRows =
    (svcRes.data?.length || 0) +
    (prodRes.data?.length || 0) +
    (csRes.data?.length || 0) +
    (insRes.data?.length || 0) +
    (seoRes.data?.length || 0);

  if (totalRows === 0) {
    return { status: 'connected_empty' };
  }

  const contentMap = {};
  for (const row of wcRes.data || []) {
    contentMap[row.section_key] = row.payload;
  }

  const allProducts = (prodRes.data || []).map(mappers.rowToProduct);

  return {
    status: 'connected_seeded',
    data: {
      services: (svcRes.data || []).map(mappers.rowToService),
      saasProducts: allProducts.filter((p) => p.catalogType === 'saas'),
      digitalPlatforms: allProducts.filter((p) => p.catalogType === 'platform'),
      caseStudies: (csRes.data || []).map(mappers.rowToCaseStudy),
      insights: (insRes.data || []).map(mappers.rowToInsight),
      careers: (carRes.data || []).map(mappers.rowToCareer),
      media: (medRes.data || []).map(mappers.rowToMedia),
      seoMetadata: (seoRes.data || []).map(mappers.rowToSeo),
      websiteContentPatch: contentMap,
    },
  };
}

export async function fetchProtectedAdminSnapshot(role = 'super_admin') {
  const supabase = await getSupabase();
  if (!supabase) return null;

  const canReadCrm = role === 'super_admin' || role === 'crm_hr_manager';
  const canReadEditorial = role === 'super_admin' || role === 'content_editor';
  const isSuper = role === 'super_admin';

  const [
    enqRes,
    leadRes,
    appRes,
    audRes,
    profRes,
    invRes,
    svcRes,
    prodRes,
    csRes,
    insRes,
    carRes,
  ] = await Promise.all([
    canReadCrm
      ? supabase.from('business_enquiries').select('*').order('created_at', { ascending: false })
      : Promise.resolve({ error: { message: 'restricted' } }),
    canReadCrm
      ? supabase.from('customer_leads').select('*').order('updated_at', { ascending: false })
      : Promise.resolve({ error: { message: 'restricted' } }),
    canReadCrm
      ? supabase.from('job_applications').select('*').order('submitted_at', { ascending: false })
      : Promise.resolve({ error: { message: 'restricted' } }),
    isSuper
      ? supabase.from('audit_logs').select('*').order('timestamp', { ascending: false }).limit(150)
      : Promise.resolve({ error: { message: 'restricted' } }),
    isSuper
      ? supabase.from('admin_profiles').select('*').order('created_at', { ascending: true })
      : Promise.resolve({ error: { message: 'restricted' } }),
    isSuper
      ? supabase.from('admin_invites').select('*').order('created_at', { ascending: false })
      : Promise.resolve({ error: { message: 'restricted' } }),
    canReadEditorial
      ? supabase.from('services').select('*').order('sort_order', { ascending: true })
      : Promise.resolve({ error: { message: 'restricted' } }),
    canReadEditorial
      ? supabase.from('products').select('*')
      : Promise.resolve({ error: { message: 'restricted' } }),
    canReadEditorial
      ? supabase.from('case_studies').select('*')
      : Promise.resolve({ error: { message: 'restricted' } }),
    canReadEditorial
      ? supabase.from('insights').select('*')
      : Promise.resolve({ error: { message: 'restricted' } }),
    canReadCrm
      ? supabase.from('careers').select('*')
      : Promise.resolve({ error: { message: 'restricted' } }),
  ]);

  const adminProducts = prodRes.error ? null : (prodRes.data || []).map(mappers.rowToProduct);

  return {
    enquiries: enqRes.error ? null : (enqRes.data || []).map(mappers.rowToEnquiry),
    leads: leadRes.error ? null : (leadRes.data || []).map(mappers.rowToLead),
    jobApplications: appRes.error ? null : (appRes.data || []).map(mappers.rowToApp),
    auditLog: audRes.error ? null : (audRes.data || []).map(mappers.rowToAudit),
    adminProfiles: profRes.error ? null : profRes.data || [],
    adminInvites: invRes.error ? null : invRes.data || [],
    services: svcRes.error ? null : (svcRes.data || []).map(mappers.rowToService),
    saasProducts: adminProducts ? adminProducts.filter((p) => p.catalogType === 'saas') : null,
    digitalPlatforms: adminProducts ? adminProducts.filter((p) => p.catalogType === 'platform') : null,
    caseStudies: csRes.error ? null : (csRes.data || []).map(mappers.rowToCaseStudy),
    insights: insRes.error ? null : (insRes.data || []).map(mappers.rowToInsight),
    careers: carRes.error ? null : (carRes.data || []).map(mappers.rowToCareer),
  };
}

/**
 * Submits a public business enquiry through the protected serverless API (/api/enquiry)
 * when available, falling back cleanly to the hardened PostgreSQL RPC / RLS insert.
 */
export async function submitPublicEnquiryRemote(record) {
  // 1. Try protected backend API route first (Vercel Serverless)
  try {
    const csrfToken = getClientCsrfToken();
    const apiRes = await fetch('/api/enquiry', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
      },
      body: JSON.stringify({
        id: record.id,
        fullName: record.fullName,
        workEmail: record.workEmail,
        organization: record.organization,
        division: record.division,
        projectScope: record.projectScope,
        csrfToken,
      }),
    });

    const contentType = apiRes.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const body = await apiRes.json().catch(() => ({}));
      if (apiRes.ok) {
        return { ok: true, id: body.id || record.id, emailHandledByApi: Boolean(body.emailSent) };
      }
      if (apiRes.status === 429 || apiRes.status === 400 || apiRes.status === 403) {
        return { ok: false, error: body.error || 'Request rejected by security policy.' };
      }
    }
  } catch {
    // Fallback to direct hardened Supabase RPC/REST if /api route is not hosted (e.g., Vite preview/static)
  }

  if (!isSupabaseConfigured) return { ok: true, id: record.id, emailHandledByApi: false };

  // 2. Try hardened Supabase RPC (submit_public_enquiry)
  try {
    const rpcRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/submit_public_enquiry`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        p_full_name: record.fullName,
        p_work_email: record.workEmail,
        p_organization: record.organization,
        p_division: record.division,
        p_project_scope: record.projectScope,
      }),
    });
    if (rpcRes.ok) {
      const data = await rpcRes.json().catch(() => null);
      return { ok: true, id: typeof data === 'string' ? data : record.id, emailHandledByApi: false };
    }
    const errBody = await rpcRes.json().catch(() => ({}));
    if (rpcRes.status !== 404 && !String(errBody?.message || '').includes('submit_public_enquiry')) {
      return { ok: false, error: errBody?.message || 'Unable to submit enquiry.' };
    }
  } catch {
    // Fall back to direct RLS-protected insert if RPC not yet applied
  }

  const ins = await restInsertPublic('business_enquiries', mappers.enquiryToRow(record));
  if (ins.error) {
    return { ok: false, error: ins.error.message || 'Unable to submit enquiry.' };
  }
  return { ok: true, id: record.id, emailHandledByApi: false };
}

/**
 * Submits a public job application through the protected serverless API (/api/apply)
 * when available, falling back cleanly to the hardened PostgreSQL RPC / RLS insert.
 */
export async function submitPublicApplicationRemote(record) {
  try {
    const csrfToken = getClientCsrfToken();
    const apiRes = await fetch('/api/apply', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
      },
      body: JSON.stringify({
        id: record.id,
        roleTitle: record.roleTitle,
        name: record.name,
        email: record.email,
        portfolio: record.portfolio,
        note: record.note,
        csrfToken,
      }),
    });

    const contentType = apiRes.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const body = await apiRes.json().catch(() => ({}));
      if (apiRes.ok) {
        return { ok: true, id: body.id || record.id };
      }
      if (apiRes.status === 429 || apiRes.status === 400 || apiRes.status === 403) {
        return { ok: false, error: body.error || 'Application rejected by security policy.' };
      }
    }
  } catch {
    // Fallback to Supabase RPC
  }

  if (!isSupabaseConfigured) return { ok: true, id: record.id };

  try {
    const rpcRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/submit_public_application`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        p_role_title: record.roleTitle,
        p_name: record.name,
        p_email: record.email,
        p_portfolio: record.portfolio,
        p_note: record.note,
      }),
    });
    if (rpcRes.ok) {
      const data = await rpcRes.json().catch(() => null);
      return { ok: true, id: typeof data === 'string' ? data : record.id };
    }
    const errBody = await rpcRes.json().catch(() => ({}));
    if (rpcRes.status !== 404 && !String(errBody?.message || '').includes('submit_public_application')) {
      return { ok: false, error: errBody?.message || 'Unable to submit application.' };
    }
  } catch {
    // Fall back to direct RLS-protected insert
  }

  const ins = await restInsertPublic('job_applications', mappers.appToRow(record));
  if (ins.error) {
    return { ok: false, error: ins.error.message || 'Unable to submit application.' };
  }
  return { ok: true, id: record.id };
}

export async function seedDatabaseFromState(state) {
  const supabase = await getSupabase();
  if (!supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }

  const contentRows = Object.entries(state.websiteContent || {}).map(([section_key, payload]) => ({
    section_key,
    payload,
    updated_at: new Date().toISOString(),
  }));

  const ops = [
    state.services?.length
      ? supabase.from('services').upsert(state.services.map((s, idx) => mappers.serviceToRow(s, idx)))
      : null,
    state.saasProducts?.length || state.digitalPlatforms?.length
      ? supabase.from('products').upsert([
          ...(state.saasProducts || []).map((p) => mappers.productToRow(p, 'saas')),
          ...(state.digitalPlatforms || []).map((p) => mappers.productToRow(p, 'platform')),
        ])
      : null,
    state.caseStudies?.length
      ? supabase.from('case_studies').upsert(state.caseStudies.map(mappers.caseStudyToRow))
      : null,
    state.insights?.length
      ? supabase.from('insights').upsert(state.insights.map(mappers.insightToRow))
      : null,
    state.careers?.length
      ? supabase.from('careers').upsert(state.careers.map(mappers.careerToRow))
      : null,
    state.jobApplications?.length
      ? supabase.from('job_applications').upsert(state.jobApplications.map(mappers.appToRow))
      : null,
    state.enquiries?.length
      ? supabase.from('business_enquiries').upsert(state.enquiries.map(mappers.enquiryToRow))
      : null,
    state.leads?.length
      ? supabase.from('customer_leads').upsert(state.leads.map(mappers.leadToRow))
      : null,
    state.media?.length
      ? supabase.from('website_media').upsert(state.media.map(mappers.mediaToRow))
      : null,
    state.seoMetadata?.length
      ? supabase.from('seo_metadata').upsert(state.seoMetadata.map(mappers.seoToRow))
      : null,
    contentRows.length ? supabase.from('website_content').upsert(contentRows) : null,
    state.auditLog?.length
      ? supabase.from('audit_logs').upsert(state.auditLog.map(mappers.auditToRow), {
          onConflict: 'id',
          ignoreDuplicates: true,
        })
      : null,
  ].filter(Boolean);

  const results = await Promise.all(ops);
  const firstErr = results.map((r) => r.error).find(Boolean);
  if (firstErr) {
    return { ok: false, error: firstErr.message };
  }
  return { ok: true };
}

export async function uploadMediaToBucket(file) {
  const supabase = await getSupabase();
  if (!supabase) {
    return { ok: false, error: 'Supabase not configured.' };
  }
  const ext = (file.name.split('.').pop() || 'png').replace(/[^a-z0-9]/gi, '').toLowerCase();
  const path = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage.from('site-media').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  const { data } = supabase.storage.from('site-media').getPublicUrl(path);
  return {
    ok: true,
    publicUrl: data.publicUrl,
    storagePath: path,
  };
}
