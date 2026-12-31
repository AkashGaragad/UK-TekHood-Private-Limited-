export const COMPANY = {
  legalName: 'UK TekHood Private Limited',
  shortName: 'UK TekHood',
  tagline: 'Building Practical Technology for a Connected World.',
  corporateTagline: 'Website Development, Mobile Application Development, ERPs Development & SaaS Application Development.',
  closingTagline: 'Building · Solving · Scaling',
  kannadaHeroBanner: 'ಆಧುನಿಕ ವ್ಯಾಪಾರಗಳಿಗೆ ಸ್ಮಾರ್ಟ್ ಸಾಫ್ಟ್‌ವೇರ್ ಪರಿಹಾರಗಳು',
  kannadaSubBanner: 'ನಿಮ್ಮ ವ್ಯಾಪಾರಕ್ಕೆ ಸ್ಮಾರ್ಟ್ ತಂತ್ರಜ್ಞಾನ, ಸುಲಭ ನಿರ್ವಹಣೆ ಮತ್ತು ವೇಗವಾದ ಬೆಳವಣಿಗೆ!',
  domain: 'www.uktekhood.in',
  email: 'connect@uktekhood.com',
  enterpriseEmail: 'enterprise@uktekhood.in',
  careersEmail: 'careers@uktekhood.in',
  phone: '+91 98765 43210',
  instagram: '@uktekhood',
  region: 'Bengaluru & Hubballi–Dharwad, Karnataka, India',
  hqSummary: 'Bengaluru & Hubballi–Dharwad, Karnataka, India',
};

export const KARNATAKA_HUBS = [
  { city: 'Hubballi–Dharwad', focus: 'North Karnataka HQ & UK RentServe Core' },
  { city: 'Bengaluru', focus: 'Enterprise Cloud & SaaS Architecture' },
  { city: 'Belagavi', focus: 'Retail, Manufacturing & Trade ERP' },
  { city: 'Mysuru', focus: 'Hospitality, Education & Campus Platforms' },
  { city: 'Mangaluru', focus: 'Healthcare, Coastal Logistics & Commerce' },
  { city: 'Kalaburagi', focus: 'Regional Marketplace & Service Network' },
];

export const BUSINESS_DIVISIONS = [
  {
    id: 'website-development',
    code: 'SVC-01',
    name: 'Website Development',
    shortTitle: 'Custom Web Platforms & Portals',
    path: '/services#website-development',
    accent: '#F59E0B',
    summary:
      'High-speed corporate websites, e-commerce storefronts, booking portals, and SEO-optimized web applications tailored for conversion and reliability.',
    capabilities: [
      'Corporate & Brand Websites',
      'E-Commerce & Online Portals',
      'Performance & Core Web Vitals',
      'CMS & Custom Web Applications',
    ],
    deliverableModel: 'Responsive, SEO-Ready Web Engineering',
  },
  {
    id: 'mobile-app-development',
    code: 'SVC-02',
    name: 'Mobile Application Development',
    shortTitle: 'Android & iOS Mobile Apps',
    path: '/services#mobile-application-development',
    accent: '#0EA5E9',
    summary:
      'Native and cross-platform Android/iOS mobile applications for customer booking, field operations, healthcare appointments, and digital marketplaces.',
    capabilities: [
      'Android & iOS Cross-Platform Apps',
      'Customer Booking & Marketplace Apps',
      'Offline-First Field Workforce Apps',
      'App Store & Play Store Deployment',
    ],
    deliverableModel: 'Intuitive Mobile Product Delivery',
  },
  {
    id: 'erps-development',
    code: 'SVC-03',
    name: 'ERPs Development',
    shortTitle: 'Custom & Industry ERP Suites',
    path: '/it-services',
    accent: '#E61626',
    summary:
      'End-to-end ERP suites, GST billing & inventory management, and custom operational software for retail, jewellery, healthcare, education, and hospitality.',
    capabilities: [
      'Jewellery, Retail & Supermarket ERP',
      'Hospital, Pharmacy & Clinic Management',
      'School & College ERP Portals',
      'GST Billing, Inventory & Accounting',
    ],
    deliverableModel: 'Dedicated Engineering & Local Support',
  },
  {
    id: 'saas-app-development',
    code: 'SVC-04',
    name: 'SaaS Application Development',
    shortTitle: 'Multi-Tenant Cloud Software',
    path: '/saas-products',
    accent: '#FF6B00',
    summary:
      'Design and engineering of resilient, subscription-ready SaaS applications built with tenant isolation, role-based access control, and real-time analytics.',
    capabilities: [
      'Multi-Tenant Control Planes & RBAC',
      'Subscription & Billing Engines',
      'Real-Time Operational Dashboards',
      'Scalable Cloud APIs & Telemetry',
    ],
    deliverableModel: 'Subscription & Multi-Tenant Cloud Architecture',
  },
];

