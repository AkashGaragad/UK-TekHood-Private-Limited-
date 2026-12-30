export const COMPANY = {
  legalName: 'UK TekHood Pvt Ltd',
  shortName: 'UK TekHood',
  tagline: 'Smart Software. Smarter Business.',
  corporateTagline: 'Engineering Technology. Empowering Businesses.',
  closingTagline: 'Smart Technology. Stronger Tomorrow.',
  kannadaHeroBanner: 'ಆಧುನಿಕ ವ್ಯಾಪಾರಗಳಿಗೆ ಸ್ಮಾರ್ಟ್ ಸಾಫ್ಟ್‌ವೇರ್ ಪರಿಹಾರಗಳು',
  kannadaSubBanner: 'ನಿಮ್ಮ ವ್ಯಾಪಾರಕ್ಕೆ ಸ್ಮಾರ್ಟ್ ತಂತ್ರಜ್ಞಾನ, ಸುಲಭ ನಿರ್ವಹಣೆ ಮತ್ತು ವೇಗವಾದ ಬೆಳವಣಿಗೆ!',
  domain: 'www.uktekhood.in',
  email: 'info@uktekhood.in',
  enterpriseEmail: 'enterprise@uktekhood.in',
  careersEmail: 'careers@uktekhood.in',
  phone: '+91 98765 43210',
  instagram: '@uktekhood',
  region: 'Karnataka Technology Network — Hubballi–Dharwad & Bengaluru, India',
  hqSummary: 'Hubballi–Dharwad & Bengaluru, Karnataka, India',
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
    id: 'it-services',
    code: 'DIV-01',
    name: 'IT Services & ERP',
    shortTitle: 'ERP & Custom Business Software',
    path: '/it-services',
    accent: '#C8102E',
    summary:
      'End-to-end ERP suites, GST billing & accounting automation, cloud infrastructure, and legacy software modernization tailored for Indian enterprises.',
    capabilities: [
      'Jewellery, Retail & Supermarket ERP',
      'Hospital, Pharmacy & Clinic Management',
      'School & College ERP Portals',
      'GST Billing, Inventory & Accounting',
    ],
    deliverableModel: 'Dedicated Engineering & Local Support',
  },
  {
    id: 'saas-products',
    code: 'DIV-02',
    name: 'SaaS Products',
    shortTitle: 'Multi-Tenant Cloud Software',
    path: '/saas-products',
    accent: '#FF5A00',
    summary:
      'Design and engineering of resilient, subscription-ready SaaS applications built with tenant isolation, role-based access control, and telemetry.',
    capabilities: [
      'Multi-Tenant Control Planes & RBAC',
      'Flexible Subscription & Billing Engines',
      'Real-Time Operational Dashboards',
      'Mobile & Web Companion Apps',
    ],
    deliverableModel: 'Proprietary & Partner SaaS Incubation',
  },
  {
    id: 'digital-platforms',
    code: 'DIV-03',
    name: 'Digital Platforms',
    shortTitle: 'Websites, Mobile Apps & Marketplaces',
    path: '/digital-platforms',
    accent: '#F5A623',
    summary:
      'High-availability service marketplaces, real estate & rental platforms, e-commerce apps, and booking ecosystems built for regional Karnataka scale.',
    capabilities: [
      'Real Estate & Rental Platforms (UK RentServe)',
      'E-commerce & Online Shopping Apps',
      'Hospital & Doctor Appointment Apps',
      'Hotel & Restaurant Booking Systems',
    ],
    deliverableModel: 'Regional & Vertical Platform Infrastructure',
  },
  {
    id: 'cloud-ai-systems',
    code: 'DIV-04',
    name: 'Cloud & AI Systems',
    shortTitle: 'Data Pipelines & Intelligent Automation',
    path: '/products',
    accent: '#0C131F',
    summary:
      'Applied automation, structured analytics, and event-driven cloud backends that power internal operations and UK TekHood ventures.',
    capabilities: [
      'Event-Driven Microservices & API Gateways',
      'Structured Data Pipelines & Reports',
      'Applied Workflow Automation',
      'Zero-Trust Identity & Security Tooling',
    ],
    deliverableModel: 'Core Platform R&D & Enterprise Integration',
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
    relatedDivision: 'Digital Platforms',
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
    relatedDivision: 'IT Services & ERP',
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
    relatedDivision: 'SaaS Products',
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
    relatedDivision: 'SaaS Products',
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
    title: 'Senior Frontend & Motion Engineer',
    department: 'Engineering',
    division: 'Digital Platforms',
    location: 'Hubballi / Hybrid (Karnataka)',
    type: 'Full-Time',
    summary:
      'Architect responsive React applications, accessible design systems, and scroll-driven GSAP/Framer Motion interfaces across UK TekHood platforms.',
  },
  {
    id: 'role-be-saas',
    title: 'Backend Systems Engineer (ERP & SaaS)',
    department: 'Engineering',
    division: 'SaaS Products',
    location: 'Hubballi / Bengaluru / Hybrid',
    type: 'Full-Time',
    summary:
      'Design PostgreSQL multi-tenant schemas, GST billing engines, and high-throughput REST/event APIs.',
  },
  {
    id: 'role-cloud-devops',
    title: 'Cloud Infrastructure & Support Engineer',
    department: 'Infrastructure',
    division: 'IT Services & ERP',
    location: 'Karnataka (Hybrid)',
    type: 'Full-Time',
    summary:
      'Manage cloud deployments, automated encrypted backups, and technical onboarding for Karnataka enterprise clients.',
  },
  {
    id: 'role-product-design',
    title: 'Product Designer (Enterprise & Mobile UX)',
    department: 'Design',
    division: 'Digital Platforms',
    location: 'Hubballi / Hybrid',
    type: 'Full-Time',
    summary:
      'Lead UX research, intuitive POS/ERP workflows, and mobile booking experiences for regional Karnataka businesses.',
  },
];
