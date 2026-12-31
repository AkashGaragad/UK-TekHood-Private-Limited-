import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  BUSINESS_DIVISIONS,
  COMPANY,
  DELIVERY_PROCESS,
  ERP_SUITES,
  INDUSTRIES,
  KARNATAKA_HUBS,
  OPEN_ROLES,
  SAAS_APP_SOLUTIONS,
  TECH_ECOSYSTEM,
  WHY_CHOOSE_PILLARS,
} from '../data/company';
import { PRODUCTS } from '../data/products';
import { CASE_STUDIES } from '../data/caseStudies';
import { INSIGHTS } from '../data/insights';
import {
  checkSubmissionRateLimit,
  isAuthorizedActor,
  isValidRole,
  recordSubmissionAttempt,
  sanitizeInternalPath,
  sanitizeSafeUrl,
  sanitizeText,
  slugify,
  validateEmail,
  validatePasswordStrength,
} from '../utils/adminSecurity';
import {
  createEphemeralSupabase,
  getSupabase,
  isSupabaseConfigured,
} from '../lib/supabaseClient';
import {
  fetchProtectedAdminSnapshot,
  fetchPublicSnapshot,
  mappers,
  seedDatabaseFromState,
  submitPublicApplicationRemote,
  submitPublicEnquiryRemote,
} from '../lib/supabaseSync';

const CMS_STORAGE_KEY = 'uk_tekhood_cms_v1';
const CMS_SCHEMA_VERSION = 1;