export const ERP_SUITES = [
  {
    id: 'jewellery-clothing',
    number: '01',
    title: 'Jewellery & Clothing Shop ERP',
    tag: 'Retail Craft',
    summary:
      'Barcode & weight-based gold/silver billing, hallmark lot tracking, size/color matrix inventory, and GST-compliant customer invoicing.',
    highlights: ['HUID / Weight & Making Charge Billing', 'Size-Color Apparel Matrix', 'Karigar & Order Repair Tracking'],
  },
  {
    id: 'hospital-pharmacy',
    number: '02',
    title: 'Hospital & Pharmacy ERP',
    tag: 'Healthcare',
    summary:
      'OPD/IPD patient registration, doctor scheduling, digital prescriptions, lab reports, and batch-expiry pharmacy stock alerts.',
    highlights: ['OPD/IPD & Ward Billing', 'Batch & Expiry Stock Control', 'Lab & Diagnostic Sync'],
  },
  {
    id: 'school-college',
    number: '03',
    title: 'School & College ERP',
    tag: 'Education',
    summary:
      'Admissions, fee installment ledgers, biometric/app attendance, examination marks cards, and parent-teacher communication portals.',
    highlights: ['Automated Fee & Receipt Ledgers', 'Exam Results & Timetable', 'Parent & Student Portal'],
  },
  {
    id: 'retail-supermarket',
    number: '04',
    title: 'Retail & Supermarket ERP',
    tag: 'Fast POS',
    summary:
      'High-speed barcode POS billing, supplier purchase orders, multi-counter stock sync, loyalty points, and daily margin reports.',
    highlights: ['Touch & Barcode Fast POS', 'Multi-Branch Stock Sync', 'GST Return-Ready Exports'],
  },
  {
    id: 'hotel-restaurant',
    number: '05',
    title: 'Hotel & Restaurant ERP',
    tag: 'Hospitality',
    summary:
      'Table & room reservation desk, Kitchen Order Ticket (KOT) routing, recipe ingredient costing, and direct takeaway billing.',
    highlights: ['Live Table & Room Status', 'KOT Kitchen Display Sync', 'Split Billing & GST'],
  },
  {
    id: 'billing-accounting',
    number: '06',
    title: 'Billing, Inventory & Accounting Software',
    tag: 'Core Finance',
    summary:
      'Unified invoicing, E-Way bill readiness, receivables/payables aging, bank reconciliation, and profit-and-loss visibility.',
    highlights: ['GST Invoicing & E-Way Ready', 'Vendor & Ledger Aging', 'Real-Time P&L Dashboards'],
  },
];

export const SAAS_APP_SOLUTIONS = [
  {
    id: 'edu-apps',
    number: '01',
    title: 'School & College Websites and Apps',
    summary: 'Responsive institutional portals paired with dedicated Android/iOS parent and faculty apps.',
  },
  {
    id: 'doctor-apps',
    number: '02',
    title: 'Hospital & Doctor Appointment Apps',
    summary: 'Slot-based consultation booking, queue token status, and digital prescription access.',
  },
  {
    id: 'ecommerce-apps',
    number: '03',
    title: 'E-commerce & Online Shopping Apps',
    summary: 'Branded regional storefronts with UPI/card checkout, order tracking, and merchant inventory.',
  },
  {
    id: 'hotel-booking',
    number: '04',
    title: 'Hotel & Restaurant Booking Apps',
    summary: 'Commission-free direct table reservation, room booking, and digital menu ordering.',
  },
  {
    id: 'realestate-rental',
    number: '05',
    title: 'Real Estate & Rental Platforms',
    summary: 'Verified property and local service ecosystems—powering our flagship UK RentServe platform.',
    featuredLink: '/products/uk-rentserve',
  },
  {
    id: 'custom-apps',
    number: '06',
    title: 'Custom Business Websites & Apps',
    summary: 'Tailored B2B portals, field force mobile apps, and multi-tenant SaaS architectures.',
  },
];

