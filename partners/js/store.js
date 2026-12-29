/**
 * Lems Technologies - Partner Portal Data Store & Calculation Engine
 */

const STORAGE_KEY = 'lems_partners_portal_v3';

// Initial pre-seeded demo data for Lems Technologies
const defaultStoreData = {
  // Default active currency is Nigerian Naira (NGN)
  currency: 'NGN',
  currencies: {
    NGN: { symbol: '₦', rate: 1550.0, label: 'NGN (₦)' },
    USD: { symbol: '$', rate: 1.0, label: 'USD ($)' },
    EUR: { symbol: '€', rate: 0.92, label: 'EUR (€)' },
    GBP: { symbol: '£', rate: 0.79, label: 'GBP (£)' }
  },

  // Company Global Financial Parameters
  financials: {
    retainedEarningsPercentage: 15, // 15% reserved for R&D/Growth
    fiscalPeriod: 'Q4 2026 / Fiscal Year',
    lastAuditedDate: 'November 2026'
  },

  // Users: Admin & Partners
  users: [
    {
      id: 'usr_admin',
      name: 'Lems Executive Admin',
      email: 'admin@lemstechnologies.com',
      password: 'admin',
      role: 'admin',
      equityShare: 0,
      joinedDate: '2024-01-15'
    },
    {
      id: 'usr_p1',
      name: 'Apex Strategic Capital',
      email: 'investor@apexcapital.com',
      password: 'partner',
      role: 'partner',
      equityShare: 12.5, // 12.5% equity / profit share
      joinedDate: '2024-04-10',
      contactPerson: 'Marcus Vance'
    },
    {
      id: 'usr_p2',
      name: 'Helios Ventures',
      email: 'partner@heliosventures.com',
      password: 'partner',
      role: 'partner',
      equityShare: 8.0, // 8.0% equity / profit share
      joinedDate: '2024-08-22',
      contactPerson: 'Elena Rostova'
    },
    {
      id: 'usr_p3',
      name: 'David Adeleke Syndicate',
      email: 'david@investorlems.com',
      password: 'partner',
      role: 'partner',
      equityShare: 5.0, // 5.0% equity / profit share
      joinedDate: '2025-02-14',
      contactPerson: 'David A.'
    }
  ],

  // Software Products Onboarded (Enterprise / Custom / Standalone)
  softwareProducts: [
    {
      id: 'sw_1',
      name: 'Caren Auto Diagnostic Suite',
      category: 'Automotive & Telematics',
      devCost: 24000,
      unitPrice: 2800,
      unitsSold: 64,
      totalRevenue: 179200,
      netProfit: 155200,
      status: 'Active',
      releaseDate: '2024-06',
      caseStudyUrl: '../portfolio/caren.html',
      description: 'An enterprise-grade automotive diagnostic operating system and OBD-II vehicle telemetry platform. Caren allows auto mechanics, dealerships, and fleet operators to perform deep-system ECU scanning, automated fault-code diagnosis, and predictive component health monitoring.',
      features: [
        'Real-time OBD-II ECU bus telemetry & diagnostic scanning',
        'AI-assisted repair recommendation engine & component fault prediction',
        'Automated workshop quotation and customer repair management',
        'Cross-platform tablet & desktop synchronization for auto mechanics'
      ],
      techStack: ['Python', 'Rust', 'WebAssembly', 'CAN-Bus IoT', 'PostgreSQL'],
      targetAudience: 'Commercial auto repair networks, vehicle inspection centers, and fleet service hubs'
    },
    {
      id: 'sw_2',
      name: 'Webify High-Performance CMS',
      category: 'Developer Infrastructure',
      devCost: 32000,
      unitPrice: 1500,
      unitsSold: 118,
      totalRevenue: 177000,
      netProfit: 145000,
      status: 'Active',
      releaseDate: '2024-09',
      caseStudyUrl: 'https://webify.lemstechnologies.com',
      description: 'A lightning-fast visual web builder and headless publishing engine engineered for digital agencies and creative studios. Webify transforms complex layouts into clean, production-ready static assets with zero bloat and sub-second page loads.',
      features: [
        'Instant drag-and-drop canvas with full CSS grid & flexbox controls',
        'Headless API endpoint generation for dynamic multi-channel publishing',
        'Built-in asset compression, WebP generation, and CDN edge optimization',
        'Multi-tenant client collaboration and granular permission roles'
      ],
      techStack: ['React', 'TypeScript', 'Node.js', 'Redis', 'Cloudflare Workers'],
      targetAudience: 'Digital development agencies, creative design studios, and enterprise marketing teams'
    },
    {
      id: 'sw_3',
      name: 'PayBridge African Payment Orchestrator',
      category: 'FinTech Infrastructure',
      devCost: 45000,
      unitPrice: 5200,
      unitsSold: 38,
      totalRevenue: 197600,
      netProfit: 152600,
      status: 'Active',
      releaseDate: '2025-01',
      caseStudyUrl: 'https://lemstechnologies.com',
      description: 'A unified multi-gateway payment orchestration layer designed for pan-African enterprise commerce. PayBridge automates dynamic routing across multiple acquiring banks, card switches, USSD, and bank transfers to maximize checkout success rates and eliminate payment downtime.',
      features: [
        'Dynamic failover routing across primary and secondary payment switches',
        'Automated instant reconciliation and multi-currency payout ledger',
        'PCI-DSS Level 1 compliant tokenization and fraud mitigation engine',
        'Plug-and-play SDKs for mobile, web, and point-of-sale hardware'
      ],
      techStack: ['Golang', 'Kafka', 'Docker', 'PostgreSQL', 'Redis Cluster'],
      targetAudience: 'Tier-1 e-commerce platforms, airlines, utility companies, and multi-national fintechs'
    },
    {
      id: 'sw_4',
      name: 'FleetPilot AI Dispatch OS',
      category: 'Supply Chain & Logistics',
      devCost: 28000,
      unitPrice: 4200,
      unitsSold: 29,
      totalRevenue: 121800,
      netProfit: 93800,
      status: 'Active',
      releaseDate: '2025-05',
      caseStudyUrl: 'https://lemstechnologies.com',
      description: 'An algorithmic dispatch and route optimization operating system for long-haul freight and urban delivery fleets. FleetPilot reduces fuel consumption and delivery delays by dynamically calculating traffic patterns, cargo weight limits, and driver rest intervals.',
      features: [
        'Dynamic multi-stop route optimization with real-time waypoint replanning',
        'IoT fuel consumption tracking and harsh driving behavior alerts',
        'Digital proof-of-delivery with tamper-proof biometric and QR verification',
        'Automated compliance reporting and maintenance scheduling'
      ],
      techStack: ['Python', 'FastAPI', 'Mapbox GL', 'TensorFlow', 'TimescaleDB'],
      targetAudience: 'Inter-state logistics operators, FMCG distributors, and freight haulage companies'
    },
    {
      id: 'sw_5',
      name: 'Lems SecureID Biometric Gateway',
      category: 'Cybersecurity',
      devCost: 38000,
      unitPrice: 6500,
      unitsSold: 18,
      totalRevenue: 117000,
      netProfit: 79000,
      status: 'Active',
      releaseDate: '2025-10',
      caseStudyUrl: 'https://lemstechnologies.com',
      description: 'A zero-trust identity verification and biometric access controller designed for high-security facilities and fintech KYC workflows. Incorporates passive liveness detection, government ID OCR verification, and cryptographic credential issuance.',
      features: [
        'Passive 3D face liveness detection resistant to video replays and silicone masks',
        'Sub-second government identity document OCR extraction and validation',
        'Zero-knowledge proof credential verification protecting user privacy',
        'Hardware security module (HSM) integration with bank-grade encryption'
      ],
      techStack: ['C++', 'Python OpenCV', 'Rust', 'gRPC', 'PostgreSQL'],
      targetAudience: 'Commercial banks, government agencies, micro-finance institutions, and telecom operators'
    }
  ],

  // SaaS Platforms on Ground (Recurring Revenue)
  saasProducts: [
    {
      id: 'saas_1',
      name: 'Caren Cloud',
      tagline: 'Automotive shop management & diagnostics cloud',
      status: 'live', // live, scaling, beta, development
      url: 'https://caren.lemstechnologies.com',
      mrr: 21500,
      arr: 258000,
      activeUsers: 1480,
      uptime: '99.98%',
      growthRate: '+14% MoM'
    },
    {
      id: 'saas_2',
      name: 'Webify Studio Pro',
      tagline: 'No-code to high-code visual deployment platform',
      status: 'scaling',
      url: 'https://webify.lemstechnologies.com',
      mrr: 34200,
      arr: 410400,
      activeUsers: 4200,
      uptime: '99.95%',
      growthRate: '+22% MoM'
    },
    {
      id: 'saas_3',
      name: 'DocuShield Cloud',
      tagline: 'Encrypted NDA, contracts and audit trail engine',
      status: 'beta',
      url: 'https://docushield.lems.io',
      mrr: 7800,
      arr: 93600,
      activeUsers: 410,
      uptime: '99.90%',
      growthRate: '+18% MoM'
    },
    {
      id: 'saas_4',
      name: 'OmniFlow AI',
      tagline: 'Autonomous AI workflow orchestrator for agencies',
      status: 'development',
      url: 'https://omniflow.lems.io',
      mrr: 0,
      arr: 0,
      activeUsers: 65, // Alpha cohort
      uptime: 'Beta v0.8',
      growthRate: 'Pre-launch'
    }
  ],

  // Monthly Financial Trajectory for Real-Time Charts (12 Months Historical)
  monthlyGrowth: [
    { month: 'Dec 25', iso: '2025-12', softwareRevenue: 45000, saasMrr: 10000, netProfit: 35000 },
    { month: 'Jan', iso: '2026-01', softwareRevenue: 52000, saasMrr: 12000, netProfit: 41000 },
    { month: 'Feb', iso: '2026-02', softwareRevenue: 59000, saasMrr: 14000, netProfit: 47000 },
    { month: 'Mar', iso: '2026-03', softwareRevenue: 64000, saasMrr: 15500, netProfit: 51000 },
    { month: 'Apr', iso: '2026-04', softwareRevenue: 70000, saasMrr: 16500, netProfit: 56000 },
    { month: 'May', iso: '2026-05', softwareRevenue: 74000, saasMrr: 17200, netProfit: 59000 },
    { month: 'Jun', iso: '2026-06', softwareRevenue: 78000, saasMrr: 18000, netProfit: 62000 },
    { month: 'Jul', iso: '2026-07', softwareRevenue: 92000, saasMrr: 22000, netProfit: 74000 },
    { month: 'Aug', iso: '2026-08', softwareRevenue: 110000, saasMrr: 28000, netProfit: 89000 },
    { month: 'Sep', iso: '2026-09', softwareRevenue: 135000, saasMrr: 35000, netProfit: 108000 },
    { month: 'Oct', iso: '2026-10', softwareRevenue: 168000, saasMrr: 47000, netProfit: 138000 },
    { month: 'Nov', iso: '2026-11', softwareRevenue: 209000, saasMrr: 63500, netProfit: 172000 }
  ],

  // 1-Month Micro Velocity (Weekly Breakdown for November 2026)
  weeklyBreakdownNov: [
    { label: 'Nov W1', softwareRevenue: 42000, saasMrr: 52000, netProfit: 34000 },
    { label: 'Nov W2', softwareRevenue: 48000, saasMrr: 56000, netProfit: 39000 },
    { label: 'Nov W3', softwareRevenue: 54000, saasMrr: 60000, netProfit: 45000 },
    { label: 'Nov W4', softwareRevenue: 65000, saasMrr: 63500, netProfit: 54000 }
  ],

  // Official Investor Announcements & Company Updates
  announcements: [
    {
      id: 'ann_1',
      date: 'November 28, 2026',
      title: 'Q4 Commercial Surge: Enterprise Licensing Crosses Historic High',
      category: 'FINANCIAL MILESTONE',
      badgeColor: 'emerald',
      author: 'Lems Technologies Executive Board',
      authorRole: 'Office of the Managing Director',
      readTime: '2 min read',
      isPinned: true,
      body: 'We are pleased to report strong enterprise adoption for our PayBridge African Payment gateway and Caren Auto Diagnostic suite. Cumulative software profit reached over $625,000 with SaaS ARR surpassing $760,000, yielding unprecedented dividend distributions.'
    },
    {
      id: 'ann_2',
      date: 'October 20, 2026',
      title: 'Webify Studio Pro Infrastructure Upgrade Lowers Cloud Overhead by 18%',
      category: 'PLATFORM EFFICIENCY',
      badgeColor: 'cobalt',
      author: 'Engineering & Infrastructure Team',
      authorRole: 'Platform Operations',
      readTime: '3 min read',
      isPinned: false,
      body: 'Webify Studio Pro crossed 4,200 monthly active agencies, producing $34,200 MRR. A major multi-region deployment on distributed edge infrastructure decreased server operational expenditure by 18%, directly expanding distributable net margins.'
    },
    {
      id: 'ann_3',
      date: 'September 12, 2026',
      title: 'New Commercial Software Pipeline: FleetPilot AI Dispatched for Logistics',
      category: 'NEW PRODUCT EXPANSION',
      badgeColor: 'violet',
      author: 'Venture Lab Leadership',
      authorRole: 'Product Commercialization',
      readTime: '2 min read',
      isPinned: false,
      body: 'FleetPilot AI secured 29 enterprise fleet contracts with an average contract value of $4,200 per deployment. Early feedback indicates high renewal rates and cross-sell potential with our PayBridge payment gateway.'
    }
  ],
  payouts: [
    {
      id: 'pay_1',
      partnerId: 'usr_apex',
      partnerName: 'Apex Capital Ventures',
      amount: 14500,
      date: '2026-09-30',
      reference: 'LT-DIV-2026-Q3-01',
      status: 'Paid',
      note: 'Q3 2026 quarterly dividend distribution'
    },
    {
      id: 'pay_2',
      partnerId: 'usr_helios',
      partnerName: 'Helios Venture Partners',
      amount: 9280,
      date: '2026-09-30',
      reference: 'LT-DIV-2026-Q3-02',
      status: 'Paid',
      note: 'Q3 2026 quarterly dividend distribution'
    },
    {
      id: 'pay_3',
      partnerId: 'usr_david',
      partnerName: 'David Okafor',
      amount: 5800,
      date: '2026-10-04',
      reference: 'LT-DIV-2026-Q3-03',
      status: 'Processing',
      note: 'Wire scheduled for settlement'
    }
  ],
  documents: [
    {
      id: 'doc_1',
      title: 'Q3 2026 Investor Performance Report',
      category: 'Quarterly Report',
      date: '2026-10-05',
      url: 'https://lemstechnologies.com.ng',
      summary: 'Audited summary of software licensing sales, SaaS MRR expansion, and distributable margin pool.'
    },
    {
      id: 'doc_2',
      title: 'Partner Equity & Dividend Framework MOU',
      category: 'MOU',
      date: '2026-01-15',
      url: 'https://lemstechnologies.com.ng',
      summary: 'Master memorandum outlining equity stakes, operational reserve policy, and quarterly disbursement schedules.'
    },
    {
      id: 'doc_3',
      title: 'Lems Technologies Venture Pitch Deck (2026)',
      category: 'Pitch Deck',
      date: '2026-07-20',
      url: 'https://lemstechnologies.com.ng',
      summary: 'Updated product suite roadmap, market sizing across West Africa, and FY2027 growth projections.'
    }
  ],
  pipeline: [
    {
      id: 'pipe_1',
      name: 'AgroLedger OS',
      category: 'Agriculture & Supply Chain',
      stage: 'In Build',
      targetLaunch: 'Q1 2027',
      estMonthlyRevenue: 8500,
      summary: 'Farm cooperative ERP, harvest tracking, and buyer settlement rails.'
    },
    {
      id: 'pipe_2',
      name: 'CarePulse EHR',
      category: 'Healthcare',
      stage: 'Beta',
      targetLaunch: 'Q1 2027',
      estMonthlyRevenue: 12000,
      summary: 'Multi-clinic patient records, HMO claims automation, and telemedicine scheduling.'
    },
    {
      id: 'pipe_3',
      name: 'PayDex Treasury API',
      category: 'Fintech',
      stage: 'Launching',
      targetLaunch: 'Q4 2026',
      estMonthlyRevenue: 18000,
      summary: 'Automated cross-border reconciliation and multi-currency payouts for enterprise teams.'
    },
    {
      id: 'pipe_4',
      name: 'CivicTax Portal v2',
      category: 'Government',
      stage: 'Discovery',
      targetLaunch: 'Q2 2027',
      estMonthlyRevenue: 15000,
      summary: 'Self-service municipal revenue collection and compliance dashboard.'
    }
  ],
  lastUpdated: new Date().toISOString(),
  auditLog: [
    {
      id: 'aud_1',
      action: 'Initialized Q4 2026 financial snapshot & portfolio metrics',
      actor: 'Admin',
      timestamp: new Date().toISOString()
    }
  ],
  blogPosts: [
    {
      id: 'blog_1',
      category: 'Engineering',
      dateLabel: 'Nov 2026',
      title: 'Designing payment and settlement systems for 99.9% uptime across West Africa',
      excerpt: 'How idempotency keys, circuit breakers and regional observability keep transaction success rates high under peak load.',
      image: 'images/site/news-1.jpg',
      linkLabel: 'Discuss this topic →',
      linkUrl: '/contact',
      published: true,
      featured: true
    },
    {
      id: 'blog_2',
      category: 'Product',
      dateLabel: 'Nov 2026',
      title: 'Introducing the Lems Technologies Partners & Investors Portal',
      excerpt: 'Real-time visibility into onboarded software products, active SaaS fleet metrics, profit margins and equity dividend statements.',
      image: 'images/site/news-2.jpg',
      linkLabel: 'Open Partners Portal →',
      linkUrl: '/partners',
      published: true,
      featured: true
    },
    {
      id: 'blog_3',
      category: 'Cloud',
      dateLabel: 'Oct 2026',
      title: 'Why enterprises are moving from legacy hosting to automated cloud platforms',
      excerpt: 'Cutting deployment risk, improving disaster recovery and lowering infrastructure overhead with modern DevOps workflows.',
      image: 'images/site/news-3.jpg',
      linkLabel: 'Book a cloud audit →',
      linkUrl: 'https://calendly.com/lemstech/30min',
      published: true,
      featured: true
    }
  ]
};

