export const CASE_STUDIES = [
  {
    slug: 'uk-rentserve-regional-platform',
    division: 'Website & Mobile Apps',
    title: 'Architecting UK RentServe: Regional Rental & Service Discovery at Scale',
    clientType: 'Proprietary UK TekHood Platform',
    region: 'North Karnataka',
    summary:
      'Designing and shipping a unified dual-sided platform combining verified property rentals with localized service technician dispatch across Tier-2 urban corridors.',
    challenge:
      'Regional property seekers and homeowners faced fragmented, unverified classifieds and zero accountability when booking maintenance services.',
    solution:
      'Engineered a unified geo-indexed platform with structured KYC verification gates, mobile-first low-bandwidth asset loading, and a transparent booking state machine.',
    architecture: [
      'React + Tailwind responsive web client with instant locality filtering',
      'Normalized PostgreSQL relational schema separating Listings, KYC Audits, and Service Orders',
      'Role-based Partner Portal for landlords and certified technicians',
    ],
    tags: ['Digital Platform', 'Geo-Search', 'Trust & Verification', 'Production'],
  },
  {
    slug: 'multi-tenant-saas-modernization',
    division: 'SaaS Application Development',
    title: 'Multi-Tenant Control Plane & Billing Architecture for B2B Operations',
    clientType: 'Enterprise SaaS Architecture Blueprint',
    region: 'Pan-India Deployment',
    summary:
      'Transitioning a single-tenant legacy web tool into an isolated multi-tenant SaaS application with role-based workspaces and automated subscription lifecycles.',
    challenge:
      'Maintaining separate code deployments per customer created configuration drift, slow patches, and manual billing reconciliation.',
    solution:
      'Implemented row-level tenant isolation, centralized OIDC authentication, automated webhook-driven subscription gating, and zero-downtime schema migrations.',
    architecture: [
      'Tenant-scoped API middleware with strict JWT claim validation',
      'PostgreSQL Row-Level Security (RLS) policies + Redis tenant cache partitioning',
      'Automated CI/CD pipeline running migration dry-runs before rollout',
    ],
    tags: ['Multi-Tenant SaaS', 'PostgreSQL RLS', 'RBAC', 'DevSecOps'],
  },
  {
    slug: 'enterprise-cloud-migration-sre',
    division: 'ERPs Development',
    title: 'Zero-Downtime ERP Modernization & Multi-Branch Inventory Sync',
    clientType: 'Mid-Market Distribution Enterprise',
    region: 'Karnataka & Maharashtra',
    summary:
      'Decoupling a monolithic on-premise ERP reporting portal into high-speed web modules with automated backups and GST reconciliation.',
    challenge:
      'On-premise hardware bottlenecks caused peak-hour slowdowns during month-end invoicing and lacked automated disaster recovery.',
    solution:
      'Engineered a modern web ERP portal with read-replicas for reporting queries, GST-ready exports, and automated encrypted backups.',
    architecture: [
      'API Gateway routing incremental endpoints away from legacy monolith',
      'Automated encrypted snapshots and multi-branch inventory sync',
      'Unified dashboards for invoicing, stock aging, and error budgets',
    ],
    tags: ['ERPs Development', 'GST Billing', 'Web ERP', 'Reliability'],
  },
  {
    slug: 'field-dispatch-telemetry-engine',
    division: 'Mobile Application Development',
    title: 'Offline-First Field Dispatch & Mobile Inspection App',
    clientType: 'Industrial Maintenance Network',
    region: 'South India Field Operations',
    summary:
      'Building a resilient mobile-web inspection and dispatch pipeline capable of operating reliably in low-connectivity industrial zones.',
    challenge:
      'Field engineers lost inspection drafts in basement/industrial dead zones, causing duplicate site visits and delayed client reporting.',
    solution:
      'Implemented IndexedDB offline mutation queues with deterministic conflict resolution and automatic PDF service-report generation upon sync.',
    architecture: [
      'Progressive Web App with background sync queue and optimistic UI state',
      'Idempotent backend ingestion endpoints preventing duplicate ticket writes',
      'Automated object-storage archiving for photo proof and digital signatures',
    ],
    tags: ['Offline-First', 'PWA Architecture', 'Event Queue', 'Field Ops'],
  },
];
