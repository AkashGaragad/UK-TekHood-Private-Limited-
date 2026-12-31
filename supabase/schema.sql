-- ============================================================================
-- UK TekHood Pvt Ltd — Hardened Administration Schema, RLS, Triggers & Storage
-- Run this script in your Supabase Dashboard -> SQL Editor -> New Query
-- Idempotent: safe to re-run on existing deployments.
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

revoke all on function public.has_admin_role(text[]) from public, anon;
grant execute on function public.has_admin_role(text[]) to authenticated;

create or replace function public.guard_admin_profiles_integrity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_remaining_super int;
begin
  if TG_OP = 'UPDATE' then
    if old.user_id = auth.uid() and new.role <> old.role then
      raise exception 'Security policy: operators cannot modify their own role.';
    end if;
    if old.role = 'super_admin' and new.role <> 'super_admin' then
      select count(*) into v_remaining_super
      from public.admin_profiles
      where role = 'super_admin' and user_id <> old.user_id;
      if v_remaining_super = 0 then
        raise exception 'Security policy: at least one Super Administrator must remain active.';
      end if;
    end if;
    return new;
  elsif TG_OP = 'DELETE' then
    if old.user_id = auth.uid() then
      raise exception 'Security policy: you cannot delete your own active account.';
    end if;
    if old.role = 'super_admin' then
      select count(*) into v_remaining_super
      from public.admin_profiles
      where role = 'super_admin' and user_id <> old.user_id;
      if v_remaining_super = 0 then
        raise exception 'Security policy: at least one Super Administrator must remain active.';
      end if;
    end if;
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_admin_profiles on public.admin_profiles;
create trigger trg_guard_admin_profiles
  before update or delete on public.admin_profiles
  for each row execute function public.guard_admin_profiles_integrity();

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
    and lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    and exists (
      select 1 from auth.users u
      where u.id = auth.uid()
        and u.email_confirmed_at is not null
    )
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

revoke all on function public.has_any_admin() from public;
grant execute on function public.has_any_admin() to anon, authenticated;

create or replace function public.claim_admin_profile(fallback_name text default null)
returns public.admin_profiles
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_confirmed timestamptz;
  v_profile public.admin_profiles;
  v_invite public.admin_invites;
begin
  if v_uid is null or v_email = '' then
    raise exception 'Authentication required';
  end if;

  select email_confirmed_at into v_confirmed
  from auth.users
  where id = v_uid;

  if v_confirmed is null then
    raise exception 'Verified email confirmation is required before claiming an operator profile.';
  end if;

  select * into v_profile from public.admin_profiles where user_id = v_uid;
  if found then
    return v_profile;
  end if;

  -- Serialize initial bootstrap to prevent race condition on concurrent signups
  perform pg_advisory_xact_lock(hashtext('uk_tekhood_bootstrap_admin'));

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

revoke all on function public.claim_admin_profile(text) from public, anon;
grant execute on function public.claim_admin_profile(text) to authenticated;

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

revoke all on function public.finalize_operator_creation(uuid, text) from public, anon;
grant execute on function public.finalize_operator_creation(uuid, text) to authenticated;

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

revoke all on function public.admin_delete_operator(uuid) from public, anon;
grant execute on function public.admin_delete_operator(uuid) to authenticated;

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
  using (active = true);

drop policy if exists "Editors read all services" on public.services;
create policy "Editors read all services"
  on public.services for select
  to authenticated
  using (public.has_admin_role(array['super_admin', 'content_editor']));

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

do $$
begin
  alter table public.products
    add constraint products_logo_path_safe_chk
    check (
      logo_path is null
      or logo_path = ''
      or logo_path ~* '^(\/[^\/\\]|https?:\/\/|data:image\/(png|jpeg|jpg|webp|gif);base64,)'
    );
exception when duplicate_object then null;
end $$;

alter table public.products enable row level security;

drop policy if exists "Public reads active products" on public.products;
create policy "Public reads active products"
  on public.products for select
  to anon, authenticated
  using (active = true);