export const WHY_CHOOSE_PILLARS = [
  {
    id: 'affordable',
    title: 'Affordable Pricing',
    detail: 'Transparent regional pricing calibrated for growing Indian SMEs and mid-market enterprises.',
  },
  {
    id: 'customized',
    title: 'Customized Software Solutions',
    detail: 'Workflows adapted to how your shop, clinic, campus, or enterprise actually operates.',
  },
  {
    id: 'ux',
    title: 'User-Friendly Design',
    detail: 'Clean, intuitive interfaces requiring minimal training for store staff and operators.',
  },
  {
    id: 'secure',
    title: 'Secure & Scalable Technology',
    detail: 'Encrypted cloud backups, role-based permissions, and architectures built to grow.',
  },
  {
    id: 'local-support',
    title: 'Local Technical Support',
    detail: 'Responsive Karnataka-based engineering and onboarding support in English and Kannada.',
  },
  {
    id: 'flexible',
    title: 'Flexible Subscription Plans',
    detail: 'Choose cloud SaaS monthly/annual subscriptions or custom enterprise licensing.',
  },
];

export const INDUSTRIES = [
  {
    id: 'property-rentals',
    sector: 'Property, Rentals & Local Services',
    headline: 'Digital infrastructure for regional rental & asset ecosystems.',
    description:
      'From residential and commercial property discovery to verified local service dispatch across North Karnataka, we architect platforms built for regional trust and transparent booking.',
    capabilities: [
      'Verified listing workflows & document KYC',
      'Localized search across Tier-1 and Tier-2 Karnataka districts',
      'Integrated booking state machines & dispute logs',
    ],
    relatedDivision: 'Website & Mobile Development',
    featuredProduct: 'UK RentServe',
  },
  {
    id: 'retail-jewellery-hospitality',
    sector: 'Jewellery, Retail & Hospitality',
    headline: 'Fast POS billing, stock accuracy, and GST-ready ledgers.',
    description:
      'Built for Indian showrooms, supermarkets, restaurants, and hotels needing effortless counter speed, multi-branch inventory sync, and zero reconciliation headaches.',
    capabilities: [
      'Jewellery weight/HUID & apparel size-matrix billing',
      'Restaurant KOT routing and room desk management',
      'Supplier purchase orders & GST return exports',
    ],
    relatedDivision: 'ERPs Development',
    featuredProduct: 'UK TekHood ERP Suite',
  },
  {
    id: 'healthcare-education',
    sector: 'Hospitals, Clinics & Educational Institutions',
    headline: 'Unified campus and clinical management with mobile portals.',
    description:
      'Connecting administration desks, doctors, teachers, patients, and parents through clean web ERP consoles and mobile appointment or campus companion apps.',
    capabilities: [
      'Doctor appointment queues & pharmacy batch-expiry control',
      'Automated campus fee ledgers, attendance & exam marks',
      'Role-gated portals for parents, patients, and administrators',
    ],
    relatedDivision: 'Mobile & ERP Development',
    featuredProduct: 'Campus & Clinic Suites',
  },
  {
    id: 'b2b-saas-ventures',
    sector: 'B2B Software & Digital Ventures',
    headline: 'Foundational architecture for scalable subscription businesses.',
    description:
      'Helping software founders and corporate venture units move from architectural blueprint to production-grade multi-tenant SaaS with clean APIs and observability.',
    capabilities: [
      'Tenant-isolated PostgreSQL & API gateways',
      'Usage metering, GST-compliant invoicing & webhooks',
      'Automated CI/CD pipelines and canary releases',
    ],
    relatedDivision: 'SaaS Application Development',
    featuredProduct: 'TekFlow Ops (Beta)',
  },
];

