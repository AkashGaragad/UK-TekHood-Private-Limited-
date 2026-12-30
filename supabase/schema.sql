-- ============================================================================
-- UK TekHood Pvt Ltd — Dynamic Administration Schema, RLS & Storage Policies
-- Run this script once in your Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Admin Operator Profiles (RBAC)
create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  name text not null default 'Administrator',
  title text not null default 'System Operator',
  role text not null default 'super_admin'
    check (role in ('super_admin', 'content_editor', 'crm_hr_manager')),
  created_at timestamptz not null default now()
);

alter table public.admin_profiles enable row level security;

create or replace function public.has_admin_role(allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_profiles
    where user_id = auth.uid()
      and role = any(allowed_roles)
  );
$$;

drop policy if exists "Operators read own profile" on public.admin_profiles;
create policy "Operators read own profile"
  on public.admin_profiles for select
  to authenticated
  using (auth.uid() = user_id or public.has_admin_role(array['super_admin']));

drop policy if exists "Bootstrap first super_admin profile" on public.admin_profiles;
create policy "Bootstrap first super_admin profile"
  on public.admin_profiles for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and role = 'super_admin'
    and not exists (select 1 from public.admin_profiles)
  );

drop policy if exists "Super admin manages profiles" on public.admin_profiles;
create policy "Super admin manages profiles"
  on public.admin_profiles for all
  to authenticated
  using (public.has_admin_role(array['super_admin']))
  with check (public.has_admin_role(array['super_admin']));

-- 1b. Pre-Authorized Operator Invites & Safe Claim RPC
create table if not exists public.admin_invites (
  email text primary key,
  name text not null default 'Operator',
  title text not null default 'Authorized Operator',
  role text not null default 'content_editor'
    check (role in ('super_admin', 'content_editor', 'crm_hr_manager')),
  invited_by text default '',
  created_at timestamptz not null default now()
);

alter table public.admin_invites enable row level security;

drop policy if exists "Super admin manages invites" on public.admin_invites;
create policy "Super admin manages invites"
  on public.admin_invites for all
  to authenticated
  using (public.has_admin_role(array['super_admin']))
  with check (public.has_admin_role(array['super_admin']));

create or replace function public.has_any_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_profiles);
$$;

create or replace function public.claim_admin_profile(fallback_name text default null)
returns public.admin_profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_profile public.admin_profiles;
  v_invite public.admin_invites;
begin
  if v_uid is null or v_email = '' then
    raise exception 'Authentication required';
  end if;

  select * into v_profile from public.admin_profiles where user_id = v_uid;
  if found then
    return v_profile;
  end if;

  if not exists (select 1 from public.admin_profiles) then
    insert into public.admin_profiles (user_id, email, name, title, role)
    values (
      v_uid,
      v_email,
      coalesce(nullif(trim(fallback_name), ''), split_part(v_email, '@', 1)),
      'Principal Systems Admin',
      'super_admin'
    )
    returning * into v_profile;
    return v_profile;
  end if;

  select * into v_invite from public.admin_invites where lower(email) = v_email;
  if found then
    insert into public.admin_profiles (user_id, email, name, title, role)
    values (
      v_uid,
      v_email,
      coalesce(nullif(trim(v_invite.name), ''), nullif(trim(fallback_name), ''), split_part(v_email, '@', 1)),
      coalesce(nullif(trim(v_invite.title), ''), 'Authorized Operator'),
      v_invite.role
    )
    returning * into v_profile;

    delete from public.admin_invites where lower(email) = v_email;
    return v_profile;
  end if;

  raise exception 'Access denied: your email is not authorized for an admin role.';
end;
$$;

create or replace function public.finalize_operator_creation(p_user_id uuid, p_email text)
returns public.admin_profiles
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_email text := lower(trim(p_email));
  v_invite public.admin_invites;
  v_profile public.admin_profiles;
begin
  if not public.has_admin_role(array['super_admin']) then
    raise exception 'Only Super Administrators can create operators.';
  end if;

  select * into v_invite from public.admin_invites where lower(email) = v_email;
  if not found then
    raise exception 'Operator metadata not found for %', v_email;
  end if;

  update auth.users
  set email_confirmed_at = coalesce(email_confirmed_at, now())
  where id = p_user_id
    and lower(email) = v_email;

  insert into public.admin_profiles (user_id, email, name, title, role)
  values (p_user_id, v_email, v_invite.name, v_invite.title, v_invite.role)
  on conflict (user_id) do update
    set name = excluded.name,
        title = excluded.title,
        role = excluded.role
  returning * into v_profile;

  delete from public.admin_invites where lower(email) = v_email;
  return v_profile;