drop policy if exists "Editors read all products" on public.products;
create policy "Editors read all products"
  on public.products for select
  to authenticated
  using (public.has_admin_role(array['super_admin', 'content_editor']));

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
  using (status = 'published');

drop policy if exists "Editors read all case studies" on public.case_studies;
create policy "Editors read all case studies"
  on public.case_studies for select
  to authenticated
  using (public.has_admin_role(array['super_admin', 'content_editor']));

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
  using (status = 'published');

drop policy if exists "Editors read all insights" on public.insights;
create policy "Editors read all insights"
  on public.insights for select
  to authenticated
  using (public.has_admin_role(array['super_admin', 'content_editor']));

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
  using (status = 'open');

drop policy if exists "HR and super admin read all careers" on public.careers;
create policy "HR and super admin read all careers"
  on public.careers for select
  to authenticated
  using (public.has_admin_role(array['super_admin', 'crm_hr_manager']));

drop policy if exists "HR and super admin manage careers" on public.careers;
create policy "HR and super admin manage careers"
  on public.careers for all
  to authenticated
  using (public.has_admin_role(array['super_admin', 'crm_hr_manager']))
  with check (public.has_admin_role(array['super_admin', 'crm_hr_manager']));

-- 6b. Public Submission Rate-Limiting Ledger (Private; zero anon/authenticated direct access)
create table if not exists public.submission_rate_limits (
  id bigserial primary key,
  bucket text not null,
  identifier_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_submission_rate_limits_lookup
  on public.submission_rate_limits (bucket, identifier_hash, created_at desc);

alter table public.submission_rate_limits enable row level security;

create or replace function public.enforce_public_submission_rate_limit(
  p_bucket text,
  p_email text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_headers_raw text;
  v_headers jsonb := '{}'::jsonb;
  v_ip text := '';
  v_ip_hash text;
  v_email_hash text;
  v_recent_count int;
  v_last_at timestamptz;
begin
  -- Cleanup expired rate-limit records older than 1 hour
  delete from public.submission_rate_limits where created_at < now() - interval '1 hour';

  v_headers_raw := current_setting('request.headers', true);
  if v_headers_raw is not null and v_headers_raw <> '' then
    begin
      v_headers := v_headers_raw::jsonb;
    exception when others then
      v_headers := '{}'::jsonb;
    end;
  end if;

  v_ip := split_part(
    coalesce(
      nullif(v_headers ->> 'cf-connecting-ip', ''),
      nullif(v_headers ->> 'x-forwarded-for', ''),
      nullif(v_headers ->> 'x-real-ip', ''),
      'unknown'
    ),
    ',',
    1
  );

  v_ip_hash := encode(sha256(convert_to(p_bucket || ':ip:' || trim(v_ip), 'UTF8')), 'hex');
  v_email_hash := encode(sha256(convert_to(p_bucket || ':email:' || lower(trim(coalesce(p_email, ''))), 'UTF8')), 'hex');

  select max(created_at) into v_last_at
  from public.submission_rate_limits
  where bucket = p_bucket
    and identifier_hash = v_email_hash
    and created_at > now() - interval '5 seconds';

  if v_last_at is not null then
    raise exception 'Rate limit exceeded: please wait a few seconds before submitting again.';
  end if;

  select count(*) into v_recent_count
  from public.submission_rate_limits
  where bucket = p_bucket
    and identifier_hash in (v_ip_hash, v_email_hash)
    and created_at > now() - interval '15 minutes';

  if v_recent_count >= 10 then
    raise exception 'Rate limit exceeded: too many submissions in a short window.';
  end if;

  insert into public.submission_rate_limits (bucket, identifier_hash)
  values (p_bucket, v_email_hash);

  if trim(v_ip) <> 'unknown' then
    insert into public.submission_rate_limits (bucket, identifier_hash)
    values (p_bucket, v_ip_hash);
  end if;
end;
$$;

revoke all on function public.enforce_public_submission_rate_limit(text, text) from public, anon, authenticated;

-- 7. Job Applications (Validated Public Insert, HR/Admin Read & Update)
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

do $$
begin
  alter table public.job_applications
    add constraint job_applications_name_chk check (char_length(trim(name)) between 1 and 120);
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.job_applications
    add constraint job_applications_email_chk check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$');
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.job_applications
    add constraint job_applications_portfolio_chk check (portfolio = '' or portfolio ~* '^https?://');
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.job_applications
    add constraint job_applications_note_chk check (char_length(note) <= 1500);
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.job_applications
    add constraint job_applications_status_chk check (status in ('New', 'Shortlisted', 'Interviewing', 'Offer', 'Archived'));
exception when duplicate_object then null;
end $$;

alter table public.job_applications enable row level security;

create or replace function public.trg_job_applications_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.has_admin_role(array['super_admin', 'crm_hr_manager']) then
    perform public.enforce_public_submission_rate_limit('job_applications', new.email);
  end if;
  new.email := lower(trim(new.email));
  new.name := trim(new.name);
  new.submitted_at := now();
  return new;
end;
$$;

drop trigger if exists trg_job_applications_insert_guard on public.job_applications;
create trigger trg_job_applications_insert_guard
  before insert on public.job_applications
  for each row execute function public.trg_job_applications_rate_limit();

drop policy if exists "Public submits job applications" on public.job_applications;
create policy "Public submits job applications"
  on public.job_applications for insert
  to anon, authenticated
  with check (
    status = 'New'
    and char_length(trim(role_title)) between 1 and 140
    and char_length(trim(name)) between 1 and 120
    and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    and (portfolio = '' or portfolio ~* '^https?://')
    and char_length(note) <= 1500
  );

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

create or replace function public.submit_public_application(
  p_role_title text,
  p_name text,
  p_email text,
  p_portfolio text default '',
  p_note text default ''
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id text := 'APP-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
  v_email text := lower(trim(coalesce(p_email, '')));
  v_portfolio text := trim(coalesce(p_portfolio, ''));
begin
  if v_portfolio <> '' and v_portfolio !~* '^https?://' then
    raise exception 'Portfolio URL must use http:// or https://.';
  end if;

  insert into public.job_applications (id, role_title, name, email, portfolio, note, status, submitted_at)
  values (
    v_id,
    left(trim(coalesce(p_role_title, 'General Application')), 140),
    left(trim(coalesce(p_name, '')), 120),
    left(v_email, 140),
    left(v_portfolio, 500),
    left(trim(coalesce(p_note, '')), 1500),
    'New',
    now()
  );

  return v_id;
end;
$$;

revoke all on function public.submit_public_application(text, text, text, text, text) from public;
grant execute on function public.submit_public_application(text, text, text, text, text) to anon, authenticated;

-- 8. Business Enquiries (Validated Public Insert, CRM/Admin Read, Update, Delete)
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

do $$
begin
  alter table public.business_enquiries
    add constraint business_enquiries_name_chk check (char_length(trim(full_name)) between 1 and 120);
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.business_enquiries
    add constraint business_enquiries_email_chk check (work_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$');
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.business_enquiries
    add constraint business_enquiries_scope_chk check (char_length(trim(project_scope)) between 15 and 2500);
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.business_enquiries
    add constraint business_enquiries_status_chk check (status in ('New', 'In Review', 'Responded', 'Converted', 'Archived'));
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.business_enquiries
    add constraint business_enquiries_priority_chk check (priority in ('Normal', 'High'));
exception when duplicate_object then null;
end $$;

alter table public.business_enquiries enable row level security;

create or replace function public.trg_business_enquiries_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.has_admin_role(array['super_admin', 'crm_hr_manager']) then
    perform public.enforce_public_submission_rate_limit('business_enquiries', new.work_email);
  end if;
  new.work_email := lower(trim(new.work_email));
  new.full_name := trim(new.full_name);
  new.created_at := now();
  return new;
end;
$$;

drop trigger if exists trg_business_enquiries_insert_guard on public.business_enquiries;
create trigger trg_business_enquiries_insert_guard
  before insert on public.business_enquiries
  for each row execute function public.trg_business_enquiries_rate_limit();

drop policy if exists "Public submits business enquiries" on public.business_enquiries;
create policy "Public submits business enquiries"
  on public.business_enquiries for insert
  to anon, authenticated
  with check (
    status = 'New'
    and priority = 'Normal'
    and coalesce(notes, '') = ''
    and char_length(trim(full_name)) between 1 and 120
    and work_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    and char_length(trim(project_scope)) between 15 and 2500
  );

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

create or replace function public.submit_public_enquiry(
  p_full_name text,
  p_work_email text,
  p_organization text default 'Direct Prospect',
  p_division text default 'IT Services',
  p_project_scope text default ''
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id text := 'UKT-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
  v_email text := lower(trim(coalesce(p_work_email, '')));
begin
  insert into public.business_enquiries (
    id, full_name, work_email, organization, division, project_scope, status, priority, notes, created_at
  )
  values (
    v_id,
    left(trim(coalesce(p_full_name, '')), 120),
    left(v_email, 140),
    left(trim(coalesce(nullif(p_organization, ''), 'Direct Prospect')), 140),
    left(trim(coalesce(nullif(p_division, ''), 'IT Services')), 80),
    left(trim(coalesce(p_project_scope, '')), 2500),
    'New',
    'Normal',
    '',
    now()
  );

  return v_id;
end;
$$;

revoke all on function public.submit_public_enquiry(text, text, text, text, text) from public;
grant execute on function public.submit_public_enquiry(text, text, text, text, text) to anon, authenticated;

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

do $$
begin
  alter table public.customer_leads
    add constraint customer_leads_stage_chk check (stage in ('New', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'));
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.customer_leads
    add constraint customer_leads_value_chk check (estimated_value_inr >= 0);
exception when duplicate_object then null;
end $$;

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

do $$
begin
  alter table public.website_media
    add constraint website_media_url_safe_chk
    check (url ~* '^(\/[^\/\\]|https?:\/\/|data:image\/(png|jpeg|jpg|webp|gif);base64,)');
exception when duplicate_object then null;
end $$;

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

-- 13. Security & Audit Log (Append-Only, Server-Attributed Actor & Immutable)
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

create or replace function public.enforce_audit_log_integrity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prof public.admin_profiles;
begin
  if auth.uid() is null then
    raise exception 'Authentication required to record audit logs.';
  end if;

  select * into v_prof from public.admin_profiles where user_id = auth.uid();
  if not found then
    raise exception 'Authorized operator profile required for audit logging.';
  end if;

  -- Force authoritative server identity and timestamp (prevents actor/role spoofing)
  new.actor_email := v_prof.email;
  new.actor_role := v_prof.role;
  new.timestamp := now();
  return new;
end;
$$;

drop trigger if exists trg_audit_logs_insert_integrity on public.audit_logs;
create trigger trg_audit_logs_insert_integrity
  before insert on public.audit_logs
  for each row execute function public.enforce_audit_log_integrity();

create or replace function public.block_audit_log_mutation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  raise exception 'Security policy: audit logs are immutable and cannot be modified or deleted.';
end;
$$;

drop trigger if exists trg_audit_logs_immutable on public.audit_logs;
create trigger trg_audit_logs_immutable
  before update or delete on public.audit_logs
  for each row execute function public.block_audit_log_mutation();

drop policy if exists "Operators insert audit logs" on public.audit_logs;
create policy "Operators insert audit logs"
  on public.audit_logs for insert
  to authenticated
  with check (
    public.has_admin_role(array['super_admin', 'content_editor', 'crm_hr_manager'])
    and lower(actor_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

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
    and lower(storage.extension(name)) in ('png', 'jpg', 'jpeg', 'webp', 'gif')
  );

drop policy if exists "Editors delete site-media" on storage.objects;
create policy "Editors delete site-media"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'site-media'
    and public.has_admin_role(array['super_admin', 'content_editor'])
  );