export const DELIVERY_PROCESS = [
  {
    step: '01',
    phase: 'Discovery & Workflow Mapping',
    duration: 'Weeks 1–2',
    summary:
      'Understanding your exact billing, operational, or marketplace workflow across teams before designing schemas and API contracts.',
    artifacts: ['Domain Model & Data Schema', 'API Contract Spec', 'Cloud Topology Blueprint'],
  },
  {
    step: '02',
    phase: 'Bilingual & Intuitive UI Design',
    duration: 'Weeks 2–4',
    summary:
      'Clean component tokens, fast counter/mobile ergonomics, and accessible role-based flows validated with real operators.',
    artifacts: ['Design Token System', 'Interactive UI Flows', 'WCAG AA Contrast Audit'],
  },
  {
    step: '03',
    phase: 'Iterative Engineering',
    duration: '2-Week Sprint Cadence',
    summary:
      'Modular frontend, backend, and mobile app development with automated checks and live staging previews.',
    artifacts: ['Containerized Services', 'Automated Test Suites', 'Live Staging Environments'],
  },
  {
    step: '04',
    phase: 'Security, Load & Verification',
    duration: 'Pre-Release Gate',
    summary:
      'OWASP checklists, Core Web Vitals optimization, database tuning, and low-bandwidth mobile verification.',
    artifacts: ['OWASP Verification Report', 'Lighthouse & Vitals Audit', 'Backup & Recovery Runbook'],
  },
  {
    step: '05',
    phase: 'Deployment & Local Karnataka Support',
    duration: 'Ongoing Lifecycle',
    summary:
      'Smooth rollout, staff onboarding, telemetry monitoring, and dedicated regional technical support.',
    artifacts: ['Observability & Alerts', 'Staff Training & Handover', 'Ongoing Support SLA'],
  },
];

export const TECH_ECOSYSTEM = [
  {
    layer: 'Experience & Mobile Layer',
    purpose: 'Fast, responsive web apps and cross-platform Android/iOS interfaces',
    technologies: ['React 19', 'Next.js', 'Tailwind CSS', 'React Native / Flutter', 'GSAP & Framer Motion'],
  },
  {
    layer: 'Application & API Gateway',
    purpose: 'Type-safe domain services, GST integrations, and auth boundaries',
    technologies: ['Node.js', 'TypeScript', 'Python / FastAPI', 'GraphQL & REST', 'OAuth 2.1 / OIDC'],
  },
  {
    layer: 'Data, Search & Messaging',
    purpose: 'ACID persistence, geo-indexing, and async event processing',
    technologies: ['PostgreSQL', 'Redis', 'Meilisearch', 'Kafka / RabbitMQ', 'Object Storage'],
  },
  {
    layer: 'Cloud, Containers & Observability',
    purpose: 'Reproducible infrastructure, encrypted backups, and SRE',
    technologies: ['AWS / GCP', 'Docker & Kubernetes', 'Terraform', 'GitHub Actions', 'OpenTelemetry & Grafana'],
  },
];

export const OPEN_ROLES = [
  {
    id: 'role-fe-arch',
    title: 'Senior Frontend & Website Engineer',
    department: 'Engineering',
    division: 'Website Development',
    location: 'Hubballi / Hybrid (Karnataka)',
    type: 'Full-Time',
    summary:
      'Architect responsive React websites, accessible design systems, and high-performance web applications across UK TekHood platforms.',
  },
  {
    id: 'role-be-saas',
    title: 'Backend Systems Engineer (ERPs & SaaS)',
    department: 'Engineering',
    division: 'ERPs & SaaS Development',
    location: 'Hubballi / Bengaluru / Hybrid',
    type: 'Full-Time',
    summary:
      'Design PostgreSQL multi-tenant schemas, GST billing engines, and high-throughput REST APIs for ERPs and SaaS products.',
  },
  {
    id: 'role-cloud-devops',
    title: 'Mobile Application Developer (Android / iOS)',
    department: 'Engineering',
    division: 'Mobile Application Development',
    location: 'Karnataka (Hybrid)',
    type: 'Full-Time',
    summary:
      'Build responsive, offline-resilient Android and iOS mobile applications for UK RentServe and client digital products.',
  },
  {
    id: 'role-product-design',
    title: 'Product Designer (Web, Mobile & ERP UX)',
    department: 'Design',
    division: 'Product Design',
    location: 'Hubballi / Hybrid',
    type: 'Full-Time',
    summary:
      'Lead UX research, intuitive POS/ERP workflows, and mobile booking experiences for regional Karnataka businesses.',
  },
];