function createSeedState() {
  const rentServe = PRODUCTS.find((p) => p.slug === 'uk-rentserve');
  const tekGrid = PRODUCTS.find((p) => p.slug === 'tekgrid-commerce');
  const tekFlow = PRODUCTS.find((p) => p.slug === 'tekflow-ops');

  const services = [
    {
      id: 'svc-website-dev',
      number: '01',
      title: 'Website Development',
      tag: 'Web Engineering',
      category: 'Website Development',
      summary:
        'Custom corporate websites, e-commerce storefronts, booking portals, and fast SEO-optimized web applications engineered for conversion.',
      highlights: ['Responsive UI & Fast Performance', 'E-Commerce & Payment Gateways', 'SEO & Custom Admin CMS'],
      pricingModel: 'Fixed Scope / Milestone',
      active: true,
    },
    {
      id: 'svc-mobile-dev',
      number: '02',
      title: 'Mobile Application Development',
      tag: 'Android & iOS',
      category: 'Mobile Application Development',
      summary:
        'Native and cross-platform Android & iOS mobile apps for customer booking, marketplaces, healthcare queues, and field operations.',
      highlights: ['Android & iOS Cross-Platform', 'Offline-Resilient Field Sync', 'Push Alerts & Store Release'],
      pricingModel: 'Fixed Scope / Retainer',
      active: true,
    },
    {
      id: 'svc-erp-dev',
      number: '03',
      title: 'ERPs Development',
      tag: 'Enterprise ERP',
      category: 'ERPs Development',
      summary:
        'Tailored ERP suites for Jewellery, Retail, Hospitals, Schools, Hotels, and GST Billing, Inventory & Multi-Branch Accounting.',
      highlights: ['GST Invoicing & POS Billing', 'Multi-Branch Inventory Sync', 'Role-Based Access Control'],
      pricingModel: 'Subscription / Custom',
      active: true,
    },
    {
      id: 'svc-saas-dev',
      number: '04',
      title: 'SaaS Application Development',
      tag: 'Multi-Tenant SaaS',
      category: 'SaaS Application Development',
      summary:
        'Multi-tenant cloud software with tenant isolation, subscription billing engines, role-based access control, and real-time analytics.',
      highlights: ['Multi-Tenant Architecture & RLS', 'Subscription & Usage Metering', 'Scalable Cloud APIs'],
      pricingModel: 'Dedicated Pod / Retainer',
      active: true,
    },
    ...ERP_SUITES.map((s, idx) => ({
      ...s,
      number: String(idx + 5).padStart(2, '0'),
      category: 'ERP Suite',
      pricingModel: 'Subscription / Custom',
      active: true,
    })),
  ];

  const saasProducts = [
    ...(tekFlow ? [{ ...tekFlow, pricingTier: 'Per-Seat + Org Tier', active: true }] : []),
    {
      slug: 'uk-campus-clinic-suite',
      name: 'UK Campus & Clinic Cloud',
      subtitle: 'Unified Institutional & Healthcare SaaS Portal',
      status: 'In Beta',
      statusTone: 'upcoming',
      division: 'SaaS Products',
      logoPath: null,
      tagline:
        'Role-gated cloud SaaS for Karnataka schools, colleges, and specialty clinics with parent/patient mobile companions.',
      overview:
        'UK Campus & Clinic Cloud delivers modular admissions, fee/appointment scheduling, digital receipts, and WhatsApp/SMS status alerts from one resilient multi-tenant cloud workspace.',
      targetAudience: [
        'Independent schools, PU colleges, and coaching institutes',
        'Multi-doctor specialty clinics and diagnostic centers',
      ],
      businessBenefits: [
        'Launch branded web and mobile portals in days without custom infrastructure',
        'Automated fee installment reminders and appointment queue tokens',
      ],
      features: [
        {
          title: 'Multi-Branch Academic & Clinic Console',
          detail: 'Centralized administration across campuses or clinic branches with strict role permissions.',
        },
        {
          title: 'Automated Billing & Digital Receipts',
          detail: 'Instant GST-ready receipts, pending dues tracking, and reconciliation exports.',
        },
      ],
      demoPresets: [
        {
          id: 'campus-ops',
          tab: 'Campus Console',
          location: 'Dharwad & Mysuru Tenants',
          category: 'Institutional Operations',
          sampleItems: [
            { title: 'Term II Fee Ledger Sync — 1,240 Students', meta: '98.4% Digital Receipted · Auto-Reconciled', tag: 'Synced' },
            { title: 'Morning OPD Queue — Specialty Clinic', meta: '42 Tokens Active · Avg Wait 11m', tag: 'Live' },
          ],
        },
      ],
      links: {
        website: null,
        websiteLabel: 'Request SaaS Tenant Demo',
        enquiryContext: 'UK Campus & Clinic Cloud Demo',
      },
      pricingTier: '₹2,999 / month starter',
      active: true,
    },
  ];

  const digitalPlatforms = [
    ...(rentServe ? [{ ...rentServe, region: 'North Karnataka', active: true }] : []),
    ...(tekGrid ? [{ ...tekGrid, region: 'Pan-India B2B', active: true }] : []),
  ];

  const caseStudies = CASE_STUDIES.map((cs, idx) => ({
    ...cs,
    id: cs.slug,
    status: 'published',
    featured: idx < 2,
  }));

  const insights = [
    ...INSIGHTS.map((post) => ({
      ...post,
      id: post.slug,
      kind: 'blog',
      status: 'published',
      pinned: false,
    })),
    {
      id: 'uk-rentserve-belagavi-kalaburagi-expansion',
      slug: 'uk-rentserve-belagavi-kalaburagi-expansion',
      kind: 'announcement',
      category: 'Company Announcement',
      date: 'December 2026',
      readTime: '3 min read',
      title: 'UK RentServe Expands Verified Partner Onboarding Across Belagavi & Kalaburagi',
      excerpt:
        'Following strong adoption in Hubballi–Dharwad, UK TekHood Pvt Ltd opens verified landlord and service-technician onboarding desks across Belagavi and Kalaburagi.',
      author: 'UK TekHood Executive Desk',
      status: 'published',
      pinned: true,
      content: [
        'UK TekHood Pvt Ltd is expanding the regional footprint of our flagship digital platform, UK RentServe, into Belagavi and Kalaburagi commercial corridors.',
        'Property owners, residential societies, and certified maintenance technicians in both cities can now complete KYC verification and publish transparent listings with local Karnataka support.',
        'This milestone reinforces our commitment to building dependable, regionally calibrated digital infrastructure beyond metro markets.',
      ],
    },
    {
      id: 'tekflow-ops-controlled-beta-2026',
      slug: 'tekflow-ops-controlled-beta-2026',
      kind: 'announcement',
      category: 'Product Release',
      date: 'November 2026',
      readTime: '4 min read',
      title: 'TekFlow Ops Enters Controlled Beta for Karnataka Multi-Branch Field Teams',
      excerpt:
        'Enterprise maintenance and AMC partners can now apply for early multi-tenant workspace access to standardize SLA tracking and offline field checklists.',
      author: 'UK TekHood SaaS Engineering',
      status: 'published',
      pinned: false,
      content: [
        'Our multi-tenant field operations suite, TekFlow Ops, has entered controlled beta with regional facility management and industrial servicing teams.',
        'Early adopters receive dedicated tenant onboarding, offline-first technician checklists, and exportable monthly SLA audit ledgers.',
      ],
    },
  ];

  const careers = OPEN_ROLES.map((role) => ({
    ...role,
    status: 'open',
    experience: '2–5 Years',
    postedDate: '2026-12-10',
  }));

  const jobApplications = [
    {
      id: 'APP-4091',
      roleTitle: 'Senior Frontend & Motion Engineer',
      name: 'Siddharth Joshi',
      email: 'siddharth.j@example.com',
      portfolio: 'https://github.com/siddharth-ui',
      note: '5 years building React design systems, Tailwind apps, and GSAP scroll experiences.',
      status: 'Shortlisted',
      submittedAt: '2026-12-27T10:15:00.000Z',
    },
    {
      id: 'APP-4092',
      roleTitle: 'Backend Systems Engineer (ERP & SaaS)',
      name: 'Meghana Hegde',
      email: 'meghana.hegde@example.com',
      portfolio: 'https://github.com/meghana-pg',
      note: 'PostgreSQL RLS multi-tenancy and GST invoicing API experience in FastAPI & Node.',
      status: 'New',
      submittedAt: '2026-12-29T14:40:00.000Z',
    },
  ];

  const enquiries = [
    {
      id: 'UKT-842190',
      fullName: 'Vikramaditya Nadkarni',
      workEmail: 'vikram@nadkarnijewellers.in',
      organization: 'Nadkarni Heritage Jewellers',
      division: 'IT Services',
      projectScope: 'Looking to deploy Jewellery & Clothing Shop ERP across 3 Hubballi and Belagavi showrooms with HUID weight billing.',
      status: 'In Review',
      priority: 'High',
      notes: 'Requested live counter billing walkthrough on Friday.',
      createdAt: '2026-12-28T09:30:00.000Z',
    },
    {
      id: 'UKT-842214',
      fullName: 'Dr. Sneha Angadi',
      workEmail: 'admin@angadiclinic.org',
      organization: 'Angadi Multispecialty Clinic',
      division: 'SaaS Products',
      projectScope: 'Interested in Hospital & Pharmacy ERP plus doctor appointment booking app for Dharwad branch.',
      status: 'New',
      priority: 'High',
      notes: '',
      createdAt: '2026-12-29T11:20:00.000Z',
    },
    {
      id: 'UKT-842245',
      fullName: 'Prashant Hosamani',
      workEmail: 'prashant@northkproperties.in',
      organization: 'NorthK Commercial Spaces',
      division: 'UK RentServe',
      projectScope: 'Partnership inquiry for onboarding 45 verified commercial office leases onto UK RentServe.',
      status: 'Responded',
      priority: 'Normal',
      notes: 'KYC onboarding deck shared via email.',
      createdAt: '2026-12-29T16:45:00.000Z',
    },
    {
      id: 'UKT-842289',
      fullName: 'Ananya Deshmukh',
      workEmail: 'ananya@shreedistributors.co.in',
      organization: 'Shree Wholesale Distributors',
      division: 'TekFlow Ops',
      projectScope: 'Evaluating TekFlow Ops beta for 18 field maintenance technicians handling AMC SLAs.',
      status: 'New',
      priority: 'Normal',
      notes: '',
      createdAt: '2026-12-30T08:10:00.000Z',
    },
  ];

  const leads = [
    {
      id: 'LEAD-201',
      company: 'Nadkarni Heritage Jewellers',
      contactName: 'Vikramaditya Nadkarni',
      email: 'vikram@nadkarnijewellers.in',
      phone: '+91 98450 11223',
      division: 'IT Services',
      stage: 'Proposal Sent',
      estimatedValueInr: 450000,
      owner: 'Aarav Deshpande',
      followUpDate: '2027-01-04',
      sourceEnquiryId: 'UKT-842190',
      notes: '3-branch Jewellery ERP + GST accounting migration.',
      updatedAt: '2026-12-29T12:00:00.000Z',
    },
    {
      id: 'LEAD-202',
      company: 'KLE Regional Retail Co-op',
      contactName: 'Basavaraj Patil',
      email: 'b.patil@kleretail.in',
      phone: '+91 94481 77890',
      division: 'IT Services',
      stage: 'Negotiation',
      estimatedValueInr: 720000,
      owner: 'Rohan Kulkarni',
      followUpDate: '2027-01-02',
      sourceEnquiryId: '',
      notes: 'Supermarket POS + multi-counter sync across 6 stores.',
      updatedAt: '2026-12-28T15:30:00.000Z',
    },
    {
      id: 'LEAD-203',
      company: 'NorthK Commercial Spaces',
      contactName: 'Prashant Hosamani',
      email: 'prashant@northkproperties.in',
      phone: '+91 99001 33445',
      division: 'Digital Platforms',
      stage: 'Qualified',
      estimatedValueInr: 280000,
      owner: 'Kavya Patil',
      followUpDate: '2027-01-06',
      sourceEnquiryId: 'UKT-842245',
      notes: 'Verified commercial landlord tier on UK RentServe.',
      updatedAt: '2026-12-29T17:15:00.000Z',
    },
    {
      id: 'LEAD-204',
      company: 'Malnad Agro Logistics',
      contactName: 'Harish Gowda',
      email: 'harish@malnadagro.com',
      phone: '+91 97312 88901',
      division: 'SaaS Products',
      stage: 'Won',
      estimatedValueInr: 540000,
      owner: 'Aarav Deshpande',
      followUpDate: '2027-01-10',
      sourceEnquiryId: '',
      notes: 'Annual TekFlow Ops pilot contract signed.',
      updatedAt: '2026-12-26T11:00:00.000Z',
    },
  ];

  const media = [
    {
      id: 'med-hero-sunrise',
      name: 'Atmospheric Hero Backdrop',
      url: '/images/hero-mountain-sunrise.jpg',
      storagePath: '',
      alt: 'Atmospheric landscape sunrise backdrop',
      category: 'Product Visual',
      mimeType: 'image/jpeg',
      sizeLabel: 'Local Public Asset',
      usage: 'Home, Services, Products, Blog & Contact Heroes',
      createdAt: '2026-12-01T00:00:00.000Z',
    },
    {
      id: 'med-about-office',
      name: 'About Us Office Dusk Banner',
      url: '/images/about-office-dusk.jpg',
      storagePath: '',
      alt: 'Modern corporate engineering workspace at dusk',
      category: 'Product Visual',
      mimeType: 'image/jpeg',
      sizeLabel: 'Local Public Asset',
      usage: 'About Us Page Hero Banner',
      createdAt: '2026-12-01T00:00:00.000Z',
    },
    {
      id: 'med-careers-team',
      name: 'Careers Team Collaboration Banner',
      url: '/images/careers-team-collab.jpg',
      storagePath: '',
      alt: 'Engineering and design team collaborating',
      category: 'Product Visual',
      mimeType: 'image/jpeg',
      sizeLabel: 'Local Public Asset',
      usage: 'Careers Page Hero Banner',
      createdAt: '2026-12-01T00:00:00.000Z',
    },
    {
      id: 'med-tekhood-logo-official',
      name: 'UK TekHood Official Artwork Logo',
      url: '/images/uk-tekhood-logo-official.jpg',
      storagePath: '',
      alt: 'UK TekHood Private Limited Official Artwork Logo',
      category: 'Brand Logo',
      mimeType: 'image/jpeg',
      sizeLabel: 'Local Public Asset',
      usage: 'Official Brand Badge & Open Graph Default',
      createdAt: '2026-12-01T00:00:00.000Z',
    },
    {
      id: 'med-tekhood-logo',
      name: 'UK TekHood Official Emblem',
      url: '/images/uk-tekhood-logo.jpg',
      storagePath: '',
      alt: 'UK TekHood Private Limited Official Emblem',
      category: 'Brand Logo',
      mimeType: 'image/jpeg',
      sizeLabel: 'Local Public Asset',
      usage: 'About Badge, Favicon & Brand Showcase',
      createdAt: '2026-12-01T00:00:00.000Z',
    },
    {
      id: 'med-tekhood-mark',
      name: 'UK TekHood Crest Mark',
      url: '/images/uk-tekhood-mark.png',
      storagePath: '',
      alt: 'UK TekHood Logo Mark',
      category: 'Brand Logo',
      mimeType: 'image/png',
      sizeLabel: 'Local Public Asset',
      usage: 'Navbar & Footer Primary Lockup',
      createdAt: '2026-12-01T00:00:00.000Z',
    },
    {
      id: 'med-rentserve-logo',
      name: 'UK RentServe Platform Logo',
      url: '/images/uk-rentserve-logo.png',
      storagePath: '',
      alt: 'UK RentServe — North Karnataka logo',
      category: 'Product Visual',
      mimeType: 'image/png',
      sizeLabel: 'Local Public Asset',
      usage: 'Products, Digital Platforms & Mockup Card',
      createdAt: '2026-12-01T00:00:00.000Z',
    },
    {
      id: 'med-blog-product',
      name: 'Blog Cover — Product Engineering',
      url: '/images/blog-product-dev.jpg',
      storagePath: '',
      alt: 'Software product development lifecycle visual',
      category: 'Blog / Case Study',
      mimeType: 'image/jpeg',
      sizeLabel: 'Local Public Asset',
      usage: 'Insights & Home Journal Card 1',
      createdAt: '2026-12-01T00:00:00.000Z',
    },
    {
      id: 'med-blog-network',
      name: 'Blog Cover — Cloud & Networking',
      url: '/images/blog-networking.jpg',
      storagePath: '',
      alt: 'Distributed cloud and network architecture',
      category: 'Blog / Case Study',
      mimeType: 'image/jpeg',
      sizeLabel: 'Local Public Asset',
      usage: 'Insights & Home Journal Card 2',
      createdAt: '2026-12-01T00:00:00.000Z',
    },
    {
      id: 'med-blog-startup',
      name: 'Blog Cover — Engineering Team',
      url: '/images/blog-startup-team.jpg',
      storagePath: '',
      alt: 'Collaborative startup engineering workshop',
      category: 'Blog / Case Study',
      mimeType: 'image/jpeg',
      sizeLabel: 'Local Public Asset',
      usage: 'Insights & Home Journal Card 3',
      createdAt: '2026-12-01T00:00:00.000Z',
    },
  ];

  const seoMetadata = [
    {
      path: '/',
      label: 'Home Page',
      title: 'Building Practical Technology for a Connected World',
      description: `${COMPANY.legalName} (${COMPANY.region}) — Website Development, Mobile Application Development, ERPs Development, and SaaS Application Development, plus digital products like UK RentServe.`,
      keywords: 'UK TekHood, Website Development, Mobile Application Development, ERPs Development, SaaS Application Development, UK RentServe',
      ogImage: '/images/uk-tekhood-logo-official.jpg',
      robots: 'index, follow',
      updatedAt: '2026-12-31',
    },
    {
      path: '/about',
      label: 'About Us',
      title: 'About Us',
      description:
        'Learn about UK TekHood Private Limited — engineering Website Development, Mobile Application Development, ERPs Development, and SaaS Application Development.',
      keywords: 'About UK TekHood, Karnataka technology network, Hubballi Bengaluru software',
      ogImage: '/images/uk-tekhood-logo-official.jpg',
      robots: 'index, follow',
      updatedAt: '2026-12-31',
    },
    {
      path: '/it-services',
      label: 'ERPs Development',
      title: 'ERPs Development & Industry Suites',
      description:
        'Custom ERPs development, Jewellery, Hospital, School, Supermarket, and Hotel ERP suites across Karnataka by UK TekHood Private Limited.',
      keywords: 'ERPs Development, Jewellery ERP, Hospital ERP, School ERP, Supermarket POS',
      ogImage: '/images/uk-tekhood-logo-official.jpg',
      robots: 'index, follow',
      updatedAt: '2026-12-31',
    },
    {
      path: '/saas-products',
      label: 'SaaS Application Development',
      title: 'SaaS Application Development',
      description:
        'Multi-tenant SaaS application development, subscription billing engines, RBAC identity systems, and cloud software from UK TekHood Private Limited.',
      keywords: 'SaaS Application Development, Multi-tenant SaaS, TekFlow Ops, B2B SaaS Karnataka',
      ogImage: '/images/uk-tekhood-logo-official.jpg',
      robots: 'index, follow',
      updatedAt: '2026-12-31',
    },
    {
      path: '/digital-platforms',
      label: 'Digital Platforms',
      title: 'Digital Platforms & Marketplaces',
      description:
        'Two-sided service marketplaces, regional commerce networks, and verified platform infrastructure built by UK TekHood Pvt Ltd.',
      keywords: 'UK RentServe, digital marketplaces, regional rental platform, North Karnataka',
      ogImage: '/images/uk-rentserve-logo.png',
      robots: 'index, follow',
      updatedAt: '2026-12-28',
    },
    {
      path: '/products',
      label: 'Products Ecosystem',
      title: 'Products Ecosystem',
      description:
        'Explore UK TekHood Pvt Ltd’s product portfolio—featuring our live production platform UK RentServe alongside upcoming SaaS and commerce systems.',
      keywords: 'UK RentServe, TekFlow Ops, TekGrid Commerce Core',
      ogImage: '/images/uk-rentserve-logo.png',
      robots: 'index, follow',
      updatedAt: '2026-12-28',
    },
    {
      path: '/case-studies',
      label: 'Case Studies',
      title: 'Case Studies',
      description:
        'Architectural case studies across UK TekHood Pvt Ltd’s Digital Platforms, SaaS Products, IT Services, and Cloud Systems divisions.',
      keywords: 'software architecture case studies, cloud migration, PWA offline sync',
      ogImage: '/images/uk-tekhood-logo.jpg',
      robots: 'index, follow',
      updatedAt: '2026-12-28',
    },
    {
      path: '/insights',
      label: 'Insights & Announcements',
      title: 'Insights, Blogs & Announcements',
      description:
        'Engineering essays, SaaS architecture deep-dives, company announcements, and digital platform perspectives from UK TekHood Pvt Ltd.',
      keywords: 'UK TekHood blog, company announcements, engineering journal',
      ogImage: '/images/uk-tekhood-logo.jpg',
      robots: 'index, follow',
      updatedAt: '2026-12-28',
    },
    {
      path: '/careers',
      label: 'Careers',
      title: 'Careers',
      description:
        'Build enterprise IT systems, SaaS suites, and regional digital platforms with UK TekHood Pvt Ltd.',
      keywords: 'UK TekHood careers, software engineering jobs Hubballi Karnataka',
      ogImage: '/images/uk-tekhood-logo.jpg',
      robots: 'index, follow',
      updatedAt: '2026-12-28',
    },
    {
      path: '/contact',
      label: 'Contact & Enquiry',
      title: 'Contact Us',
      description:
        'Contact UK TekHood Pvt Ltd (Karnataka, India) for ERP Suites, IT Services, SaaS Products, Mobile Apps, or UK RentServe partnerships.',
      keywords: 'contact UK TekHood, ERP demo Karnataka, business enquiry',
      ogImage: '/images/uk-tekhood-logo.jpg',
      robots: 'index, follow',
      updatedAt: '2026-12-28',
    },
    {
      path: '/legal',
      label: 'Legal & Privacy',
      title: 'Privacy Policy & Terms of Service',
      description: 'Corporate privacy policy, data handling standards, and terms of service for UK TekHood Pvt Ltd.',
      keywords: 'privacy policy, terms of service, DPDP compliance',
      ogImage: '/images/uk-tekhood-logo.jpg',
      robots: 'index, follow',
      updatedAt: '2026-12-28',
    },
  ];

  const websiteContent = {
    company: { ...COMPANY },
    hero: {
      badgeLocation: 'Karnataka, India',
      headlineLine1: 'Smart Software.',
      headlineLine2: 'Smarter Business.',
      primaryCtaLabel: 'Explore Business Solutions',
      secondaryCtaLabel: 'Visit UK RentServe',
    },
    announcementBanner: {
      enabled: true,
      badge: 'Announcement',
      text: 'UK RentServe expands verified partner onboarding across Belagavi & Kalaburagi.',
      linkPath: '/insights/uk-rentserve-belagavi-kalaburagi-expansion',
      linkLabel: 'Read Announcement',
    },
    vision: {
      title: 'Our Vision',
      body: 'To establish UK TekHood Pvt Ltd as Karnataka’s benchmark enterprise technology company—building dependable ERP suites, SaaS products, and regional digital platforms that empower businesses across India.',
    },
    mission: {
      title: 'Our Mission',
      body: 'To engineer clean, affordable, and secure software with bilingual usability and responsive local technical support—turning everyday business operations into scalable digital systems.',
    },
    calloutBanner: {
      kannadaLine: 'ಇಂದೇ ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ! — Let’s Build Your Digital Future!',
      headline: 'Digitize Your Business. Simplify Your Operations. Accelerate Your Growth.',
      ctaLabel: 'Request a Live Demo',
    },
    karnatakaHubs: KARNATAKA_HUBS.map((h) => ({ ...h })),
    whyChoosePillars: WHY_CHOOSE_PILLARS.map((w) => ({ ...w })),
    businessDivisions: BUSINESS_DIVISIONS.map((d) => ({ ...d })),
    saasAppSolutions: SAAS_APP_SOLUTIONS.map((s) => ({ ...s })),
    industries: INDUSTRIES.map((i) => ({ ...i })),
    deliveryProcess: DELIVERY_PROCESS.map((p) => ({ ...p })),
    techEcosystem: TECH_ECOSYSTEM.map((t) => ({ ...t })),
    faqs: [
      {
        id: 'services-offered',
        category: 'Services',
        question: 'What core software services does UK TekHood Private Limited provide?',
        answer:
          'We focus on four core engineering services: Website Development (corporate sites, portals & e-commerce), Mobile Application Development (Android & iOS apps), ERPs Development (custom & industry ERP suites), and SaaS Application Development (multi-tenant cloud platforms). We also build and operate our own products like UK RentServe.',
      },
      {
        id: 'erp-customization',
        category: 'ERPs & SaaS',
        question: 'Can you customize ERP software for our exact GST billing and store workflows?',
        answer:
          'Yes. Whether you run a Jewellery showroom, Retail/Supermarket, Hospital/Pharmacy, School/College, or Hotel/Restaurant, we tailor GST invoicing, barcode/HUID billing, multi-branch inventory sync, and role-based reports to match your real operations.',
      },
      {
        id: 'mobile-platforms',
        category: 'Services',
        question: 'Do you build both Android and iOS mobile applications?',
        answer:
          'Yes. We engineer native and cross-platform Android and iOS mobile apps—covering customer booking apps, e-commerce apps, companion portals, offline-resilient field workforce apps, and full Google Play & Apple App Store publishing.',
      },
      {
        id: 'saas-security',
        category: 'ERPs & SaaS',
        question: 'How do you handle tenant isolation and data security in SaaS applications?',
        answer:
          'Our SaaS architectures use strict database-level tenant isolation (such as PostgreSQL Row-Level Security), role-based access control (RBAC), encrypted backups, input sanitization, and OWASP security best practices so each customer organization stays isolated.',
      },
      {
        id: 'delivery-timeline',
        category: 'Delivery & Support',
        question: 'How does your project process and delivery timeline work?',
        answer:
          'We follow a transparent four-stage approach—Discover, Plan, Build, and Grow. After discovery and architecture sign-off, engineering runs in predictable two-week sprints with live staging previews so you can test progress before launch.',
      },
      {
        id: 'pricing-models',
        category: 'Delivery & Support',
        question: 'Do you offer flexible pricing or subscription options?',
        answer:
          'Yes. Depending on your project, we support fixed-scope milestone delivery for websites and mobile apps, monthly/annual SaaS subscriptions for ready ERP modules, or dedicated engineering pods for ongoing product growth.',
      },
      {
        id: 'uk-rentserve',
        category: 'Services',
        question: 'What is UK RentServe and how does it relate to UK TekHood?',
        answer:
          'UK RentServe is UK TekHood Private Limited’s live flagship digital platform built for North Karnataka and growing urban hubs—uniting verified PG/room rentals, rental cabs, and trusted local daily services in one platform.',
      },
    ],
    siteImages: {
      heroBanner: '/images/hero-mountain-sunrise.jpg',
      impactBanner: '/images/hero-mountain-sunrise.jpg',
      aboutHeroBanner: '/images/about-office-dusk.jpg',
      careersHeroBanner: '/images/careers-team-collab.jpg',
      servicesHeroBanner: '/images/hero-mountain-sunrise.jpg',
      productsHeroBanner: '/images/hero-mountain-sunrise.jpg',
      blogHeroBanner: '/images/hero-mountain-sunrise.jpg',
      contactHeroBanner: '/images/hero-mountain-sunrise.jpg',
      officialLogoBadge: '/images/uk-tekhood-logo-official.jpg',
      rentServeLogo: '/images/uk-rentserve-logo.png',
      blogCover1: '/images/blog-product-dev.jpg',
      blogCover2: '/images/blog-networking.jpg',
      blogCover3: '/images/blog-startup-team.jpg',
    },
  };

  const auditLog = [
    {
      id: 'AUD-1001',
      timestamp: '2026-12-30T08:00:00.000Z',
      actorEmail: 'admin@uktekhood.in',
      actorRole: 'super_admin',
      action: 'SYSTEM_INIT',
      module: 'security-audit',
      summary: 'Initialized dynamic CMS registry with verified UK TekHood corporate baseline.',
    },
    {
      id: 'AUD-1002',
      timestamp: '2026-12-30T09:15:00.000Z',
      actorEmail: 'editor@uktekhood.in',
      actorRole: 'content_editor',
      action: 'PUBLISH',
      module: 'blogs-announcements',
      summary: 'Pinned announcement: UK RentServe Expands Verified Partner Onboarding Across Belagavi & Kalaburagi.',
    },
  ];

  return {
    schemaVersion: CMS_SCHEMA_VERSION,
    services,
    saasProducts,
    digitalPlatforms,
    caseStudies,
    insights,
    careers,
    jobApplications,
    enquiries,
    leads,
    media,
    seoMetadata,
    websiteContent,
    auditLog,
  };
}

