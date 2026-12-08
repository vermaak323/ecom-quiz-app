const MODULES = Object.freeze({
  MODULE_1: 'Module 1 — Introduction to E-Commerce',
  MODULE_2: 'Module 2 — E-Commerce Infrastructure',
});

/**
 * Server-side 20-MCQ Question Bank for CEC2001 (Introduction to E-Commerce).
 * SECURITY NOTE: Never expose `correctOption` or `explanation` before submission.
 */
const QUESTION_BANK = Object.freeze([
  // ============================================================================
  // Module 1 — Introduction to E-Commerce (Q1–Q10)
  // ============================================================================
  {
    id: 1,
    module: MODULES.MODULE_1,
    question:
      'Which distinguishing characteristic of E-Commerce refers to the availability of digital marketplaces anytime and anywhere, eliminating geographical and temporal constraints?',
    options: {
      A: 'Ubiquity',
      B: 'Information density',
      C: 'Personalization',
      D: 'Richness',
    },
    correctOption: 'A',
    explanation:
      'Ubiquity means E-Commerce is available virtually everywhere and at all times via desktop and mobile devices, removing traditional physical market boundaries.',
  },
  {
    id: 2,
    module: MODULES.MODULE_1,
    question:
      'A specialized cloud-software vendor sells annual procurement and inventory-management licenses exclusively to manufacturing enterprises through a negotiated contract portal. Which E-Commerce model best describes this transaction?',
    options: {
      A: 'B2C (Business-to-Consumer)',
      B: 'B2B (Business-to-Business)',
      C: 'C2C (Consumer-to-Consumer)',
      D: 'C2B (Consumer-to-Business)',
    },
    correctOption: 'B',
    explanation:
      'Business-to-Business (B2B) E-Commerce encompasses commercial transactions conducted electronically between organizations, such as enterprise software licensing and wholesale procurement.',
  },
  {
    id: 3,
    module: MODULES.MODULE_1,
    question:
      'In a Consumer-to-Consumer (C2C) marketplace such as an online auction or peer-to-peer classifieds platform, what is the primary economic role of the platform operator?',
    options: {
      A: 'Purchasing inventory in bulk from manufacturers for direct retail resale',
      B: 'Setting fixed wholesale price floors for enterprise supply chains',
      C: 'Acting as a digital intermediary that provides listing, discovery, trust, and payment infrastructure between individual buyers and sellers',
      D: 'Providing raw telecommunications fiber to regional Internet Service Providers',
    },
    correctOption: 'C',
    explanation:
      'C2C platforms act as market makers/intermediaries enabling individual consumers to transact with one another while providing search, escrow/payment, and reputation mechanisms.',
  },
  {
    id: 4,
    module: MODULES.MODULE_1,
    question:
      'How does "price transparency" as a feature of E-Commerce information density directly affect competitive market dynamics?',
    options: {
      A: 'It forces all online merchants to charge identical prices mandated by regulators',
      B: 'It lowers buyers’ search costs, making it easier to compare prices across competing sellers and reducing price dispersion',
      C: 'It prevents sellers from offering personalized discounts or dynamic pricing',
      D: 'It increases transaction costs by requiring manual price verification',
    },
    correctOption: 'B',
    explanation:
      'Information density increases price transparency—buyers can quickly discover and compare prices across vendors, lowering search costs and intensifying price competition.',
  },
  {
    id: 5,
    module: MODULES.MODULE_1,
    question:
      'Which set accurately represents the three broad organizing themes commonly used to analyze E-Commerce ecosystems?',
    options: {
      A: 'Hardware, Middleware, and Firmware',
      B: 'Pricing, Packaging, and Promotion',
      C: 'Accounting, Auditing, and Taxation',
      D: 'Technology, Business, and Society',
    },
    correctOption: 'D',
    explanation:
      'E-Commerce is examined through three interrelated organizing themes: Technology (infrastructure), Business (models, strategy, processes), and Society (ethics, privacy, law, and public policy).',
  },
  {
    id: 6,
    module: MODULES.MODULE_1,
    question:
      'When an established brick-and-mortar retailer integrates online ordering with in-store pickup (BOPIS) and unified inventory visibility, which strategic advantage is it primarily pursuing?',
    options: {
      A: 'Complete disintermediation of physical logistics',
      B: 'Pure-play cost elimination by closing all distribution warehouses',
      C: 'Omnichannel (click-and-mortar) synergy that leverages physical store assets alongside digital convenience',
      D: 'Vertical withdrawal from customer-facing retail operations',
    },
    correctOption: 'C',
    explanation:
      'Click-and-mortar / omnichannel strategies combine physical storefronts and logistics networks with online channels to create seamless customer journeys and fulfillment efficiency.',
  },
  {
    id: 7,
    module: MODULES.MODULE_1,
    question:
      'In Porter’s competitive strategy framework applied to E-Commerce, a firm that targets a narrow customer segment with tailored digital experiences and specialized niche products is pursuing which strategy?',
    options: {
      A: 'Focus (Niche) strategy',
      B: 'Broad cost leadership strategy',
      C: 'Mass-market commoditization strategy',
      D: 'Horizontal monopoly strategy',
    },
    correctOption: 'A',
    explanation:
      'A focus strategy concentrates on serving a specific market niche or segment more effectively or efficiently than broad-market competitors.',
  },
  {
    id: 8,
    module: MODULES.MODULE_1,
    question:
      'Why does deploying an E-Commerce storefront typically require Business Process Reengineering (BPR) rather than merely launching a website?',
    options: {
      A: 'Because websites cannot operate without proprietary mainframe hardware',
      B: 'Because order capture, inventory updates, fulfillment, billing, and customer support workflows must be redesigned and coordinated end-to-end across departments',
      C: 'Because BPR legally eliminates the need for financial accounting controls',
      D: 'Because search engines penalize companies that keep traditional supply chains',
    },
    correctOption: 'B',
    explanation:
      'E-Commerce success depends on synchronizing front-end digital orders with back-end inventory, warehousing, finance, and logistics processes to prevent fulfillment bottlenecks.',
  },
  {
    id: 9,
    module: MODULES.MODULE_1,
    question:
      'Which mechanism most directly improves inter-organizational coordination between a manufacturer and its tier-1 suppliers in a B2B E-Commerce network?',
    options: {
      A: 'Automated Electronic Data Interchange (EDI) or API-driven ERP integration for real-time demand forecasting and replenishment',
      B: 'Replacing purchase orders with unstructured manual phone calls',
      C: 'Restricting suppliers from accessing stock-level notifications',
      D: 'Increasing batch-processing delays between warehouse and accounting teams',
    },
    correctOption: 'A',
    explanation:
      'Automated EDI and API-based ERP integration share real-time inventory, forecast, and order data across supply-chain partners, cutting lead times and bullwhip effects.',
  },
  {
    id: 10,
    module: MODULES.MODULE_1,
    question:
      'Which of the following is a primary distinction between pure-play E-Business internal digitization and E-Commerce?',
    options: {
      A: 'E-Business only applies to non-profit organizations, whereas E-Commerce applies to governments',
      B: 'E-Commerce focuses on digitally enabled commercial transactions across organizational boundaries, whereas E-Business encompasses all internal and external digital processes within a firm',
      C: 'E-Commerce excludes mobile payments, whereas E-Business is restricted to mobile apps',
      D: 'E-Business requires physical retail stores, whereas E-Commerce forbids warehouses',
    },
    correctOption: 'B',
    explanation:
      'E-Commerce involves external commercial exchange of value across boundaries, while E-Business covers the broader digital enablement of internal processes (HR, ERP, production) as well as external commerce.',
  },

  // ============================================================================
  // Module 2 — E-Commerce Infrastructure (Q11–Q20)
  // ============================================================================
  {
    id: 11,
    module: MODULES.MODULE_2,
    question:
      'Which statement accurately distinguishes the Internet from the World Wide Web (Web) in E-Commerce infrastructure?',
    options: {
      A: 'The Web is the physical cabling layer, whereas the Internet is a single desktop browser',
      B: 'The Internet is the global interconnected network of networks using TCP/IP, whereas the Web is an information service running on top of the Internet using HTTP/HTML',
      C: 'The Internet and the Web are identical terms for DNS servers',
      D: 'The Web operates exclusively on cellular towers, whereas the Internet uses only fiber optics',
    },
    correctOption: 'B',
    explanation:
      'The Internet is the underlying global packet-switched network infrastructure (TCP/IP), while the Web is one of the services operating over it via HTTP, URLs, and HTML.',
  },
  {
    id: 12,
    module: MODULES.MODULE_2,
    question:
      'In the hierarchical structure of Internet Service Providers (ISPs), which role do Tier 1 ISPs perform?',
    options: {
      A: 'Selling residential Wi-Fi routers directly to retail shoppers',
      B: 'Hosting merchant shopping-cart templates for small blogs',
      C: 'Operating high-capacity international backbone networks that interconnect via settlement-free peering to form the core of the Internet',
      D: 'Issuing SSL/TLS certificates for commercial domain names',
    },
    correctOption: 'C',
    explanation:
      'Tier 1 ISPs own and operate high-speed backbone networks and exchange traffic with other Tier 1 providers via settlement-free peering, providing global reachability.',
  },
  {
    id: 13,
    module: MODULES.MODULE_2,
    question:
      'Why is HTTPS mandatory rather than plain HTTP on E-Commerce checkout and authentication endpoints?',
    options: {
      A: 'HTTPS wraps HTTP inside TLS encryption, providing confidentiality, data integrity, and server authentication against eavesdropping and tampering',
      B: 'HTTPS compresses product images automatically without needing a CDN',
      C: 'HTTP cannot transmit JSON or HTML form payloads over TCP',
      D: 'HTTPS bypasses DNS resolution to connect directly to client browsers',
    },
    correctOption: 'A',
    explanation:
      'HTTPS uses Transport Layer Security (TLS) to encrypt data in transit, verify the server’s identity via digital certificates, and ensure message integrity.',
  },
  {
    id: 14,
    module: MODULES.MODULE_2,
    question:
      'What is the core responsibility of a web browser’s rendering engine when a shopper visits an E-Commerce storefront?',
    options: {
      A: 'Processing credit card settlements directly with issuing banks',
      B: 'Parsing HTML, CSS, and JavaScript responses from the server to construct the DOM/CSSOM and paint the interactive user interface',
      C: 'Assigning public IPv4 addresses to regional ISPs',
      D: 'Maintaining the merchant’s relational inventory database on the client hard drive',
    },
    correctOption: 'B',
    explanation:
      'A web browser fetches resources via HTTP/HTTPS and uses its rendering and JS engines to parse HTML/CSS/JS into the visual, interactive storefront.',
  },
  {
    id: 15,
    module: MODULES.MODULE_2,
    question:
      'During the initial Systems Development Life Cycle (SDLC) planning phase for an E-Commerce presence, what should be defined first before selecting servers or software?',
    options: {
      A: 'The exact CSS color palette and font families for checkout buttons',
      B: 'The specific brand of rack-mounted load balancers',
      C: 'Clear business objectives, target audience, required system functionalities, and measurable KPIs',
      D: 'Daily social media advertising spend for post-launch promotions',
    },
    correctOption: 'C',
    explanation:
      'Effective E-Commerce planning starts with systems analysis: translating business objectives and target audience needs into clear functional requirements and KPIs before choosing technology.',
  },
  {
    id: 16,
    module: MODULES.MODULE_2,
    question:
      'When scaling E-Commerce server infrastructure to handle seasonal traffic spikes (such as flash sales), what is the primary advantage of horizontal scaling combined with a load balancer over vertical scaling alone?',
    options: {
      A: 'Traffic can be distributed across multiple redundant application servers, improving fault tolerance and elastic capacity beyond a single machine’s hardware ceiling',
      B: 'It eliminates the need for application-level databases or caching',
      C: 'It guarantees zero network latency regardless of user geography',
      D: 'It converts dynamic server APIs into static text files without any code',
    },
    correctOption: 'A',
    explanation:
      'Horizontal scaling adds multiple server instances behind a load balancer, removing single points of failure and overcoming single-node CPU/RAM limits during demand surges.',
  },
  {
    id: 17,
    module: MODULES.MODULE_2,
    question:
      'What is the primary operational benefit of using a Content Management System (CMS) in an E-Commerce platform?',
    options: {
      A: 'It replaces TLS certificates with unencrypted browser cookies',
      B: 'It automatically manufactures and ships physical inventory',
      C: 'It enables non-technical merchandising and editorial teams to create, organize, schedule, and publish product descriptions, banners, and rich media without rewriting core application code',
      D: 'It prevents search engines from indexing product catalog pages',
    },
    correctOption: 'C',
    explanation:
      'A CMS separates content creation and workflow management from underlying application code, empowering business teams to rapidly update catalogs, promotions, and landing pages.',
  },
  {
    id: 18,
    module: MODULES.MODULE_2,
    question:
      'When evaluating whether to build a native mobile application versus relying solely on a mobile website, which capability is distinctly stronger in a native app?',
    options: {
      A: 'Instant discovery through standard search engine indexing without any installation step',
      B: 'Deep integration with device hardware (biometrics, camera, GPS, offline storage) and rich, persistent push notifications',
      C: 'Requiring zero platform-specific codebases or app-store review processes',
      D: 'Eliminating the need for backend REST or GraphQL APIs',
    },
    correctOption: 'B',
    explanation:
      'Native mobile apps provide tighter access to device hardware, smooth offline/cached experiences, and reliable push notifications, though they require app-store distribution.',
  },
  {
    id: 19,
    module: MODULES.MODULE_2,
    question:
      'What core technical principle defines a responsive mobile website (Responsive Web Design) for E-Commerce?',
    options: {
      A: 'Maintaining two completely separate domain names and disconnected HTML codebases for desktop and phone users',
      B: 'Requiring users to install a dedicated desktop emulator before viewing product pages',
      C: 'Using fluid grids, flexible media, and CSS media queries so a single codebase dynamically adapts layout and navigation to any screen size and viewport',
      D: 'Disabling HTTPS and JavaScript on mobile user-agents to save battery',
    },
    correctOption: 'C',
    explanation:
      'Responsive Web Design uses fluid grids, flexible images, and CSS media queries to adapt one unified web codebase smoothly across desktop, tablet, and mobile viewports.',
  },
  {
    id: 20,
    module: MODULES.MODULE_2,
    question:
      'Why do many E-Commerce teams adopt a "mobile-first" approach when designing responsive storefronts?',
    options: {
      A: 'Designing for constrained mobile screens and slower networks first enforces content prioritization, fast load performance, and touch-friendly usability before progressively enhancing for larger viewports',
      B: 'Mobile browsers cannot render CSS stylesheets larger than 1 KB',
      C: 'Desktop monitors no longer support standard HTML5 markup',
      D: 'Mobile-first design removes the need for server-side input validation',
    },
    correctOption: 'A',
    explanation:
      'Mobile-first design prioritizes essential user journeys, performance budgets, and touch ergonomics on small viewports first, then layers additional layout complexity for larger screens.',
  },
]);

const QUESTION_MAP = new Map(QUESTION_BANK.map((q) => [q.id, q]));

/**
 * Returns sanitized questions safe to send to students before submission.
 * Explicitly strips `correctOption` and `explanation`.
 */
function getPublicQuestions() {
  return QUESTION_BANK.map(({ id, module, question, options }) => ({
    id,
    module,
    question,
    options,
  }));
}

module.exports = {
  MODULES,
  QUESTION_BANK,
  QUESTION_MAP,
  TOTAL_QUESTIONS: QUESTION_BANK.length,
  getPublicQuestions,
};