end;
$$;

create or replace function public.admin_delete_operator(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.has_admin_role(array['super_admin']) then
    raise exception 'Only Super Administrators can permanently delete operator accounts.';
  end if;

  if p_user_id = auth.uid() then
    raise exception 'You cannot delete your own active Super Administrator account.';
  end if;

  delete from public.admin_profiles where user_id = p_user_id;
  delete from auth.users where id = p_user_id;
end;
$$;

-- 2. Services & ERP Suites
create table if not exists public.services (
  id text primary key,
  number text not null default '01',
  title text not null,
  tag text not null default 'Enterprise',
  category text not null default 'ERP Suite',
  pricing_model text not null default 'Subscription / Custom',
  summary text not null,
  highlights jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.services enable row level security;

drop policy if exists "Public reads active services" on public.services;
create policy "Public reads active services"
  on public.services for select
  to anon, authenticated
  using (active = true or public.has_admin_role(array['super_admin', 'content_editor']));

drop policy if exists "Editors manage services" on public.services;
create policy "Editors manage services"
  on public.services for all
  to authenticated
  using (public.has_admin_role(array['super_admin', 'content_editor']))
  with check (public.has_admin_role(array['super_admin', 'content_editor']));

-- 3. SaaS Products & Digital Platforms
create table if not exists public.products (
  slug text primary key,
  catalog_type text not null check (catalog_type in ('saas', 'platform')),
  name text not null,
  subtitle text not null default '',
  status text not null default 'Production',
  status_tone text not null default 'live',
  division text not null default 'Digital Platforms',
  region text default 'Karnataka, India',
  pricing_tier text default '',
  logo_path text,
  tagline text not null default '',
  overview text not null default '',
  target_audience jsonb not null default '[]'::jsonb,
  business_benefits jsonb not null default '[]'::jsonb,
  features jsonb not null default '[]'::jsonb,
  demo_presets jsonb not null default '[]'::jsonb,
  links jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;

drop policy if exists "Public reads active products" on public.products;
create policy "Public reads active products"
  on public.products for select
  to anon, authenticated
  using (active = true or public.has_admin_role(array['super_admin', 'content_editor']));

drop policy if exists "Editors manage products" on public.products;
create policy "Editors manage products"
  on public.products for all
  to authenticated
  using (public.has_admin_role(array['super_admin', 'content_editor']))
  with check (public.has_admin_role(array['super_admin', 'content_editor']));

-- 4. Case Studies
create table if not exists public.case_studies (
  slug text primary key,
  division text not null,
  title text not null,
  client_type text not null default '',
  region text not null default '',
  summary text not null,
  challenge text not null default '',
  solution text not null default '',
  architecture jsonb not null default '[]'::jsonb,
  tags jsonb not null default '[]'::jsonb,
  status text not null default 'published' check (status in ('published', 'draft')),
  featured boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.case_studies enable row level security;

drop policy if exists "Public reads published case studies" on public.case_studies;
create policy "Public reads published case studies"
  on public.case_studies for select
  to anon, authenticated
  using (status = 'published' or public.has_admin_role(array['super_admin', 'content_editor']));

drop policy if exists "Editors manage case studies" on public.case_studies;
create policy "Editors manage case studies"
  on public.case_studies for all
  to authenticated
  using (public.has_admin_role(array['super_admin', 'content_editor']))
  with check (public.has_admin_role(array['super_admin', 'content_editor']));

-- 5. Blogs & Company Announcements
create table if not exists public.insights (
  slug text primary key,
  kind text not null default 'blog' check (kind in ('blog', 'announcement')),
  category text not null default 'Engineering',
  date text not null default '',
  read_time text not null default '4 min read',
  title text not null,
  excerpt text not null,
  author text not null default 'UK TekHood Editorial Group',
  status text not null default 'published' check (status in ('published', 'draft')),
  pinned boolean not null default false,
  content jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.insights enable row level security;

drop policy if exists "Public reads published insights" on public.insights;
create policy "Public reads published insights"
  on public.insights for select
  to anon, authenticated
  using (status = 'published' or public.has_admin_role(array['super_admin', 'content_editor']));

drop policy if exists "Editors manage insights" on public.insights;
create policy "Editors manage insights"
  on public.insights for all
  to authenticated
  using (public.has_admin_role(array['super_admin', 'content_editor']))
  with check (public.has_admin_role(array['super_admin', 'content_editor']));

-- 6. Career Opportunities
create table if not exists public.careers (
  id text primary key,
  title text not null,
  department text not null default 'Engineering',
  division text not null default 'Digital Platforms',
  location text not null default 'Karnataka (Hybrid)',
  type text not null default 'Full-Time',
  experience text not null default '2–4 Years',
  status text not null default 'open' check (status in ('open', 'paused', 'closed')),
  summary text not null,
  posted_date text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.careers enable row level security;

drop policy if exists "Public reads open careers" on public.careers;
create policy "Public reads open careers"
  on public.careers for select
  to anon, authenticated
  using (status = 'open' or public.has_admin_role(array['super_admin', 'crm_hr_manager']));

drop policy if exists "HR and super admin manage careers" on public.careers;
create policy "HR and super admin manage careers"
  on public.careers for all
  to authenticated
  using (public.has_admin_role(array['super_admin', 'crm_hr_manager']))
  with check (public.has_admin_role(array['super_admin', 'crm_hr_manager']));

-- 7. Job Applications (Public Insert, HR/Admin Read & Update)
create table if not exists public.job_applications (
  id text primary key,
  role_title text not null,
  name text not null,
  email text not null,
  portfolio text default '',
  note text default '',
  status text not null default 'New',
  submitted_at timestamptz not null default now()
);

alter table public.job_applications enable row level security;

drop policy if exists "Public submits job applications" on public.job_applications;
create policy "Public submits job applications"
  on public.job_applications for insert
  to anon, authenticated
  with check (true);

drop policy if exists "HR and super admin manage applications" on public.job_applications;
create policy "HR and super admin manage applications"
  on public.job_applications for select
  to authenticated
  using (public.has_admin_role(array['super_admin', 'crm_hr_manager']));

drop policy if exists "HR and super admin update applications" on public.job_applications;
create policy "HR and super admin update applications"
  on public.job_applications for update
  to authenticated
  using (public.has_admin_role(array['super_admin', 'crm_hr_manager']))
  with check (public.has_admin_role(array['super_admin', 'crm_hr_manager']));

-- 8. Business Enquiries (Public Insert, CRM/Admin Read, Update, Delete)
create table if not exists public.business_enquiries (
  id text primary key,
  full_name text not null,
  work_email text not null,
  organization text default '',
  division text not null default 'IT Services',
  project_scope text not null,
  status text not null default 'New',
  priority text not null default 'Normal',
  notes text default '',
  created_at timestamptz not null default now()
);

alter table public.business_enquiries enable row level security;

drop policy if exists "Public submits business enquiries" on public.business_enquiries;
create policy "Public submits business enquiries"
  on public.business_enquiries for insert
  to anon, authenticated
  with check (true);

drop policy if exists "CRM and super admin manage enquiries" on public.business_enquiries;
create policy "CRM and super admin manage enquiries"
  on public.business_enquiries for select
  to authenticated
  using (public.has_admin_role(array['super_admin', 'crm_hr_manager']));

drop policy if exists "CRM and super admin update enquiries" on public.business_enquiries;
create policy "CRM and super admin update enquiries"
  on public.business_enquiries for update
  to authenticated
  using (public.has_admin_role(array['super_admin', 'crm_hr_manager']))
  with check (public.has_admin_role(array['super_admin', 'crm_hr_manager']));

drop policy if exists "CRM and super admin delete enquiries" on public.business_enquiries;
create policy "CRM and super admin delete enquiries"
  on public.business_enquiries for delete
  to authenticated
  using (public.has_admin_role(array['super_admin', 'crm_hr_manager']));

-- 9. Customer Leads (CRM/Admin Only)
create table if not exists public.customer_leads (
  id text primary key,
  company text not null,
  contact_name text not null,
  email text default '',
  phone text default '',
  division text not null default 'IT Services',
  stage text not null default 'Qualified',
  estimated_value_inr bigint not null default 0,
  owner text default '',
  follow_up_date text default '',
  source_enquiry_id text default '',
  notes text default '',
  updated_at timestamptz not null default now()
);

alter table public.customer_leads enable row level security;

drop policy if exists "CRM and super admin manage leads" on public.customer_leads;
create policy "CRM and super admin manage leads"
  on public.customer_leads for all
  to authenticated
  using (public.has_admin_role(array['super_admin', 'crm_hr_manager']))
  with check (public.has_admin_role(array['super_admin', 'crm_hr_manager']));

-- 10. Website Media Library
create table if not exists public.website_media (
  id text primary key,
  name text not null,
  url text not null,
  storage_path text default '',
  alt text default '',
  category text default 'Product Visual',
  mime_type text default 'image/png',
  size_label text default '',
  usage text default '',
  created_at timestamptz not null default now()
);

alter table public.website_media enable row level security;

drop policy if exists "Public reads website media" on public.website_media;
create policy "Public reads website media"
  on public.website_media for select
  to anon, authenticated
  using (true);

drop policy if exists "Editors manage website media" on public.website_media;
create policy "Editors manage website media"
  on public.website_media for all
  to authenticated
  using (public.has_admin_role(array['super_admin', 'content_editor']))
  with check (public.has_admin_role(array['super_admin', 'content_editor']));

-- 11. SEO Metadata
create table if not exists public.seo_metadata (
  path text primary key,
  label text not null default '',
  title text not null,
  description text default '',
  keywords text default '',
  og_image text default '/images/uk-tekhood-logo.jpg',
  robots text not null default 'index, follow',
  updated_at timestamptz not null default now()
);

alter table public.seo_metadata enable row level security;

drop policy if exists "Public reads seo metadata" on public.seo_metadata;
create policy "Public reads seo metadata"
  on public.seo_metadata for select
  to anon, authenticated
  using (true);

drop policy if exists "Editors manage seo metadata" on public.seo_metadata;
create policy "Editors manage seo metadata"
  on public.seo_metadata for all
  to authenticated
  using (public.has_admin_role(array['super_admin', 'content_editor']))
  with check (public.has_admin_role(array['super_admin', 'content_editor']));

-- 12. Website Content Sections (JSONB keyed by section name)
create table if not exists public.website_content (
  section_key text primary key,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.website_content enable row level security;

drop policy if exists "Public reads website content" on public.website_content;
create policy "Public reads website content"
  on public.website_content for select
  to anon, authenticated
  using (true);

drop policy if exists "Editors manage website content" on public.website_content;
create policy "Editors manage website content"
  on public.website_content for all
  to authenticated
  using (public.has_admin_role(array['super_admin', 'content_editor']))
  with check (public.has_admin_role(array['super_admin', 'content_editor']));

-- 13. Security & Audit Log
create table if not exists public.audit_logs (
  id text primary key,
  timestamp timestamptz not null default now(),
  actor_email text not null,
  actor_role text not null,
  action text not null,
  module text not null,
  summary text not null
);

alter table public.audit_logs enable row level security;

drop policy if exists "Operators insert audit logs" on public.audit_logs;
create policy "Operators insert audit logs"
  on public.audit_logs for insert
  to authenticated
  with check (public.has_admin_role(array['super_admin', 'content_editor', 'crm_hr_manager']));

drop policy if exists "Super admin reads audit logs" on public.audit_logs;
create policy "Super admin reads audit logs"
  on public.audit_logs for select
  to authenticated
  using (public.has_admin_role(array['super_admin']));

-- 14. Supabase Storage Bucket for Website Media ("site-media")
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-media',
  'site-media',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public reads site-media bucket" on storage.objects;
create policy "Public reads site-media bucket"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'site-media');

drop policy if exists "Editors upload site-media" on storage.objects;
create policy "Editors upload site-media"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'site-media'
    and public.has_admin_role(array['super_admin', 'content_editor'])
  );

drop policy if exists "Editors delete site-media" on storage.objects;
create policy "Editors delete site-media"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'site-media'
    and public.has_admin_role(array['super_admin', 'content_editor'])
  );