class Store {
  constructor() {
    this.data = this.loadData();
    this.currentUser = this.loadCurrentUser();
  }

  loadData() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Backwards-compatible hydration for new collections
        if (!Array.isArray(parsed.payouts)) parsed.payouts = JSON.parse(JSON.stringify(defaultStoreData.payouts));
        if (!Array.isArray(parsed.documents)) parsed.documents = JSON.parse(JSON.stringify(defaultStoreData.documents));
        if (!Array.isArray(parsed.pipeline)) parsed.pipeline = JSON.parse(JSON.stringify(defaultStoreData.pipeline));
        if (!Array.isArray(parsed.auditLog)) parsed.auditLog = JSON.parse(JSON.stringify(defaultStoreData.auditLog));
        if (!Array.isArray(parsed.blogPosts)) parsed.blogPosts = JSON.parse(JSON.stringify(defaultStoreData.blogPosts));
        if (!parsed.lastUpdated) parsed.lastUpdated = new Date().toISOString();
        return parsed;
      }
    } catch (e) {
      console.warn('Could not read from localStorage, using default store.');
    }
    this.saveData(defaultStoreData);
    return JSON.parse(JSON.stringify(defaultStoreData));
  }

  saveData(data, logMessage) {
    this.data = data || this.data;
    this.data.lastUpdated = new Date().toISOString();
    if (logMessage) {
      if (!Array.isArray(this.data.auditLog)) this.data.auditLog = [];
      this.data.auditLog.unshift({
        id: 'aud_' + Date.now(),
        action: logMessage,
        actor: (this.currentUser && this.currentUser.name) || 'Admin',
        timestamp: this.data.lastUpdated
      });
      this.data.auditLog = this.data.auditLog.slice(0, 25);
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      // Mirror published blog posts for instant homepage / insights sync in static mode
      if (Array.isArray(this.data.blogPosts)) {
        localStorage.setItem('lems_public_blog_posts', JSON.stringify(this.data.blogPosts));
      }
    } catch (e) {
      console.error('Failed to persist store:', e);
    }
  }

  loadCurrentUser() {
    try {
      const session = sessionStorage.getItem('lems_portal_session');
      if (session) {
        return JSON.parse(session);
      }
    } catch (e) { }
    return null;
  }

  setCurrentUser(user) {
    this.currentUser = user;
    if (user) {
      sessionStorage.setItem('lems_portal_session', JSON.stringify(user));
    } else {
      sessionStorage.removeItem('lems_portal_session');
    }
  }

  // --- Calculations ---

  getCurrency() {
    return this.data.currency || 'USD';
  }

  setCurrency(currCode) {
    if (this.data.currencies[currCode]) {
      this.data.currency = currCode;
      this.saveData();
    }
  }

  formatMoney(amountInUSD, showCurrency = true) {
    const currKey = this.getCurrency();
    const curr = this.data.currencies[currKey] || this.data.currencies.USD;
    const converted = amountInUSD * curr.rate;

    // Formatting with commas
    const formatted = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(converted);

    return showCurrency ? `${curr.symbol}${formatted}` : formatted;
  }

  calculateMetrics() {
    // 1. Software Totals
    const totalSoftwareCount = this.data.softwareProducts.length;
    let totalSoftwareSold = 0;
    let totalSoftwareRevenue = 0;
    let totalSoftwareProfit = 0;

    this.data.softwareProducts.forEach(sw => {
      totalSoftwareSold += Number(sw.unitsSold || 0);
      totalSoftwareRevenue += Number(sw.totalRevenue || 0);
      totalSoftwareProfit += Number(sw.netProfit || 0);
    });

    // 2. SaaS Totals
    const totalSaasCount = this.data.saasProducts.length;
    let totalSaasMRR = 0;
    let totalSaasARR = 0;
    let totalSaasUsers = 0;
    let activeSaasCount = 0;

    this.data.saasProducts.forEach(saas => {
      totalSaasMRR += Number(saas.mrr || 0);
      totalSaasARR += Number(saas.arr || 0);
      totalSaasUsers += Number(saas.activeUsers || 0);
      if (saas.status === 'live' || saas.status === 'scaling') {
        activeSaasCount += 1;
      }
    });

    // 3. Combined Valuation & Profits
    // Total company profit = Software net profit + (SaaS ARR net profit estimate: 75% margin)
    const saasNetAnnualProfit = totalSaasARR * 0.75;
    const combinedTotalGrossProfit = totalSoftwareProfit + saasNetAnnualProfit;

    // Retained earnings
    const reserveRate = (this.data.financials.retainedEarningsPercentage || 15) / 100;
    const retainedReserveAmount = combinedTotalGrossProfit * reserveRate;
    const netDisbursableProfit = combinedTotalGrossProfit - retainedReserveAmount;

    // 4. Current Partner Share
    let partnerSharePercentage = 0;
    let partnerAccruedDividend = 0;

    if (this.currentUser && this.currentUser.role === 'partner') {
      // Find up-to-date user record from store in case equity share changed
      const partnerRecord = this.data.users.find(u => u.id === this.currentUser.id) || this.currentUser;
      partnerSharePercentage = Number(partnerRecord.equityShare || 0);
      partnerAccruedDividend = (netDisbursableProfit * (partnerSharePercentage / 100));
    }

    return {
      totalSoftwareCount,
      totalSoftwareSold,
      totalSoftwareRevenue,
      totalSoftwareProfit,
      totalSaasCount,
      activeSaasCount,
      totalSaasMRR,
      totalSaasARR,
      totalSaasUsers,
      combinedTotalGrossProfit,
      retainedReserveAmount,
      netDisbursableProfit,
      partnerSharePercentage,
      partnerAccruedDividend
    };
  }

  // --- Full CRUD for Partners ---

  addPartner({ name, email, password, equityShare, contactPerson, initialInvestment, status }) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const exists = this.data.users.find(u => u.email.toLowerCase() === cleanEmail);
    if (exists) {
      throw new Error('A user with this email address already exists.');
    }
    const newPartner = {
      id: 'usr_' + Date.now(),
      name: name.trim(),
      email: cleanEmail,
      password: password || 'partner123',
      role: 'partner',
      equityShare: parseFloat(equityShare) || 0,
      initialInvestment: parseFloat(initialInvestment) || 0,
      contactPerson: (contactPerson || name).trim(),
      status: status || 'Active', // Active, Suspended, Archived
      joinedDate: new Date().toISOString().split('T')[0]
    };
    this.data.users.push(newPartner);
    this.saveData();
    return newPartner;
  }

  updatePartner(id, updates) {
    const idx = this.data.users.findIndex(u => u.id === id);
    if (idx !== -1) {
      const existing = this.data.users[idx];
      // Check if email changed and is taken by another user
      if (updates.email && updates.email.trim().toLowerCase() !== existing.email.toLowerCase()) {
        const emailTaken = this.data.users.some(u => u.id !== id && u.email.toLowerCase() === updates.email.trim().toLowerCase());
        if (emailTaken) {
          throw new Error('This email address is already in use by another user.');
        }
      }

      this.data.users[idx] = {
        ...existing,
        name: updates.name !== undefined ? updates.name.trim() : existing.name,
        email: updates.email !== undefined ? updates.email.trim().toLowerCase() : existing.email,
        password: updates.password !== undefined && updates.password.trim() ? updates.password.trim() : existing.password,
        equityShare: updates.equityShare !== undefined ? parseFloat(updates.equityShare) : existing.equityShare,
        initialInvestment: updates.initialInvestment !== undefined ? parseFloat(updates.initialInvestment) : (existing.initialInvestment || 0),
        contactPerson: updates.contactPerson !== undefined ? updates.contactPerson.trim() : existing.contactPerson,
        status: updates.status !== undefined ? updates.status : (existing.status || 'Active')
      };
      this.saveData();
      return this.data.users[idx];
    }
    throw new Error('Partner not found');
  }

  deletePartner(id) {
    if (id === 'usr_admin') {
      throw new Error('The primary admin account cannot be deleted.');
    }
    this.data.users = this.data.users.filter(u => u.id !== id);
    this.saveData();
  }

  // --- Full CRUD for Software Products ---

  addSoftware({ name, category, unitPrice, unitsSold, devCost, status, releaseDate, description, features, techStack, targetAudience, caseStudyUrl }) {
    const price = Number(unitPrice) || 0;
    const sold = Number(unitsSold) || 0;
    const cost = Number(devCost) || 0;
    const revenue = price * sold;
    const profit = Math.max(0, revenue - cost);

    const newSw = {
      id: 'sw_' + Date.now(),
      name: name.trim(),
      category: (category || 'Software Solution').trim(),
      unitPrice: price,
      unitsSold: sold,
      devCost: cost,
      totalRevenue: revenue,
      netProfit: profit,
      status: status || 'Active', // Active, In Development, Sunset
      releaseDate: releaseDate || new Date().toISOString().substring(0, 7),
      description: (description || 'Proprietary enterprise software built and commercialized by Lems Technologies.').trim(),
      features: Array.isArray(features) ? features : (features ? features.split('\n').filter(Boolean) : [
        'Enterprise-grade scalable software architecture',
        'Built with modern high-performance frameworks',
        'End-to-end data encryption and audit compliance'
      ]),
      techStack: Array.isArray(techStack) ? techStack : (techStack ? techStack.split(',').map(s => s.trim()).filter(Boolean) : ['React', 'Python', 'PostgreSQL']),
      targetAudience: (targetAudience || 'Enterprise and commercial business clients').trim(),
      caseStudyUrl: caseStudyUrl || ''
    };
    this.data.softwareProducts.unshift(newSw);
    this.saveData();
    return newSw;
  }

  updateSoftware(id, updates) {
    const idx = this.data.softwareProducts.findIndex(s => s.id === id);
    if (idx !== -1) {
      const sw = this.data.softwareProducts[idx];
      const price = updates.unitPrice !== undefined ? Number(updates.unitPrice) : sw.unitPrice;
      const sold = updates.unitsSold !== undefined ? Number(updates.unitsSold) : sw.unitsSold;
      const cost = updates.devCost !== undefined ? Number(updates.devCost) : sw.devCost;
      const revenue = price * sold;
      const profit = Math.max(0, revenue - cost);

      this.data.softwareProducts[idx] = {
        ...sw,
        name: updates.name !== undefined ? updates.name.trim() : sw.name,
        category: updates.category !== undefined ? updates.category.trim() : sw.category,
        status: updates.status !== undefined ? updates.status : sw.status,
        releaseDate: updates.releaseDate !== undefined ? updates.releaseDate : sw.releaseDate,
        description: updates.description !== undefined ? updates.description.trim() : sw.description,
        features: updates.features !== undefined ? (Array.isArray(updates.features) ? updates.features : updates.features.split('\n').filter(Boolean)) : sw.features,
        techStack: updates.techStack !== undefined ? (Array.isArray(updates.techStack) ? updates.techStack : updates.techStack.split(',').map(s => s.trim()).filter(Boolean)) : sw.techStack,
        targetAudience: updates.targetAudience !== undefined ? updates.targetAudience.trim() : sw.targetAudience,
        caseStudyUrl: updates.caseStudyUrl !== undefined ? updates.caseStudyUrl.trim() : sw.caseStudyUrl,
        unitPrice: price,
        unitsSold: sold,
        devCost: cost,
        totalRevenue: revenue,
        netProfit: profit
      };
      this.saveData();
      return this.data.softwareProducts[idx];
    }
    throw new Error('Software product not found');
  }

  deleteSoftware(id) {
    this.data.softwareProducts = this.data.softwareProducts.filter(s => s.id !== id);
    this.saveData();
  }

  // --- Full CRUD for SaaS Products ---

  addSaas({ name, tagline, status, url, mrr, activeUsers, uptime, growthRate, logo }) {
    const mrrVal = Number(mrr) || 0;
    const arrVal = mrrVal * 12;

    const newSaas = {
      id: 'saas_' + Date.now(),
      name: name.trim(),
      tagline: (tagline || 'Lems Technologies SaaS Asset').trim(),
      status: status || 'live', // live, scaling, beta, development, maintenance
      url: (url || 'https://lemstechnologies.com').trim(),
      logo: (logo || '').trim(),
      mrr: mrrVal,
      arr: arrVal,
      activeUsers: Number(activeUsers) || 0,
      uptime: (uptime || '99.9% uptime').trim(),
      growthRate: (growthRate || '+10% MoM').trim()
    };
    this.data.saasProducts.unshift(newSaas);
    this.saveData();
    return newSaas;
  }

  updateSaas(id, updates) {
    const idx = this.data.saasProducts.findIndex(s => s.id === id);
    if (idx !== -1) {
      const saas = this.data.saasProducts[idx];
      const mrr = updates.mrr !== undefined ? Number(updates.mrr) : saas.mrr;
      const arr = mrr * 12;

      this.data.saasProducts[idx] = {
        ...saas,
        name: updates.name !== undefined ? updates.name.trim() : saas.name,
        tagline: updates.tagline !== undefined ? updates.tagline.trim() : saas.tagline,
        status: updates.status !== undefined ? updates.status : saas.status,
        url: updates.url !== undefined ? updates.url.trim() : saas.url,
        logo: updates.logo !== undefined ? updates.logo.trim() : (saas.logo || ''),
        activeUsers: updates.activeUsers !== undefined ? Number(updates.activeUsers) : saas.activeUsers,
        uptime: updates.uptime !== undefined ? updates.uptime.trim() : saas.uptime,
        growthRate: updates.growthRate !== undefined ? updates.growthRate.trim() : saas.growthRate,
        mrr,
        arr
      };
      this.saveData();
      return this.data.saasProducts[idx];
    }
    throw new Error('SaaS platform not found');
  }

  deleteSaas(id) {
    this.data.saasProducts = this.data.saasProducts.filter(s => s.id !== id);
    this.saveData();
  }

  // --- Financial Parameters Update (Admin) ---
  updateFinancials({ retainedEarningsPercentage, fiscalPeriod }) {
    if (retainedEarningsPercentage !== undefined) {
      this.data.financials.retainedEarningsPercentage = Math.max(0, Math.min(100, parseFloat(retainedEarningsPercentage)));
    }
    if (fiscalPeriod) {
      this.data.financials.fiscalPeriod = fiscalPeriod.trim();
    }
    this.saveData(this.data, `Updated global financials (Reserve ${this.data.financials.retainedEarningsPercentage}%, ${this.data.financials.fiscalPeriod})`);
  }

  updateExchangeRates({ NGN, EUR, GBP }) {
    if (!this.data.currencies) return;
    if (NGN !== undefined && Number(NGN) > 0 && this.data.currencies.NGN) {
      this.data.currencies.NGN.rate = Number(NGN);
    }
    if (EUR !== undefined && Number(EUR) > 0 && this.data.currencies.EUR) {
      this.data.currencies.EUR.rate = Number(EUR);
    }
    if (GBP !== undefined && Number(GBP) > 0 && this.data.currencies.GBP) {
      this.data.currencies.GBP.rate = Number(GBP);
    }
    this.saveData(this.data, `Updated FX rates (NGN ${this.data.currencies.NGN?.rate}, EUR ${this.data.currencies.EUR?.rate}, GBP ${this.data.currencies.GBP?.rate})`);
  }

  // --- Announcements (Full CRUD) ---
  addAnnouncement({ title, body, category, isPinned }) {
    const newAnn = {
      id: 'ann_' + Date.now(),
      title: title.trim(),
      body: body.trim(),
      category: (category || 'EXECUTIVE UPDATE').toUpperCase(),
      badgeColor: 'emerald',
      author: 'Lems Technologies Executive Board',
      authorRole: 'Office of the Managing Director',
      readTime: '2 min read',
      isPinned: Boolean(isPinned),
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    };
    this.data.announcements.unshift(newAnn);
    this.saveData(this.data, `Published bulletin: "${newAnn.title}"`);
    return newAnn;
  }

  updateAnnouncement(id, updates) {
    const idx = this.data.announcements.findIndex(a => a.id === id);
    if (idx === -1) return null;
    const prev = this.data.announcements[idx];
    this.data.announcements[idx] = {
      ...prev,
      title: updates.title !== undefined ? updates.title.trim() : prev.title,
      body: updates.body !== undefined ? updates.body.trim() : prev.body,
      category: updates.category !== undefined ? updates.category.toUpperCase() : prev.category,
      isPinned: updates.isPinned !== undefined ? Boolean(updates.isPinned) : prev.isPinned
    };
    this.saveData(this.data, `Updated bulletin: "${this.data.announcements[idx].title}"`);
    return this.data.announcements[idx];
  }

  togglePinAnnouncement(id) {
    const idx = this.data.announcements.findIndex(a => a.id === id);
    if (idx === -1) return;
    this.data.announcements[idx].isPinned = !this.data.announcements[idx].isPinned;
    this.saveData(this.data, `${this.data.announcements[idx].isPinned ? 'Pinned' : 'Unpinned'} bulletin: "${this.data.announcements[idx].title}"`);
  }

  deleteAnnouncement(id) {
    const target = this.data.announcements.find(a => a.id === id);
    this.data.announcements = this.data.announcements.filter(a => a.id !== id);
    this.saveData(this.data, target ? `Deleted bulletin: "${target.title}"` : 'Deleted bulletin');
  }

  // --- Payout History (Admin CRUD) ---
  addPayout({ partnerId, amount, date, reference, status, note }) {
    const partner = this.data.users.find(u => u.id === partnerId);
    const newPay = {
      id: 'pay_' + Date.now(),
      partnerId: partnerId || '',
      partnerName: partner ? partner.name : 'Partner',
      amount: Number(amount) || 0,
      date: date || new Date().toISOString().slice(0, 10),
      reference: (reference || `LT-DIV-${Date.now().toString().slice(-4)}`).trim(),
      status: status || 'Paid',
      note: (note || '').trim()
    };
    this.data.payouts.unshift(newPay);
    this.saveData(this.data, `Logged payout (${newPay.status}) for ${newPay.partnerName}`);
    return newPay;
  }

  deletePayout(id) {
    this.data.payouts = this.data.payouts.filter(p => p.id !== id);
    this.saveData(this.data, 'Removed payout record');
  }

  // --- Document Vault (Admin CRUD) ---
  addDocument({ title, category, date, url, summary, fileName }) {
    const newDoc = {
      id: 'doc_' + Date.now(),
      title: title.trim(),
      category: category || 'Quarterly Report',
      date: date || new Date().toISOString().slice(0, 10),
      url: (url || '#').trim(),
      fileName: (fileName || '').trim(),
      summary: (summary || '').trim()
    };
    this.data.documents.unshift(newDoc);
    this.saveData(this.data, `Added document: "${newDoc.title}"`);
    return newDoc;
  }

  updateDocument(id, updates) {
    const idx = this.data.documents.findIndex(d => d.id === id);
    if (idx === -1) return null;
    const prev = this.data.documents[idx];
    this.data.documents[idx] = {
      ...prev,
      title: updates.title !== undefined ? updates.title.trim() : prev.title,
      category: updates.category !== undefined ? updates.category : prev.category,
      date: updates.date !== undefined ? updates.date : prev.date,
      url: updates.url !== undefined ? updates.url.trim() : prev.url,
      fileName: updates.fileName !== undefined ? updates.fileName.trim() : (prev.fileName || ''),
      summary: updates.summary !== undefined ? updates.summary.trim() : prev.summary
    };
    this.saveData(this.data, `Updated document: "${this.data.documents[idx].title}"`);
    return this.data.documents[idx];
  }

  deleteDocument(id) {
    const target = this.data.documents.find(d => d.id === id);
    this.data.documents = this.data.documents.filter(d => d.id !== id);
    this.saveData(this.data, target ? `Deleted document: "${target.title}"` : 'Deleted document');
  }

  // --- Product Roadmap / Pipeline (Admin CRUD) ---
  addPipelineItem({ name, category, stage, targetLaunch, estMonthlyRevenue, summary }) {
    const item = {
      id: 'pipe_' + Date.now(),
      name: name.trim(),
      category: (category || 'Enterprise').trim(),
      stage: stage || 'Discovery',
      targetLaunch: (targetLaunch || 'TBD').trim(),
      estMonthlyRevenue: Number(estMonthlyRevenue) || 0,
      summary: (summary || '').trim()
    };
    this.data.pipeline.unshift(item);
    this.saveData(this.data, `Added pipeline item: "${item.name}"`);
    return item;
  }

  updatePipelineItem(id, updates) {
    const idx = this.data.pipeline.findIndex(p => p.id === id);
    if (idx === -1) return null;
    const prev = this.data.pipeline[idx];
    this.data.pipeline[idx] = {
      ...prev,
      name: updates.name !== undefined ? updates.name.trim() : prev.name,
      category: updates.category !== undefined ? updates.category.trim() : prev.category,
      stage: updates.stage !== undefined ? updates.stage : prev.stage,
      targetLaunch: updates.targetLaunch !== undefined ? updates.targetLaunch.trim() : prev.targetLaunch,
      estMonthlyRevenue: updates.estMonthlyRevenue !== undefined ? Number(updates.estMonthlyRevenue) : prev.estMonthlyRevenue,
      summary: updates.summary !== undefined ? updates.summary.trim() : prev.summary
    };
    this.saveData(this.data, `Updated pipeline item: "${this.data.pipeline[idx].name}"`);
    return this.data.pipeline[idx];
  }

  deletePipelineItem(id) {
    const target = this.data.pipeline.find(p => p.id === id);
    this.data.pipeline = this.data.pipeline.filter(p => p.id !== id);
    this.saveData(this.data, target ? `Deleted pipeline item: "${target.name}"` : 'Deleted pipeline item');
  }

  // --- Blog / Insights CMS (Syncs to Homepage & /insights) ---
  syncBlogToCloud() {
    if (window.LemsConfig && window.LemsConfig.isLive && window.LemsConfig.db) {
      try {
        window.LemsConfig.db.collection('publicContent').doc('blogPosts').set({
          posts: this.data.blogPosts,
          updatedAt: new Date().toISOString()
        });
      } catch (e) {
        console.warn('Could not sync blog posts to Firestore:', e);
      }
    }
  }

  addBlogPost({ category, dateLabel, title, excerpt, image, linkLabel, linkUrl, published, featured }) {
    const post = {
      id: 'blog_' + Date.now(),
      category: (category || 'Engineering').trim(),
      dateLabel: (dateLabel || new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })).trim(),
      title: title.trim(),
      excerpt: (excerpt || '').trim(),
      image: (image || 'images/site/news-1.jpg').trim(),
      linkLabel: (linkLabel || 'Read more →').trim(),
      linkUrl: (linkUrl || '/contact').trim(),
      published: published !== false,
      featured: Boolean(featured)
    };
    if (!Array.isArray(this.data.blogPosts)) this.data.blogPosts = [];
    this.data.blogPosts.unshift(post);
    this.saveData(this.data, `Published blog post: "${post.title}"`);
    this.syncBlogToCloud();
    return post;
  }

  updateBlogPost(id, updates) {
    if (!Array.isArray(this.data.blogPosts)) this.data.blogPosts = [];
    const idx = this.data.blogPosts.findIndex(p => p.id === id);
    if (idx === -1) return null;
    const prev = this.data.blogPosts[idx];
    this.data.blogPosts[idx] = {
      ...prev,
      category: updates.category !== undefined ? updates.category.trim() : prev.category,
      dateLabel: updates.dateLabel !== undefined ? updates.dateLabel.trim() : prev.dateLabel,
      title: updates.title !== undefined ? updates.title.trim() : prev.title,
      excerpt: updates.excerpt !== undefined ? updates.excerpt.trim() : prev.excerpt,
      image: updates.image !== undefined ? updates.image.trim() : prev.image,
      linkLabel: updates.linkLabel !== undefined ? updates.linkLabel.trim() : prev.linkLabel,
      linkUrl: updates.linkUrl !== undefined ? updates.linkUrl.trim() : prev.linkUrl,
      published: updates.published !== undefined ? Boolean(updates.published) : prev.published,
      featured: updates.featured !== undefined ? Boolean(updates.featured) : prev.featured
    };
    this.saveData(this.data, `Updated blog post: "${this.data.blogPosts[idx].title}"`);
    this.syncBlogToCloud();
    return this.data.blogPosts[idx];
  }

  deleteBlogPost(id) {
    if (!Array.isArray(this.data.blogPosts)) return;
    const target = this.data.blogPosts.find(p => p.id === id);
    this.data.blogPosts = this.data.blogPosts.filter(p => p.id !== id);
    this.saveData(this.data, target ? `Deleted blog post: "${target.title}"` : 'Deleted blog post');
    this.syncBlogToCloud();
  }
}

window.lemsStore = new Store();