function sanitizePublicCachePayload(parsed, seed) {
  const safeBanner = {
    ...seed.websiteContent.announcementBanner,
    ...(parsed.websiteContent?.announcementBanner || {}),
    linkPath: sanitizeInternalPath(
      parsed.websiteContent?.announcementBanner?.linkPath,
      seed.websiteContent.announcementBanner.linkPath
    ),
  };

  const sanitizeProductList = (list, fallback) =>
    Array.isArray(list)
      ? list.map((p) => ({
          ...p,
          logoPath: sanitizeSafeUrl(p?.logoPath, { allowDataImage: true }) || null,
          links: {
            ...(p?.links || {}),
            website: sanitizeSafeUrl(p?.links?.website) || null,
          },
        }))
      : fallback;

  const sanitizeMediaList = (list, fallback) =>
    Array.isArray(list)
      ? list
          .map((m) => ({
            ...m,
            url: sanitizeSafeUrl(m?.url, { allowDataImage: true }),
          }))
          .filter((m) => Boolean(m.url))
      : fallback;

  const sanitizeSeoList = (list, fallback) =>
    Array.isArray(list)
      ? list.map((s) => ({
          ...s,
          path: sanitizeInternalPath(s?.path, '/'),
          ogImage:
            sanitizeSafeUrl(s?.ogImage, { allowDataImage: true }) || '/images/uk-tekhood-logo.jpg',
        }))
      : fallback;

  const sanitizeSiteImages = (rawImgs, fallback) => {
    const out = { ...fallback };
    if (rawImgs && typeof rawImgs === 'object') {
      for (const key of Object.keys(fallback)) {
        const clean = sanitizeSafeUrl(rawImgs[key], { allowDataImage: true });
        if (clean) out[key] = clean;
      }
    }
    return out;
  };

  const cachedMedia = sanitizeMediaList(parsed.media, seed.media);
  const existingMediaIds = new Set(cachedMedia.map((m) => m.id));
  const mergedMedia = parsed.websiteContent?.siteImages
    ? cachedMedia
    : [...cachedMedia, ...seed.media.filter((m) => !existingMediaIds.has(m.id))];

  return {
    ...seed,
    services: Array.isArray(parsed.services) ? parsed.services : seed.services,
    saasProducts: sanitizeProductList(parsed.saasProducts, seed.saasProducts),
    digitalPlatforms: sanitizeProductList(parsed.digitalPlatforms, seed.digitalPlatforms),
    caseStudies: Array.isArray(parsed.caseStudies) ? parsed.caseStudies : seed.caseStudies,
    insights: Array.isArray(parsed.insights) ? parsed.insights : seed.insights,
    careers: Array.isArray(parsed.careers) ? parsed.careers : seed.careers,
    media: mergedMedia,
    seoMetadata: sanitizeSeoList(parsed.seoMetadata, seed.seoMetadata),
    // Never load sensitive PII (enquiries, leads, jobApplications, auditLog) from localStorage
    enquiries: isSupabaseConfigured ? [] : seed.enquiries,
    leads: isSupabaseConfigured ? [] : seed.leads,
    jobApplications: isSupabaseConfigured ? [] : seed.jobApplications,
    auditLog: isSupabaseConfigured ? [] : seed.auditLog,
    websiteContent: {
      ...seed.websiteContent,
      ...(parsed.websiteContent || {}),
      company: {
        ...seed.websiteContent.company,
        ...(parsed.websiteContent?.company || {}),
      },
      hero: {
        ...seed.websiteContent.hero,
        ...(parsed.websiteContent?.hero || {}),
      },
      announcementBanner: safeBanner,
      vision: {
        ...seed.websiteContent.vision,
        ...(parsed.websiteContent?.vision || {}),
      },
      mission: {
        ...seed.websiteContent.mission,
        ...(parsed.websiteContent?.mission || {}),
      },
      calloutBanner: {
        ...seed.websiteContent.calloutBanner,
        ...(parsed.websiteContent?.calloutBanner || {}),
      },
      faqs:
        Array.isArray(parsed.websiteContent?.faqs) && parsed.websiteContent.faqs.length > 0
          ? parsed.websiteContent.faqs
          : seed.websiteContent.faqs,
      siteImages: sanitizeSiteImages(parsed.websiteContent?.siteImages, seed.websiteContent.siteImages),
    },
  };
}

