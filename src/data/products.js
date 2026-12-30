export const PRODUCTS = [
  {
    slug: 'uk-rentserve',
    name: 'UK RentServe',
    subtitle: 'Regional Rental & Verified Service Platform — North Karnataka',
    status: 'Production',
    statusTone: 'live',
    division: 'Digital Platforms',
    logoPath: '/images/uk-rentserve-logo.png',
    tagline: 'Trusted rental discovery and on-demand local service orchestration built specifically for North Karnataka.',
    overview:
      'UK RentServe is UK TekHood Pvt Ltd’s flagship live digital platform connecting property seekers, equipment/rental providers, and verified local service professionals across North Karnataka. Engineered for regional clarity, transparent pricing, and direct accountability.',
    targetAudience: [
      'Property owners, landlords, and commercial space managers across North Karnataka',
      'Tenants, families, and students seeking verified residential and commercial rentals',
      'Certified local service technicians, maintenance crews, and equipment rental operators',
      'Regional facility managers needing reliable on-demand maintenance dispatch',
    ],
    businessBenefits: [
      'Eliminates unverified middlemen with structured provider onboarding and identity checks',
      'Centralizes property listings, rental inquiries, and maintenance requests in one interface',
      'Built for low-bandwidth regional mobile networks with fast, lightweight asset delivery',
      'Provides transparent booking status tracking from initial request through completion',
    ],
    features: [
      {
        title: 'Geo-Focused Regional Discovery',
        detail: 'District, locality, and landmark-aware search calibrated for Hubballi, Dharwad, Belagavi, Kalaburagi, and surrounding North Karnataka hubs.',
      },
      {
        title: 'Verified Provider & Listing Registry',
        detail: 'Structured moderation workflows ensuring listings and service providers carry verified documentation before going live.',
      },
      {
        title: 'Dual Rental + Service Orchestration',
        detail: 'Seamless transition between discovering rental spaces and booking trusted maintenance, plumbing, electrical, or shifting services.',
      },
      {
        title: 'Structured Enquiry & Dispatch Ledger',
        detail: 'Real-time booking state tracking, scheduled callback windows, and clear communication logs for both parties.',
      },
    ],
    demoPresets: [
      {
        id: 'rental-discovery',
        tab: 'Rental Discovery',
        location: 'Vidyanagar, Hubballi',
        category: 'Commercial & Residential Rentals',
        sampleItems: [
          { title: '2 BHK Verified Residence — Shirur Park', meta: 'Available Immediate · Owner Verified', tag: 'Residential' },
          { title: 'Ground Floor Office Suite — Gokul Road', meta: '1,450 sq.ft · Commercial Lease', tag: 'Commercial' },
          { title: 'Furnished Studio Near BVB Campus', meta: 'Ready to Move · Digital Agreement Ready', tag: 'Student / Pro' },
        ],
      },
      {
        id: 'service-dispatch',
        tab: 'Service Dispatch',
        location: 'Dharwad & Hubballi Corridor',
        category: 'Verified On-Demand Services',
        sampleItems: [
          { title: 'Industrial & Home Electrical Inspection', meta: 'Certified Technician · Scheduled Slot', tag: 'Electrical' },
          { title: 'Deep Facility Sanitization & Shifting', meta: 'Transparent Fixed Scope · Tracked Crew', tag: 'Facility Ops' },
          { title: 'Waterproofing & Plumbing Diagnostics', meta: 'Regional Partner Network · 48h Warranty', tag: 'Maintenance' },
        ],
      },
      {
        id: 'partner-console',
        tab: 'Partner Console',
        location: 'North Karnataka Operator Portal',
        category: 'Provider & Landlord Dashboard',
        sampleItems: [
          { title: 'KYC & Property Document Verification', meta: 'Status: Approved · Active Registry Badge', tag: 'Trust Layer' },
          { title: 'Incoming Lead & Inspection Scheduler', meta: '3 Active Requests · Calendar Synced', tag: 'Workflow' },
          { title: 'Digital Rental Agreement Templates', meta: 'Standardized Terms · Audit History', tag: 'Compliance' },
        ],
      },
    ],
    links: {
      website: 'https://ukrentserve.com',
      websiteLabel: 'Visit UK RentServe Portal',
      enquiryContext: 'UK RentServe Partnership / Platform Enquiry',
    },
  },
  {
    slug: 'tekflow-ops',
    name: 'TekFlow Ops',
    subtitle: 'Multi-Tenant Field Operations & SLA SaaS Suite',
    status: 'In Beta',
    statusTone: 'upcoming',
    division: 'SaaS Products',
    logoPath: null,
    tagline: 'Structured job dispatch, SLA tracking, and multi-branch asset accountability for service enterprises.',
    overview:
      'Currently in controlled beta with regional enterprise teams, TekFlow Ops is UK TekHood’s multi-tenant SaaS platform designed to standardize field ticket assignment, technician check-ins, parts inventory, and customer sign-off.',
    targetAudience: [
      'Regional facility management companies and AMC providers',
      'Multi-branch equipment servicing and installation teams',
      'Operations heads replacing WhatsApp/spreadsheet job coordination',
    ],
    businessBenefits: [
      'Strict tenant isolation with role-based permissions for dispatchers, supervisors, and field staff',
      'Geo-stamped job completion evidence and digital customer sign-off',
      'Automated SLA breach alerts and monthly client compliance summaries',
    ],
    features: [
      {
        title: 'Multi-Tenant Organization Workspace',
        detail: 'Isolated organization workspaces with customizable ticket stages and branch hierarchies.',
      },
      {
        title: 'Offline-Resilient Field Checklists',
        detail: 'Mobile-first inspection forms that queue locally and synchronize cleanly once connectivity resumes.',
      },
      {
        title: 'SLA Rule Engine',
        detail: 'Configurable response and resolution windows per client contract tier.',
      },
      {
        title: 'Exportable Audit Ledgers',
        detail: 'One-click PDF and CSV operational summaries for client billing reconciliation.',
      },
    ],
    demoPresets: [
      {
        id: 'dispatch-board',
        tab: 'Dispatch Board',
        location: 'Multi-Branch Console',
        category: 'Live Ticket Queue',
        sampleItems: [
          { title: 'HVAC Preventive Check — Unit 04', meta: 'Assigned: Hubballi North Crew · SLA On Track', tag: 'In Progress' },
          { title: 'DG Set Periodic Calibration', meta: 'Scheduled: Tomorrow 09:30 · Checklist Ready', tag: 'Queued' },
          { title: 'Branch Network Rack Audit', meta: 'Signed Off · Digital Report Archived', tag: 'Completed' },
        ],
      },
    ],
    links: {
      website: null,
      websiteLabel: 'Beta Access by Invitation',
      enquiryContext: 'TekFlow Ops Early Access Request',
    },
  },
  {
    slug: 'tekgrid-commerce',
    name: 'TekGrid Commerce Core',
    subtitle: 'Modular B2B Supply & Settlement Platform Architecture',
    status: 'Architecture Concept',
    statusTone: 'concept',
    division: 'Cloud & AI Systems',
    logoPath: null,
    tagline: 'Headless regional wholesale ordering, credit-limit governance, and automated GST settlement blueprint.',
    overview:
      'TekGrid Commerce Core is an upcoming platform blueprint under UK TekHood R&D, engineered to help regional distributors and B2B buying networks launch private digital ordering portals without monolithic ERP lock-in.',
    targetAudience: [
      'Regional B2B distributors and wholesale trade networks',
      'Multi-vendor industrial supply ecosystems',
      'Enterprises modernizing dealer-ordering portals',
    ],
    businessBenefits: [
      'Modular API-first catalog, tier-pricing, and credit-limit enforcement',
      'Pluggable ERP connectors for Tally, Zoho, and custom PostgreSQL backends',
      'Built-in reconciliation ledgers reducing manual invoice matching effort',
    ],
    features: [
      {
        title: 'Dealer-Specific Price Lists',
        detail: 'Dynamic contract pricing, MOQ rules, and regional tax calculation at checkout.',
      },
      {
        title: 'Credit Limit & Approval Gates',
        detail: 'Configurable credit exposure checks with supervisor override workflows.',
      },
      {
        title: 'API & Webhook Mesh',
        detail: 'Clean event streams connecting storefront actions directly to warehouse dispatch.',
      },
      {
        title: 'Composable UI Storefront',
        detail: 'High-speed catalog browsing optimized for repeat bulk reorders.',
      },
    ],
    demoPresets: [
      {
        id: 'blueprint-nodes',
        tab: 'System Blueprint',
        location: 'Reference Architecture',
        category: 'API & Ledger Pipeline',
        sampleItems: [
          { title: 'Dealer Portal -> Pricing & Tax Engine', meta: 'Sub-50ms tier rule resolution', tag: 'Core API' },
          { title: 'Order Confirmation -> Warehouse Event Bus', meta: 'Idempotent Kafka/Queue dispatch', tag: 'Async Bus' },
          { title: 'Settlement -> GST & Ledger Sync', meta: 'Automated reconciliation webhooks', tag: 'Finance' },
        ],
      },
    ],
    links: {
      website: null,
      websiteLabel: 'R&D Concept — Custom Pilot Available',
      enquiryContext: 'TekGrid Commerce Pilot Discussion',
    },
  },
];
