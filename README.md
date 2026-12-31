# UK TekHood Pvt Ltd — Corporate Platform & Dynamic Admin Control Plane

Corporate website, product showcase, and **Supabase-backed Dynamic Administration Dashboard** for **UK TekHood Pvt Ltd** (Karnataka, India).

## Features

- **Public Corporate & Product Ecosystem**: Home, About, IT Services & ERP Suites, SaaS Products, Digital Platforms (including **UK RentServe**), Case Studies, Insights & Announcements, Careers, Contact, and Legal pages.
- **Dynamic Administration Console (`/admin`)**:
  - **Services & ERP Suites** CRUD & visibility toggles
  - **SaaS Products** & **Digital Platforms** catalog management
  - **Case Studies** & **Blogs / Company Announcements** (with sitewide banner pinning)
  - **Career Opportunities** & incoming candidate applications tracker
  - **Business Enquiries** intake desk with 1-click **Promote to Customer Lead** & CSV export
  - **Customer Leads CRM** pipeline with deal value tracking
  - **Website Media Library** backed by Supabase Storage (`site-media` bucket)
  - **SEO Metadata Console** with live Google SERP preview & `robots` directives
  - **Website Content Manager** for global copy, Kannada banners, Vision/Mission, and regional hubs
  - **Security & Audit Log** with RBAC (`super_admin`, `content_editor`, `crm_hr_manager`), JSON backup/restore, and Supabase sync controls

## Tech Stack

- React 19, Vite 6, Tailwind CSS v4, React Router v7, Framer Motion, GSAP, Lenis, Lucide Icons
- Supabase (`@supabase/supabase-js`) — Auth, PostgreSQL with Row-Level Security (RLS), and Storage

## Local Development Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local` and supply your Supabase project credentials and Web3Forms access key (for Contact / Enquiry email delivery):
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   VITE_WEB3FORMS_ACCESS_KEY=your-web3forms-access-key
   ```

3. **Initialize Supabase database & storage**
   Run `supabase/schema.sql` once in your **Supabase Dashboard → SQL Editor**.

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Bootstrap your first Super Admin**
   Navigate to `/admin`, switch to **Create First Admin**, register your administrator account, and click **Seed Initial Data to Supabase**.

## Production Build & Deployment

```bash
npm run build
```

Deploy `dist/` to **Vercel** (`vercel.json` included), **Netlify**, or **Cloudflare Pages** (`public/_headers` and `public/_redirects` included), and add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_WEB3FORMS_ACCESS_KEY` in your hosting provider's environment settings.