function loadInitialState() {
  const seed = createSeedState();
  // When Supabase is configured, keep PII collections empty until verified admin login
  const baseline = isSupabaseConfigured
    ? { ...seed, enquiries: [], leads: [], jobApplications: [], auditLog: [] }
    : seed;
  try {
    const raw = localStorage.getItem(CMS_STORAGE_KEY);
    if (!raw) return baseline;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.schemaVersion !== CMS_SCHEMA_VERSION) {
      return baseline;
    }
    return sanitizePublicCachePayload(parsed, baseline);
  } catch {
    return baseline;
  }
}

const SiteDataContext = createContext(null);

export function SiteDataProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [dbStatus, setDbStatus] = useState(isSupabaseConfigured ? 'checking' : 'offline');
  const [dbError, setDbError] = useState('');
  const [adminProfiles, setAdminProfiles] = useState([]);
  const [adminInvites, setAdminInvites] = useState([]);

  useEffect(() => {
    try {
      // Persist ONLY non-sensitive public CMS content to localStorage (never PII/CRM/audit logs)
      const publicSnapshot = {
        schemaVersion: state.schemaVersion,
        services: state.services,
        saasProducts: state.saasProducts,
        digitalPlatforms: state.digitalPlatforms,
        caseStudies: state.caseStudies,
        insights: state.insights,
        careers: state.careers,
        media: state.media,
        seoMetadata: state.seoMetadata,
        websiteContent: state.websiteContent,
      };
      localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(publicSnapshot));
    } catch {
      // Storage quota exceeded or unavailable; in-memory state remains active
    }
  }, [
    state.schemaVersion,
    state.services,
    state.saasProducts,
    state.digitalPlatforms,
    state.caseStudies,
    state.insights,
    state.careers,
    state.media,
    state.seoMetadata,
    state.websiteContent,
  ]);

  const clearProtectedAdminState = useCallback(() => {
    setState((prev) => ({
      ...prev,
      enquiries: isSupabaseConfigured ? [] : prev.enquiries,
      leads: isSupabaseConfigured ? [] : prev.leads,
      jobApplications: isSupabaseConfigured ? [] : prev.jobApplications,
      auditLog: isSupabaseConfigured ? [] : prev.auditLog,
    }));
    setAdminProfiles([]);
    setAdminInvites([]);
  }, []);

  const refreshFromSupabase = useCallback(async ({ includeProtected = false, role = 'super_admin' } = {}) => {
    if (!isSupabaseConfigured) {
      setDbStatus('offline');
      return;
    }
    try {
      const pub = await fetchPublicSnapshot();
      if (pub.status === 'schema_missing') {
        setDbStatus('schema_missing');
        setDbError(pub.error || 'Tables not found.');
        return;
      }
      if (pub.status === 'error') {
        setDbStatus('error');
        setDbError(pub.error || 'Could not reach Supabase.');
        return;
      }

      setDbError('');
      if (pub.status === 'connected_empty') {
        setDbStatus('connected_empty');
      } else if (pub.status === 'connected_seeded' && pub.data) {
        setDbStatus('connected_seeded');
        setState((prev) => ({
          ...prev,
          services: pub.data.services.length ? pub.data.services : prev.services,
          saasProducts: pub.data.saasProducts.length ? pub.data.saasProducts : prev.saasProducts,
          digitalPlatforms: pub.data.digitalPlatforms.length
            ? pub.data.digitalPlatforms
            : prev.digitalPlatforms,
          caseStudies: pub.data.caseStudies.length ? pub.data.caseStudies : prev.caseStudies,
          insights: pub.data.insights.length ? pub.data.insights : prev.insights,
          careers: pub.data.careers.length ? pub.data.careers : prev.careers,
          media: pub.data.media.length ? pub.data.media : prev.media,
          seoMetadata: pub.data.seoMetadata.length ? pub.data.seoMetadata : prev.seoMetadata,
          websiteContent: {
            ...prev.websiteContent,
            ...(pub.data.websiteContentPatch || {}),
          },
        }));
      }

      if (includeProtected && isValidRole(role)) {
        const priv = await fetchProtectedAdminSnapshot(role);
        if (priv) {
          setState((prev) => ({
            ...prev,
            services: priv.services && priv.services.length ? priv.services : prev.services,
            saasProducts:
              priv.saasProducts && priv.saasProducts.length ? priv.saasProducts : prev.saasProducts,
            digitalPlatforms:
              priv.digitalPlatforms && priv.digitalPlatforms.length
                ? priv.digitalPlatforms
                : prev.digitalPlatforms,
            caseStudies:
              priv.caseStudies && priv.caseStudies.length ? priv.caseStudies : prev.caseStudies,
            insights: priv.insights && priv.insights.length ? priv.insights : prev.insights,
            careers: priv.careers && priv.careers.length ? priv.careers : prev.careers,
            enquiries: priv.enquiries !== null ? priv.enquiries : [],
            leads: priv.leads !== null ? priv.leads : [],
            jobApplications: priv.jobApplications !== null ? priv.jobApplications : [],
            auditLog: priv.auditLog !== null ? priv.auditLog : [],
          }));
          setAdminProfiles(priv.adminProfiles || []);
          setAdminInvites(priv.adminInvites || []);
        }
      }
    } catch (err) {
      setDbStatus('error');
      setDbError(err?.message || 'Supabase sync error');
    }
  }, []);

  useEffect(() => {
    refreshFromSupabase({ includeProtected: false });
  }, [refreshFromSupabase]);

  const appendAudit = useCallback((prevLog, actor, action, module, summary) => {
    const entry = {
      id: `AUD-${Date.now().toString().slice(-6)}-${Math.random().toString(36).slice(2, 5)}`,
      timestamp: new Date().toISOString(),
      actorEmail: actor?.email || 'public-visitor',
      actorRole: actor?.role || 'public',
      action,
      module,
      summary: sanitizeText(summary, 300),
    };
    if (isSupabaseConfigured && actor?.authSource === 'supabase') {
      getSupabase()
        .then((client) => client?.from('audit_logs').insert(mappers.auditToRow(entry)))
        .catch(() => {});
    }
    return [entry, ...(prevLog || [])].slice(0, 150);
  }, []);

  const syncWrite = useCallback(
    (queryFn) => {
      if (!isSupabaseConfigured) return;
      getSupabase()
        .then((client) => {
          if (!client) return null;
          return queryFn(client);
        })
        .then((res) => {
          const error = res?.error;
          if (error && !isSchemaMissingErrorSafe(error)) {
            setDbError(error.message);
          }
        })
        .catch(() => {});
    },
    []
  );

  // Generic collection upserts/deletes (defense-in-depth RBAC enforced per module)
  const upsertService = useCallback(
    (item, actor) => {
      if (!isAuthorizedActor(actor, 'services')) return false;
      const id = item.id || `svc-${slugify(item.title)}`;
      const cleanItem = {
        ...item,
        id,
        title: sanitizeText(item.title, 140),
        tag: sanitizeText(item.tag, 60),
        summary: sanitizeText(item.summary, 600),
        highlights: Array.isArray(item.highlights)
          ? item.highlights.map((h) => sanitizeText(h, 140)).filter(Boolean)
          : [],
      };
      setState((prev) => {
        const exists = prev.services.some((s) => s.id === id);
        const services = exists
          ? prev.services.map((s) => (s.id === id ? cleanItem : s))
          : [...prev.services, cleanItem];
        if (actor?.authSource === 'supabase') {
          const idx = services.findIndex((s) => s.id === id);
          syncWrite((client) =>
            client.from('services').upsert(mappers.serviceToRow(cleanItem, Math.max(0, idx)))
          );
        }
        return {
          ...prev,
          services,
          auditLog: appendAudit(
            prev.auditLog,
            actor,
            exists ? 'UPDATE' : 'CREATE',
            'services',
            `${exists ? 'Updated' : 'Created'} service "${cleanItem.title}"`
          ),
        };
      });
    },
    [appendAudit, syncWrite]
  );

  const deleteService = useCallback(
    (id, actor) => {
      if (!isAuthorizedActor(actor, 'services')) return false;
      if (actor?.authSource === 'supabase') {
        syncWrite((client) => client.from('services').delete().eq('id', id));
      }
      setState((prev) => {
        const target = prev.services.find((s) => s.id === id);
        return {
          ...prev,
          services: prev.services.filter((s) => s.id !== id),
          auditLog: appendAudit(
            prev.auditLog,
            actor,
            'DELETE',
            'services',
            `Removed service "${target?.title || id}"`
          ),
        };
      });
    },
    [appendAudit, syncWrite]
  );

  const upsertProduct = useCallback(
    (collectionKey, item, actor) => {
      const moduleName = collectionKey === 'saasProducts' ? 'saas-products' : 'digital-platforms';
      if (!isAuthorizedActor(actor, moduleName)) return false;
      const slug = item.slug ? slugify(item.slug) : slugify(item.name);
      const catalogType = collectionKey === 'saasProducts' ? 'saas' : 'platform';
      const cleanItem = {
        ...item,
        slug,
        name: sanitizeText(item.name, 120),
        subtitle: sanitizeText(item.subtitle, 180),
        tagline: sanitizeText(item.tagline, 320),
        overview: sanitizeText(item.overview, 1400),
        logoPath: item.logoPath ? sanitizeSafeUrl(item.logoPath, { allowDataImage: true }) || null : null,
        links: {
          website: item.links?.website ? sanitizeSafeUrl(item.links.website) || null : null,
          websiteLabel: sanitizeText(item.links?.websiteLabel || 'Learn More', 80),
          enquiryContext: sanitizeText(item.links?.enquiryContext || `${item.name} Enquiry`, 120),
        },
      };
      if (actor?.authSource === 'supabase') {
        syncWrite((client) => client.from('products').upsert(mappers.productToRow(cleanItem, catalogType)));
      }
      setState((prev) => {
        const list = prev[collectionKey] || [];
        const exists = list.some((p) => p.slug === slug);
        const nextList = exists ? list.map((p) => (p.slug === slug ? cleanItem : p)) : [...list, cleanItem];
        const moduleName = collectionKey === 'saasProducts' ? 'saas-products' : 'digital-platforms';
        return {
          ...prev,
          [collectionKey]: nextList,
          auditLog: appendAudit(
            prev.auditLog,
            actor,
            exists ? 'UPDATE' : 'CREATE',
            moduleName,
            `${exists ? 'Updated' : 'Created'} ${collectionKey === 'saasProducts' ? 'SaaS product' : 'digital platform'} "${cleanItem.name}"`
          ),
        };
      });
    },
    [appendAudit, syncWrite]
  );

  const deleteProduct = useCallback(
    (collectionKey, slug, actor) => {
      const moduleName = collectionKey === 'saasProducts' ? 'saas-products' : 'digital-platforms';
      if (!isAuthorizedActor(actor, moduleName)) return false;
      if (actor?.authSource === 'supabase') {
        syncWrite((client) => client.from('products').delete().eq('slug', slug));
      }
      setState((prev) => {
        const list = prev[collectionKey] || [];
        const target = list.find((p) => p.slug === slug);
        const moduleName = collectionKey === 'saasProducts' ? 'saas-products' : 'digital-platforms';
        return {
          ...prev,
          [collectionKey]: list.filter((p) => p.slug !== slug),
          auditLog: appendAudit(
            prev.auditLog,
            actor,
            'DELETE',
            moduleName,
            `Removed "${target?.name || slug}"`
          ),
        };
      });
    },
    [appendAudit, syncWrite]
  );

  const upsertCaseStudy = useCallback(
    (item, actor) => {
      if (!isAuthorizedActor(actor, 'case-studies')) return false;
      const slug = item.slug ? slugify(item.slug) : slugify(item.title);
      const cleanItem = {
        ...item,
        id: slug,
        slug,
        title: sanitizeText(item.title, 180),
        summary: sanitizeText(item.summary, 600),
        challenge: sanitizeText(item.challenge, 800),
        solution: sanitizeText(item.solution, 800),
      };
      if (actor?.authSource === 'supabase') {
        syncWrite((client) => client.from('case_studies').upsert(mappers.caseStudyToRow(cleanItem)));
      }
      setState((prev) => {
        const exists = prev.caseStudies.some((c) => c.slug === slug);
        const caseStudies = exists
          ? prev.caseStudies.map((c) => (c.slug === slug ? cleanItem : c))
          : [cleanItem, ...prev.caseStudies];
        return {
          ...prev,
          caseStudies,
          auditLog: appendAudit(
            prev.auditLog,
            actor,
            exists ? 'UPDATE' : 'CREATE',
            'case-studies',
            `${exists ? 'Updated' : 'Published'} case study "${cleanItem.title}"`
          ),
        };
      });
    },
    [appendAudit, syncWrite]
  );

  const deleteCaseStudy = useCallback(
    (slug, actor) => {
      if (!isAuthorizedActor(actor, 'case-studies')) return false;
      if (actor?.authSource === 'supabase') {
        syncWrite((client) => client.from('case_studies').delete().eq('slug', slug));
      }
      setState((prev) => {
        const target = prev.caseStudies.find((c) => c.slug === slug);
        return {
          ...prev,
          caseStudies: prev.caseStudies.filter((c) => c.slug !== slug),
          auditLog: appendAudit(
            prev.auditLog,
            actor,
            'DELETE',
            'case-studies',
            `Removed case study "${target?.title || slug}"`
          ),
        };
      });
    },
    [appendAudit, syncWrite]
  );

  const upsertInsight = useCallback(
    (item, actor) => {
      if (!isAuthorizedActor(actor, 'blogs-announcements')) return false;
      const slug = item.slug ? slugify(item.slug) : slugify(item.title);
      const cleanItem = {
        ...item,
        id: slug,
        slug,
        title: sanitizeText(item.title, 200),
        excerpt: sanitizeText(item.excerpt, 500),
        author: sanitizeText(item.author || 'UK TekHood Editorial Desk', 100),
        content: Array.isArray(item.content)
          ? item.content.map((p) => sanitizeText(p, 2000)).filter(Boolean)
          : [],
      };
      if (actor?.authSource === 'supabase') {
        syncWrite((client) => client.from('insights').upsert(mappers.insightToRow(cleanItem)));
      }
      setState((prev) => {
        const exists = prev.insights.some((i) => i.slug === slug);
        const insights = exists
          ? prev.insights.map((i) => (i.slug === slug ? cleanItem : i))
          : [cleanItem, ...prev.insights];
        return {
          ...prev,
          insights,
          auditLog: appendAudit(
            prev.auditLog,
            actor,
            exists ? 'UPDATE' : 'CREATE',
            'blogs-announcements',
            `${exists ? 'Updated' : 'Created'} ${cleanItem.kind || 'blog'} "${cleanItem.title}"`
          ),
        };
      });
    },
    [appendAudit, syncWrite]
  );

  const deleteInsight = useCallback(
    (slug, actor) => {
      if (!isAuthorizedActor(actor, 'blogs-announcements')) return false;
      if (actor?.authSource === 'supabase') {
        syncWrite((client) => client.from('insights').delete().eq('slug', slug));
      }
      setState((prev) => {
        const target = prev.insights.find((i) => i.slug === slug);
        return {
          ...prev,
          insights: prev.insights.filter((i) => i.slug !== slug),
          auditLog: appendAudit(
            prev.auditLog,
            actor,
            'DELETE',
            'blogs-announcements',
            `Deleted post "${target?.title || slug}"`
          ),
        };
      });
    },
    [appendAudit, syncWrite]
  );

  const upsertCareer = useCallback(
    (item, actor) => {
      if (!isAuthorizedActor(actor, 'careers')) return false;
      const id = item.id || `role-${slugify(item.title)}`;
      const cleanItem = {
        ...item,
        id,
        title: sanitizeText(item.title, 140),
        summary: sanitizeText(item.summary, 600),
      };
      if (actor?.authSource === 'supabase') {
        syncWrite((client) => client.from('careers').upsert(mappers.careerToRow(cleanItem)));
      }
      setState((prev) => {
        const exists = prev.careers.some((c) => c.id === id);
        const careers = exists
          ? prev.careers.map((c) => (c.id === id ? cleanItem : c))
          : [cleanItem, ...prev.careers];
        return {
          ...prev,
          careers,
          auditLog: appendAudit(
            prev.auditLog,
            actor,
            exists ? 'UPDATE' : 'CREATE',
            'careers',
            `${exists ? 'Updated' : 'Created'} role "${cleanItem.title}"`
          ),
        };
      });
    },
    [appendAudit, syncWrite]
  );

  const deleteCareer = useCallback(
    (id, actor) => {
      if (!isAuthorizedActor(actor, 'careers')) return false;
      if (actor?.authSource === 'supabase') {
        syncWrite((client) => client.from('careers').delete().eq('id', id));
      }
      setState((prev) => {
        const target = prev.careers.find((c) => c.id === id);
        return {
          ...prev,
          careers: prev.careers.filter((c) => c.id !== id),
          auditLog: appendAudit(
            prev.auditLog,
            actor,
            'DELETE',
            'careers',
            `Removed role "${target?.title || id}"`
          ),
        };
      });
    },
    [appendAudit, syncWrite]
  );

  const submitJobApplication = useCallback(async (payload) => {
    const rate = checkSubmissionRateLimit('job_application', {
      maxAttempts: 4,
      windowMs: 10 * 60 * 1000,
      cooldownMs: 15 * 1000,
    });
    if (!rate.allowed) {
      return {
        ok: false,
        error: `Too many submissions. Please wait ${rate.retryAfterSec}s before trying again.`,
      };
    }

    const cleanName = sanitizeText(payload.name, 120);
    const cleanEmail = sanitizeText(payload.email, 140).toLowerCase();
    const cleanPortfolio = sanitizeSafeUrl(payload.portfolio) || '';
    if (!cleanName || !validateEmail(cleanEmail)) {
      return { ok: false, error: 'Please provide a valid name and email address.' };
    }
    if (payload.portfolio && String(payload.portfolio).trim() && !cleanPortfolio) {
      return { ok: false, error: 'Portfolio URL must be a valid https:// or http:// address.' };
    }

    const id = `APP-${Date.now().toString().slice(-4)}-${Math.random().toString(36).slice(2, 4).toUpperCase()}`;
    const record = {
      id,
      roleTitle: sanitizeText(payload.roleTitle, 140),
      name: cleanName,
      email: cleanEmail,
      portfolio: cleanPortfolio,
      note: sanitizeText(payload.note, 1000),
      status: 'New',
      submittedAt: new Date().toISOString(),
    };

    const remote = await submitPublicApplicationRemote(record);
    if (!remote.ok) {
      return { ok: false, error: remote.error || 'Could not submit application.' };
    }
    recordSubmissionAttempt('job_application');
    const finalRecord = { ...record, id: remote.id || id };

    if (!isSupabaseConfigured) {
      setState((prev) => ({
        ...prev,
        jobApplications: [finalRecord, ...prev.jobApplications],
      }));
    }
    return { ok: true, id: finalRecord.id };
  }, []);

  const updateJobApplicationStatus = useCallback(
    (id, status, actor) => {
      if (!isAuthorizedActor(actor, 'careers')) return false;
      if (actor?.authSource === 'supabase') {
        syncWrite((client) => client.from('job_applications').update({ status }).eq('id', id));
      }
      setState((prev) => ({
        ...prev,
        jobApplications: prev.jobApplications.map((a) => (a.id === id ? { ...a, status } : a)),
        auditLog: appendAudit(
          prev.auditLog,
          actor,
          'STATUS_CHANGE',
          'careers',
          `Updated application ${id} status to ${status}`
        ),
      }));
    },
    [appendAudit, syncWrite]
  );

  const submitEnquiry = useCallback(async (payload) => {
    const rate = checkSubmissionRateLimit('business_enquiry', {
      maxAttempts: 4,
      windowMs: 10 * 60 * 1000,
      cooldownMs: 15 * 1000,
    });
    if (!rate.allowed) {
      return {
        ok: false,
        error: `Too many enquiry submissions. Please wait ${rate.retryAfterSec}s before trying again.`,
      };
    }

    const cleanName = sanitizeText(payload.fullName, 120);
    const cleanEmail = sanitizeText(payload.workEmail, 140).toLowerCase();
    const cleanScope = sanitizeText(payload.projectScope, 2000);
    if (!cleanName || !validateEmail(cleanEmail) || cleanScope.length < 15) {
      return { ok: false, error: 'Please provide valid contact details and project scope.' };
    }

    const id = `UKT-${Date.now().toString().slice(-6)}-${Math.random().toString(36).slice(2, 4).toUpperCase()}`;
    const record = {
      id,
      fullName: cleanName,
      workEmail: cleanEmail,
      organization: sanitizeText(payload.organization || 'Direct Prospect', 140),
      division: sanitizeText(payload.division || 'IT Services', 80),
      projectScope: cleanScope,
      status: 'New',
      priority: 'Normal',
      notes: '',
      createdAt: new Date().toISOString(),
    };

    const remote = await submitPublicEnquiryRemote(record);
    if (!remote.ok) {
      return { ok: false, error: remote.error || 'Could not submit enquiry.' };
    }
    recordSubmissionAttempt('business_enquiry');
    const finalRecord = { ...record, id: remote.id || id };

    if (!isSupabaseConfigured) {
      setState((prev) => ({
        ...prev,
        enquiries: [finalRecord, ...prev.enquiries],
      }));
    }
    return {
      ok: true,
      record: finalRecord,
      emailHandledByApi: Boolean(remote.emailHandledByApi),
    };
  }, []);

  const updateEnquiry = useCallback(
    (id, patch, actor) => {
      if (!isAuthorizedActor(actor, 'enquiries')) return false;
      const safePatch = {};
      if (patch.status !== undefined) safePatch.status = sanitizeText(patch.status, 40);
      if (patch.priority !== undefined) safePatch.priority = sanitizeText(patch.priority, 20);
      if (patch.notes !== undefined) safePatch.notes = sanitizeText(patch.notes, 1500);
      if (actor?.authSource === 'supabase') {
        syncWrite((client) => client.from('business_enquiries').update(safePatch).eq('id', id));
      }
      setState((prev) => ({
        ...prev,
        enquiries: prev.enquiries.map((e) => (e.id === id ? { ...e, ...safePatch } : e)),
        auditLog: appendAudit(
          prev.auditLog,
          actor,
          'UPDATE',
          'enquiries',
          `Updated enquiry ${id}${safePatch.status ? ` (${safePatch.status})` : ''}`
        ),
      }));
    },
    [appendAudit, syncWrite]
  );

  const deleteEnquiry = useCallback(
    (id, actor) => {
      if (!isAuthorizedActor(actor, 'enquiries')) return false;
      if (actor?.authSource === 'supabase') {
        syncWrite((client) => client.from('business_enquiries').delete().eq('id', id));
      }
      setState((prev) => ({
        ...prev,
        enquiries: prev.enquiries.filter((e) => e.id !== id),
        auditLog: appendAudit(prev.auditLog, actor, 'DELETE', 'enquiries', `Deleted enquiry ${id}`),
      }));
    },
    [appendAudit, syncWrite]
  );

  const convertEnquiryToLead = useCallback(
    (enquiry, actor) => {
      if (!isAuthorizedActor(actor, 'leads')) return null;
      const leadId = `LEAD-${Date.now().toString().slice(-4)}`;
      const newLead = {
        id: leadId,
        company: enquiry.organization || enquiry.fullName,
        contactName: enquiry.fullName,
        email: enquiry.workEmail,
        phone: '',
        division: enquiry.division,
        stage: 'Qualified',
        estimatedValueInr: 250000,
        owner: actor?.name || 'Aarav Deshpande',
        followUpDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
        sourceEnquiryId: enquiry.id,
        notes: enquiry.projectScope,
        updatedAt: new Date().toISOString(),
      };
      if (actor?.authSource === 'supabase') {
        syncWrite((client) => client.from('customer_leads').upsert(mappers.leadToRow(newLead)));
        syncWrite((client) =>
          client.from('business_enquiries').update({ status: 'Converted' }).eq('id', enquiry.id)
        );
      }
      setState((prev) => {
        const alreadyConverted = prev.leads.some((l) => l.sourceEnquiryId === enquiry.id);
        if (alreadyConverted) return prev;
        return {
          ...prev,
          leads: [newLead, ...prev.leads],
          enquiries: prev.enquiries.map((e) =>
            e.id === enquiry.id ? { ...e, status: 'Converted' } : e
          ),
          auditLog: appendAudit(
            prev.auditLog,
            actor,
            'CONVERT_LEAD',
            'leads',
            `Converted enquiry ${enquiry.id} into CRM Lead ${leadId}`
          ),
        };
      });
      return leadId;
    },
    [appendAudit, syncWrite]
  );

  const upsertLead = useCallback(
    (lead, actor) => {
      if (!isAuthorizedActor(actor, 'leads')) return false;
      const id = lead.id || `LEAD-${Date.now().toString().slice(-4)}`;
      const cleanLead = {
        ...lead,
        id,
        company: sanitizeText(lead.company, 140),
        contactName: sanitizeText(lead.contactName, 120),
        email: sanitizeText(lead.email, 140),
        estimatedValueInr: Math.max(0, Number(lead.estimatedValueInr) || 0),
        notes: sanitizeText(lead.notes, 1000),
        updatedAt: new Date().toISOString(),
      };
      if (actor?.authSource === 'supabase') {
        syncWrite((client) => client.from('customer_leads').upsert(mappers.leadToRow(cleanLead)));
      }
      setState((prev) => {
        const exists = prev.leads.some((l) => l.id === id);
        const leads = exists
          ? prev.leads.map((l) => (l.id === id ? cleanLead : l))
          : [cleanLead, ...prev.leads];
        return {
          ...prev,
          leads,
          auditLog: appendAudit(
            prev.auditLog,
            actor,
            exists ? 'UPDATE' : 'CREATE',
            'leads',
            `${exists ? 'Updated' : 'Created'} CRM lead "${cleanLead.company}" (${cleanLead.stage})`
          ),
        };
      });
    },
    [appendAudit, syncWrite]
  );

  const deleteLead = useCallback(
    (id, actor) => {
      if (!isAuthorizedActor(actor, 'leads')) return false;
      if (actor?.authSource === 'supabase') {
        syncWrite((client) => client.from('customer_leads').delete().eq('id', id));
      }
      setState((prev) => {
        const target = prev.leads.find((l) => l.id === id);
        return {
          ...prev,
          leads: prev.leads.filter((l) => l.id !== id),
          auditLog: appendAudit(
            prev.auditLog,
            actor,
            'DELETE',
            'leads',
            `Deleted lead "${target?.company || id}"`
          ),
        };
      });
    },
    [appendAudit, syncWrite]
  );

  const upsertMedia = useCallback(
    (item, actor) => {
      if (!isAuthorizedActor(actor, 'media')) return false;
      const safeUrl = sanitizeSafeUrl(item.url, { allowDataImage: true });
      if (!safeUrl) return false;
      const id = item.id || `med-${Date.now().toString(36)}`;
      const cleanMedia = {
        ...item,
        id,
        name: sanitizeText(item.name, 120),
        url: safeUrl,
        storagePath: item.storagePath || '',
        alt: sanitizeText(item.alt, 200),
        usage: sanitizeText(item.usage, 140),
        createdAt: item.createdAt || new Date().toISOString(),
      };
      if (actor?.authSource === 'supabase') {
        syncWrite((client) => client.from('website_media').upsert(mappers.mediaToRow(cleanMedia)));
      }
      setState((prev) => {
        const exists = prev.media.some((m) => m.id === id);
        const media = exists
          ? prev.media.map((m) => (m.id === id ? cleanMedia : m))
          : [cleanMedia, ...prev.media];
        return {
          ...prev,
          media,
          auditLog: appendAudit(
            prev.auditLog,
            actor,
            exists ? 'UPDATE' : 'UPLOAD',
            'media',
            `${exists ? 'Updated' : 'Added'} media asset "${cleanMedia.name}"`
          ),
        };
      });
      return true;
    },
    [appendAudit, syncWrite]
  );

  const deleteMedia = useCallback(
    (id, actor) => {
      if (!isAuthorizedActor(actor, 'media')) return false;
      setState((prev) => {
        const target = prev.media.find((m) => m.id === id);
        if (actor?.authSource === 'supabase') {
          syncWrite((client) => client.from('website_media').delete().eq('id', id));
          if (target?.storagePath) {
            getSupabase()
              .then((client) => client?.storage.from('site-media').remove([target.storagePath]))
              .catch(() => {});
          }
        }
        return {
          ...prev,
          media: prev.media.filter((m) => m.id !== id),
          auditLog: appendAudit(
            prev.auditLog,
            actor,
            'DELETE',
            'media',
            `Removed media asset "${target?.name || id}"`
          ),
        };
      });
    },
    [appendAudit, syncWrite]
  );

  const upsertSeo = useCallback(
    (entry, actor) => {
      if (!isAuthorizedActor(actor, 'seo')) return false;
      const clean = {
        ...entry,
        path: sanitizeInternalPath(entry.path.startsWith('/') ? entry.path : `/${entry.path}`, '/'),
        label: sanitizeText(entry.label, 80),
        title: sanitizeText(entry.title, 120),
        description: sanitizeText(entry.description, 320),
        keywords: sanitizeText(entry.keywords, 300),
        ogImage: sanitizeSafeUrl(entry.ogImage, { allowDataImage: true }) || '/images/uk-tekhood-logo.jpg',
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      if (actor?.authSource === 'supabase') {
        syncWrite((client) => client.from('seo_metadata').upsert(mappers.seoToRow(clean)));
      }
      setState((prev) => {
        const exists = prev.seoMetadata.some((s) => s.path === clean.path);
        const seoMetadata = exists
          ? prev.seoMetadata.map((s) => (s.path === clean.path ? clean : s))
          : [...prev.seoMetadata, clean];
        return {
          ...prev,
          seoMetadata,
          auditLog: appendAudit(
            prev.auditLog,
            actor,
            exists ? 'UPDATE' : 'CREATE',
            'seo',
            `Updated SEO metadata for route ${clean.path}`
          ),
        };
      });
    },
    [appendAudit, syncWrite]
  );

  const updateWebsiteContent = useCallback(
    (sectionKey, nextValue, actor) => {
      const allowedModule = sectionKey === 'announcementBanner' ? 'blogs-announcements' : 'content';
      if (
        !isAuthorizedActor(actor, 'content') &&
        !isAuthorizedActor(actor, allowedModule)
      ) {
        return false;
      }
      const sanitizedValue =
        sectionKey === 'announcementBanner' && nextValue && typeof nextValue === 'object'
          ? {
              ...nextValue,
              badge: sanitizeText(nextValue.badge, 40),
              text: sanitizeText(nextValue.text, 240),
              linkLabel: sanitizeText(nextValue.linkLabel, 60),
              linkPath: sanitizeInternalPath(nextValue.linkPath, '/insights'),
            }
          : nextValue;
      if (actor?.authSource === 'supabase') {
        syncWrite((client) =>
          client.from('website_content').upsert({
            section_key: sectionKey,
            payload: sanitizedValue,
            updated_at: new Date().toISOString(),
          })
        );
      }
      setState((prev) => ({
        ...prev,
        websiteContent: {
          ...prev.websiteContent,
          [sectionKey]: sanitizedValue,
        },
        auditLog: appendAudit(
          prev.auditLog,
          actor,
          'UPDATE',
          'content',
          `Updated website content section "${sectionKey}"`
        ),
      }));
    },
    [appendAudit, syncWrite]
  );

  const recordSecurityEvent = useCallback(
    (actor, action, summary) => {
      if (!actor || actor.authSource !== 'supabase' || !isValidRole(actor.role)) return;
      setState((prev) => ({
        ...prev,
        auditLog: appendAudit(prev.auditLog, actor, action, 'security-audit', summary),
      }));
    },
    [appendAudit]
  );

  const seedSupabaseNow = useCallback(
    async (actor) => {
      if (!isAuthorizedActor(actor, 'security-audit')) {
        return { ok: false, error: 'Only Super Administrators can seed the database.' };
      }
      const res = await seedDatabaseFromState(state);
      if (res.ok) {
        setDbStatus('connected_seeded');
        setDbError('');
        recordSecurityEvent(actor, 'DB_SEED', 'Seeded initial UK TekHood CMS tables in Supabase.');
        await refreshFromSupabase({ includeProtected: true, role: actor.role });
      } else {
        setDbError(res.error || 'Failed to seed database.');
      }
      return res;
    },
    [state, recordSecurityEvent, refreshFromSupabase]
  );

  const updateOperatorRole = useCallback(
    async (userId, nextRole, actor) => {
      if (!isAuthorizedActor(actor, 'security-audit')) {
        return { ok: false, error: 'Only Super Administrators can manage operator roles.' };
      }
      if (!isValidRole(nextRole)) {
        return { ok: false, error: 'Invalid role specified.' };
      }
      if (userId === actor.operatorId) {
        return { ok: false, error: 'You cannot modify your own active role.' };
      }
      const supabase = await getSupabase();
      if (!supabase) return { ok: false, error: 'Supabase not configured' };
      const { error } = await supabase
        .from('admin_profiles')
        .update({ role: nextRole })
        .eq('user_id', userId);
      if (error) return { ok: false, error: error.message };
      setAdminProfiles((prev) =>
        prev.map((p) => (p.user_id === userId ? { ...p, role: nextRole } : p))
      );
      recordSecurityEvent(actor, 'RBAC_UPDATE', `Updated operator ${userId} role to ${nextRole}.`);
      return { ok: true };
    },
    [recordSecurityEvent]
  );

  const createOperatorAccount = useCallback(
    async ({ email, password, name, title, role }, actor) => {
      const supabase = await getSupabase();
      if (!supabase || !isSupabaseConfigured) {
        return { ok: false, error: 'Supabase is not configured.' };
      }
      if (!isAuthorizedActor(actor, 'security-audit')) {
        return { ok: false, error: 'Only Super Administrators can add operators.' };
      }
      if (!isValidRole(role)) {
        return { ok: false, error: 'Invalid operator role selected.' };
      }

      const cleanEmail = sanitizeText(email, 140).toLowerCase();
      const cleanName = sanitizeText(name || cleanEmail.split('@')[0], 100);
      const cleanTitle = sanitizeText(title || 'Authorized Operator', 100);

      if (!validateEmail(cleanEmail)) {
        return { ok: false, error: 'Please enter a valid work email address.' };
      }
      const strength = validatePasswordStrength(password);
      if (!strength.valid) {
        return { ok: false, error: strength.message };
      }

      // 1. Stage role metadata in admin_invites (protected by super_admin RLS)
      const { error: invErr } = await supabase.from('admin_invites').upsert({
        email: cleanEmail,
        name: cleanName,
        title: cleanTitle,
        role,
        invited_by: actor?.email || '',
      });
      if (invErr) return { ok: false, error: invErr.message };

      // 2. Create Auth user using a non-persisted ephemeral client so Super Admin stays signed in
      const ephemeral = await createEphemeralSupabase();
      if (!ephemeral) {
        await supabase.from('admin_invites').delete().eq('email', cleanEmail);
        return { ok: false, error: 'Supabase is not configured.' };
      }

      const { data: signUpData, error: signUpErr } = await ephemeral.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { name: cleanName },
        },
      });

      if (signUpErr) {
        await supabase.from('admin_invites').delete().eq('email', cleanEmail);
        return { ok: false, error: signUpErr.message };
      }

      const createdUser = signUpData?.user;
      if (!createdUser?.id || (Array.isArray(createdUser.identities) && createdUser.identities.length === 0)) {
        await supabase.from('admin_invites').delete().eq('email', cleanEmail);
        return { ok: false, error: 'An account with this email already exists.' };
      }

      // 3. Confirm user & attach admin_profiles role via SECURITY DEFINER RPC
      const { data: profile, error: rpcErr } = await supabase.rpc('finalize_operator_creation', {
        p_user_id: createdUser.id,
        p_email: cleanEmail,
      });

      if (rpcErr) {
        return {
          ok: false,
          error: `${rpcErr.message} (Ensure latest supabase/schema.sql has been executed in SQL Editor.)`,
        };
      }

      setAdminProfiles((prev) => [
        ...prev.filter((p) => p.user_id !== profile.user_id),
        profile,
      ]);
      recordSecurityEvent(
        actor,
        'CREATE_OPERATOR',
        `Created operator account ${cleanEmail} with role ${role}.`
      );
      return { ok: true, profile };
    },
    [recordSecurityEvent]
  );

  const inviteOperator = useCallback(
    async ({ email, name, title, role }, actor) => {
      if (!isAuthorizedActor(actor, 'security-audit')) {
        return { ok: false, error: 'Only Super Administrators can invite operators.' };
      }
      const supabase = await getSupabase();
      if (!supabase) return { ok: false, error: 'Supabase not configured' };
      const cleanEmail = sanitizeText(email, 140).toLowerCase();
      if (!validateEmail(cleanEmail)) return { ok: false, error: 'Valid operator email required.' };
      if (!isValidRole(role)) return { ok: false, error: 'Invalid role specified.' };
      const row = {
        email: cleanEmail,
        name: sanitizeText(name || cleanEmail.split('@')[0], 100),
        title: sanitizeText(title || 'Authorized Operator', 100),
        role,
        invited_by: actor?.email || '',
      };
      const { data, error } = await supabase
        .from('admin_invites')
        .upsert(row)
        .select('*')
        .single();
      if (error) return { ok: false, error: error.message };
      setAdminInvites((prev) => [data, ...prev.filter((i) => i.email !== cleanEmail)]);
      recordSecurityEvent(actor, 'INVITE_OPERATOR', `Authorized ${cleanEmail} as ${role}.`);
      return { ok: true };
    },
    [recordSecurityEvent]
  );

  const revokeInvite = useCallback(
    async (email, actor) => {
      if (!isAuthorizedActor(actor, 'security-audit')) {
        return { ok: false, error: 'Only Super Administrators can revoke invites.' };
      }
      const supabase = await getSupabase();
      if (!supabase) return { ok: false, error: 'Supabase not configured' };
      const { error } = await supabase.from('admin_invites').delete().eq('email', email);
      if (error) return { ok: false, error: error.message };
      setAdminInvites((prev) => prev.filter((i) => i.email !== email));
      recordSecurityEvent(actor, 'REVOKE_INVITE', `Revoked invite for ${email}.`);
      return { ok: true };
    },
    [recordSecurityEvent]
  );

  const removeOperatorProfile = useCallback(
    async (userId, email, actor) => {
      if (!isAuthorizedActor(actor, 'security-audit')) {
        return { ok: false, error: 'Only Super Administrators can delete operators.' };
      }
      const supabase = await getSupabase();
      if (!supabase) return { ok: false, error: 'Supabase not configured' };
      const { error } = await supabase.rpc('admin_delete_operator', { p_user_id: userId });
      if (error) {
        return {
          ok: false,
          error: `${error.message} (Ensure latest supabase/schema.sql has been executed in SQL Editor.)`,
        };
      }
      setAdminProfiles((prev) => prev.filter((p) => p.user_id !== userId));
      recordSecurityEvent(
        actor,
        'DELETE_OPERATOR',
        `Permanently deleted user account and email ${email}.`
      );
      return { ok: true };
    },
    [recordSecurityEvent]
  );

  const exportBackupJson = useCallback(
    (actor) => {
      if (!isAuthorizedActor(actor, 'security-audit')) return '';
      setState((prev) => ({
        ...prev,
        auditLog: appendAudit(
          prev.auditLog,
          actor,
          'EXPORT',
          'security-audit',
          'Exported full CMS JSON snapshot.'
        ),
      }));
      return JSON.stringify(state, null, 2);
    },
    [appendAudit, state]
  );

  const importBackupJson = useCallback(
    async (rawJson, actor) => {
      if (!isAuthorizedActor(actor, 'security-audit')) {
        return { ok: false, error: 'Only Super Administrators can restore backups.' };
      }
      try {
        if (String(rawJson || '').length > 5 * 1024 * 1024) {
          return { ok: false, error: 'Backup file exceeds 5 MB limit.' };
        }
        const parsed = JSON.parse(rawJson);
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.services) || !parsed.websiteContent) {
          return { ok: false, error: 'Invalid UK TekHood CMS snapshot structure.' };
        }
        const seed = createSeedState();
        const sanitizedPublic = sanitizePublicCachePayload(parsed, seed);
        const nextState = {
          ...sanitizedPublic,
          enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : seed.enquiries,
          leads: Array.isArray(parsed.leads) ? parsed.leads : seed.leads,
          jobApplications: Array.isArray(parsed.jobApplications)
            ? parsed.jobApplications.map((a) => ({
                ...a,
                portfolio: sanitizeSafeUrl(a?.portfolio) || '',
              }))
            : seed.jobApplications,
          schemaVersion: CMS_SCHEMA_VERSION,
          auditLog: appendAudit(
            Array.isArray(parsed.auditLog) ? parsed.auditLog : [],
            actor,
            'IMPORT',
            'security-audit',
            'Restored CMS data from JSON backup snapshot.'
          ),
        };
        setState(nextState);
        if (isSupabaseConfigured && actor?.authSource === 'supabase') {
          await seedDatabaseFromState(nextState);
        }
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not parse JSON backup file.' };
      }
    },
    [appendAudit]
  );

  const resetToFactoryDefaults = useCallback(
    async (actor) => {
      if (!isAuthorizedActor(actor, 'security-audit')) return false;
      const seed = createSeedState();
      const nextState = {
        ...seed,
        auditLog: appendAudit(
          seed.auditLog,
          actor,
          'RESET',
          'security-audit',
          'Reset all CMS content and registries to factory defaults.'
        ),
      };
      setState(nextState);
      if (isSupabaseConfigured && actor?.authSource === 'supabase') {
        await seedDatabaseFromState(nextState);
      }
    },
    [appendAudit]
  );

  // Derived active lists consumed by public pages
  const activeServices = useMemo(
    () => state.services.filter((s) => s.active !== false),
    [state.services]
  );
  const activeErpSuites = useMemo(
    () => activeServices.filter((s) => s.category === 'ERP Suite'),
    [activeServices]
  );
  const activeItServiceDomains = useMemo(
    () => activeServices.filter((s) => s.category !== 'ERP Suite'),
    [activeServices]
  );
  const activeProducts = useMemo(
    () => [...state.digitalPlatforms, ...state.saasProducts].filter((p) => p.active !== false),
    [state.digitalPlatforms, state.saasProducts]
  );
  const publishedCaseStudies = useMemo(
    () => state.caseStudies.filter((c) => c.status !== 'draft'),
    [state.caseStudies]
  );
  const publishedInsights = useMemo(
    () => state.insights.filter((i) => i.status !== 'draft'),
    [state.insights]
  );
  const openCareers = useMemo(
    () => state.careers.filter((r) => r.status === 'open'),
    [state.careers]
  );

  const value = useMemo(
    () => ({
      ...state,
      dbStatus,
      dbError,
      isSupabaseConfigured,
      adminProfiles,
      adminInvites,
      clearProtectedAdminState,
      refreshFromSupabase,
      seedSupabaseNow,
      updateOperatorRole,
      createOperatorAccount,
      inviteOperator,
      revokeInvite,
      removeOperatorProfile,
      activeServices,
      activeErpSuites,
      activeItServiceDomains,
      activeProducts,
      publishedCaseStudies,
      publishedInsights,
      openCareers,
      upsertService,
      deleteService,
      upsertProduct,
      deleteProduct,
      upsertCaseStudy,
      deleteCaseStudy,
      upsertInsight,
      deleteInsight,
      upsertCareer,
      deleteCareer,
      submitJobApplication,
      updateJobApplicationStatus,
      submitEnquiry,
      updateEnquiry,
      deleteEnquiry,
      convertEnquiryToLead,
      upsertLead,
      deleteLead,
      upsertMedia,
      deleteMedia,
      upsertSeo,
      updateWebsiteContent,
      recordSecurityEvent,
      exportBackupJson,
      importBackupJson,
      resetToFactoryDefaults,
    }),
    [
      state,
      dbStatus,
      dbError,
      adminProfiles,
      adminInvites,
      clearProtectedAdminState,
      refreshFromSupabase,
      seedSupabaseNow,
      updateOperatorRole,
      createOperatorAccount,
      inviteOperator,
      revokeInvite,
      removeOperatorProfile,
      activeServices,
      activeErpSuites,
      activeItServiceDomains,
      activeProducts,
      publishedCaseStudies,
      publishedInsights,
      openCareers,
      upsertService,
      deleteService,
      upsertProduct,
      deleteProduct,
      upsertCaseStudy,
      deleteCaseStudy,
      upsertInsight,
      deleteInsight,
      upsertCareer,
      deleteCareer,
      submitJobApplication,
      updateJobApplicationStatus,
      submitEnquiry,
      updateEnquiry,
      deleteEnquiry,
      convertEnquiryToLead,
      upsertLead,
      deleteLead,
      upsertMedia,
      deleteMedia,
      upsertSeo,
      updateWebsiteContent,
      recordSecurityEvent,
      exportBackupJson,
      importBackupJson,
      resetToFactoryDefaults,
    ]
  );

  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
}

function isSchemaMissingErrorSafe(error) {
  const code = String(error?.code || '');
  return code === '42P01' || code === 'PGRST205';
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error('useSiteData must be used inside <SiteDataProvider>');
  }
  return ctx;
}
