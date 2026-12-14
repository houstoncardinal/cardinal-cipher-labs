// SEO Configuration for Cardinal Consulting
// Google E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness) Compliant
// Enhanced with LocalBusiness, Review, and Rich Snippet data

/** Cities in the Greater Houston area we serve: used in LocalBusiness schema (areaServed). */
export const serviceAreaCities = [
  "Houston", "Katy", "Sugar Land", "The Woodlands", "Pearland", "Cypress", "Spring", "Bellaire",
  "Pasadena", "League City", "Missouri City", "Friendswood", "Tomball", "Conroe", "Humble", "Kingwood",
];

export const siteConfig = {
  name: 'Cardinal Consulting',
  legalName: 'Cardinal Consulting LLC',
  description: "Cardinal Consulting designs, builds, and grows digital businesses from Houston, TX: websites, mobile apps, branding, SEO, social media, AI automation, and technical consulting.",
  url: 'https://www.visitcardinal.com',
  ogImage: 'https://www.visitcardinal.com/og-image.jpg',
  /** Square brand mark (Google prefers a square logo of at least 112×112) */
  logo: 'https://www.visitcardinal.com/brand/cardinal-consulting-mark-512.png',
  /** Full-color wordmark, used on light backgrounds */
  wordmark: 'https://www.visitcardinal.com/brand/cardinal-consulting-logo.png',
  /**
   * Official profiles emitted as schema.org `sameAs`. Only add URLs for accounts that exist
   * and that you control — Google uses these to connect your Knowledge Panel.
   */
  verifiedProfiles: [
    // Confirmed 2026-11-21: the Facebook page and Instagram account connected to the business's
    // Windsor.ai workspace. Add a company LinkedIn, Clutch, Yelp etc. here once those profiles are live.
    // (Hunain's personal LinkedIn, confirmed by him 2026-12-13, lives in founder-story.ts.)
    'https://www.facebook.com/1853073011682492',
    'https://www.instagram.com/cardinalhouston/',
  ] as string[],
  /**
   * Your Google Business Profile map link (Google Maps → your listing → Share → Copy link, e.g.
   * https://maps.app.goo.gl/… or https://www.google.com/maps?cid=…). Emitted as schema.org `hasMap`,
   * which ties this website to your map listing — the strongest local ranking signal for
   * "web design Houston" map-pack results. Leave empty until the listing is verified.
   */
  // Verified 2026-12-14 from the live Maps listing "Cardinal Consulting | Web Design Company"
  // (place ID ChIJIVhpJ2LBQIYRIbZF1FN9C4Q). The cid link is Google's permanent URL for the listing.
  mapsUrl: 'https://www.google.com/maps?cid=9514836436747400737',
  /**
   * Where clients can leave a review (shown on /review and in admin → Search growth). Paste the
   * Google review link (Business Profile → "Ask for reviews") as soon as the profile is verified;
   * add Clutch, Yelp etc. when those profiles exist. Every client sees every option: Google's
   * policies forbid sending only happy customers to Google ("review gating").
   */
  reviewLinks: [
    { name: 'Google', url: 'https://search.google.com/local/writereview?placeid=ChIJIVhpJ2LBQIYRIbZF1FN9C4Q' },
    { name: 'Facebook', url: 'https://www.facebook.com/1853073011682492/reviews' },
  ] as { name: string; url: string }[],
  
  // Only profiles that exist. (twitter.com/cardinalconsult and facebook.com/cardinalconsulting do not.)
  links: {
    facebook: 'https://www.facebook.com/1853073011682492',
    instagram: 'https://www.instagram.com/cardinalhouston/',
  },
  
  contact: {
    email: 'Hunain@visitcardinal.com',
    supportEmail: 'Hunain@visitcardinal.com',
    phone: '+1-281-901-7016',
    formattedPhone: '(281) 901-7016',
    fax: '+1-281-901-7017',
    address: {
      // Matches the Google Business Profile (suite included) so name, address and phone agree everywhere.
      streetAddress: '2100 West Loop S Fwy, Suite 1110',
      addressLocality: 'Houston',
      addressRegion: 'TX',
      postalCode: '77027',
      addressCountry: 'US',
    },
    geo: {
      // The Business Profile's map pin
      latitude: 29.7459,
      longitude: -95.4579,
    },
  },
  
  business: {
    foundingDate: '2020-01-01',
    industry: 'Software Development & Consulting',
    numberOfEmployees: '2-10',
    slogan: 'Engineering Excellence, Delivered.',
    priceRange: '$$$',
    openingHours: [
      { dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '18:00' },
      { dayOfWeek: ['Saturday', 'Sunday'], opens: '00:00', closes: '00:00', note: 'By appointment only' },
    ],
    paymentAccepted: ['Cash', 'Credit Card', 'Wire Transfer', 'ACH', 'Check'],
    currenciesAccepted: ['USD'],
    areaServed: [
      { type: 'City', name: 'Houston', region: 'TX' },
      { type: 'State', name: 'Texas' },
      { type: 'Country', name: 'United States' },
      { type: 'Region', name: 'North America' },
      { type: 'Region', name: 'Europe' },
      { type: 'Region', name: 'Asia Pacific' },
    ],
  },
  
  expertise: {
    specialties: [
      'Enterprise Software Development',
      'Cloud Architecture & Migration',
      'AI & Machine Learning Integration',
      'Digital Transformation',
      'DevOps & Infrastructure',
      'Cybersecurity Solutions',
      'Custom Web Development',
      'Mobile App Development',
      'SEO & Analytics',
      'Digital Marketing',
      'Brand Identity Design',
      'UX/UI Design',
    ],
    languages: ['English', 'Spanish'],
  },
  
  team: [
    {
      name: 'Hunain Qureshi',
      role: 'Founder & CEO',
      email: 'Hunain@visitcardinal.com',
      expertise: ['Web Design Houston', 'App Development', 'SEO Strategy', 'Cloud Architecture', 'AI/ML', 'Enterprise Architecture'],
      credentials: [
        'MS Computer Science - Stanford University',
        'AWS Solutions Architect Professional',
        'Google Cloud Professional Architect',
        '15+ Years Software Engineering Experience',
        'Google Analytics Certified',
        'HubSpot SEO Certified',
      ],
      image: '/team/hunain-qureshi.jpg',
      linkedin: 'https://www.linkedin.com/in/hunain-m-qureshi/',
      twitter: 'https://twitter.com/cardinalconsult',
      description: "Hunain Qureshi is the Founder and CEO of Cardinal Consulting, a Houston-based web design, app development, and digital growth firm. With 15+ years of software engineering experience and a Stanford MS in Computer Science, he leads a team that has delivered 750+ websites, mobile apps, and SEO campaigns for Houston businesses across all industries.",
      worksFor: 'Cardinal Consulting LLC',
      location: 'Houston, TX',
    },
  ],
  
  
  socialProfiles: [
    'https://www.facebook.com/1853073011682492',
    'https://www.instagram.com/cardinalhouston/',
  ],
  
  portfolio: [
    {
      name: 'ClearLedger Solutions',
      description: 'Trusted financial partner specializing in accurate, reliable, and transparent bookkeeping services.',
      url: 'https://www.yourclearledger.com',
      image: '/portfolio/clearledger.webp',
      category: 'Bookkeeping Services',
      technologies: ['Next.js', 'Supabase', 'Tailwind CSS'],
    },
  ],
};

export const services = [
  {
    name: 'Custom Website Development',
    description: 'Professional, responsive websites built with modern technologies. Houston small business websites start at $1,500, with custom e-commerce stores starting at $3,500.',
    provider: siteConfig.name,
    serviceType: 'WebDevelopment',
    category: 'Web Development',
    areaServed: ['North America', 'Europe', 'Asia Pacific'],
    offers: {
      price: '1500',
      priceCurrency: 'USD',
      priceSpecification: 'Starting at',
    },
    duration: 'P4W', // ISO 8601 duration - 4 weeks
    features: ['Responsive Design', 'SEO Optimization', 'CMS Integration', 'E-commerce Ready'],
  },
  {
    name: 'Mobile & Web Applications',
    description: 'Custom mobile apps and web applications that streamline business operations, with deployment and management help available.',
    provider: siteConfig.name,
    serviceType: 'SoftwareDevelopment',
    category: 'Mobile Apps',
    areaServed: ['North America', 'Europe', 'Asia Pacific'],
    offers: {
      price: '5000',
      priceCurrency: 'USD',
      priceSpecification: 'Starting at',
    },
    duration: 'P8W',
    features: ['iOS & Android', 'Cross-Platform', 'API Development', 'Cloud Integration'],
  },
  {
    name: 'SEO & Analytics Services',
    description: 'Comprehensive SEO optimization and analytics solutions that drive real results and qualified traffic.',
    provider: siteConfig.name,
    serviceType: 'SEOService',
    category: 'SEO & Analytics',
    areaServed: ['North America', 'Europe', 'Asia Pacific'],
    offers: {
      price: 'Contact for Quote',
      priceCurrency: 'USD',
      priceSpecification: 'Monthly retainer',
    },
    duration: 'P1M',
    features: ['Technical SEO', 'Schema Markup', 'Analytics Setup', 'Ranking Strategy'],
  },
  {
    name: 'Digital Marketing Campaigns',
    description: 'Strategic digital marketing campaigns that drive growth. From social media to email marketing with measurable results.',
    provider: siteConfig.name,
    serviceType: 'MarketingService',
    category: 'Digital Marketing',
    areaServed: ['North America', 'Europe', 'Asia Pacific'],
    offers: {
      price: 'Contact for Quote',
      priceCurrency: 'USD',
      priceSpecification: 'Performance-based',
    },
    duration: 'P1M',
    features: ['PPC Advertising', 'Social Media', 'Email Marketing', 'Content Strategy'],
  },
  {
    name: 'Brand Identity Design',
    description: 'Complete brand identity solutions that make your business stand out. Cohesive visual identities that resonate.',
    provider: siteConfig.name,
    serviceType: 'DesignService',
    category: 'Brand Identity',
    areaServed: ['North America', 'Europe', 'Asia Pacific'],
    offers: {
      price: 'Contact for Quote',
      priceCurrency: 'USD',
      priceSpecification: 'Project-based',
    },
    duration: 'P3W',
    features: ['Logo Design', 'Brand Guidelines', 'Visual Identity', 'Print Collateral'],
  },
  {
    name: 'UX/UI Experience Optimization',
    description: 'User-centered design and interface optimization that creates exceptional digital experiences and drives conversions.',
    provider: siteConfig.name,
    serviceType: 'UXDesignService',
    category: 'UX/UI Design',
    areaServed: ['North America', 'Europe', 'Asia Pacific'],
    offers: {
      price: 'Contact for Quote',
      priceCurrency: 'USD',
      priceSpecification: 'Project-based',
    },
    duration: 'P4W',
    features: ['User Research', 'Interface Design', 'Conversion Optimization', 'A/B Testing'],
  },
  {
    name: 'Cloud Architecture & Migration',
    description: 'Expert cloud infrastructure design and seamless migration strategies for enterprise-scale applications.',
    provider: siteConfig.name,
    serviceType: 'CloudService',
    category: 'Cloud Services',
    areaServed: ['North America', 'Europe', 'Asia Pacific'],
    offers: {
      price: 'Contact for Quote',
      priceCurrency: 'USD',
      priceSpecification: 'Custom pricing',
    },
    duration: 'P12W',
    features: ['AWS/Azure/GCP', 'Migration Strategy', 'Cost Optimization', '24/7 Support'],
  },
  {
    name: 'AI & Machine Learning Integration',
    description: 'Advanced AI/ML solutions tailored to your business needs, from predictive analytics to natural language processing.',
    provider: siteConfig.name,
    serviceType: 'AIService',
    category: 'AI & ML',
    areaServed: ['North America', 'Europe', 'Asia Pacific'],
    offers: {
      price: 'Contact for Quote',
      priceCurrency: 'USD',
      priceSpecification: 'Custom pricing',
    },
    duration: 'P8W',
    features: ['Predictive Analytics', 'NLP', 'Computer Vision', 'Custom Models'],
  },
];

export const faqs = [
  {
    question: 'What industries do you specialize in?',
    answer: 'We specialize in serving enterprise clients across Finance & Banking, Healthcare & Medical, E-commerce & Retail, Manufacturing & Logistics, Technology & SaaS, Education & E-learning, Real Estate & PropTech, and Government & Public Sector.',
  },
  {
    question: 'How long does a typical project take?',
    answer: 'Project timelines vary based on scope and complexity. A typical enterprise application takes 3-6 months from discovery to launch, while smaller projects may take 4-8 weeks. We provide detailed timelines during the consultation phase.',
  },
  {
    question: 'Do you provide ongoing support after project completion?',
    answer: 'Yes, we offer comprehensive maintenance and support packages including 24/7 monitoring, regular updates, security patches, and dedicated technical support to ensure your systems run smoothly.',
  },
  {
    question: 'What is your development process?',
    answer: 'We follow an agile methodology with phases including Discovery & Planning, Design & Architecture, Development & Testing, Deployment, and Ongoing Support. We maintain transparent communication throughout with regular sprint reviews and demos.',
  },
  {
    question: 'How do you ensure data security and compliance?',
    answer: 'We implement industry-leading security practices including SSL/TLS encryption, access controls, regular security audits, and HIPAA-compliant development for healthcare clients. Every project includes secure coding standards, dependency auditing, and vulnerability scanning.',
  },
  {
    question: 'What technologies do you work with?',
    answer: 'We work with modern technology stacks including React, Node.js, Python, AWS, Azure, Kubernetes, Terraform, and more. We select the best technologies based on your specific requirements and long-term goals.',
  },
  {
    question: 'Do you offer free consultations?',
    answer: 'Yes, we offer a free initial consultation to understand your project requirements, discuss potential solutions, and provide a preliminary estimate. There is no obligation to proceed after the consultation.',
  },
  {
    question: 'What is your pricing model?',
    answer: 'We offer flexible pricing models including fixed-price projects, time and materials, and retainer agreements. The best model depends on your project scope, timeline, and requirements. We provide transparent quotes with no hidden fees.',
  },
  {
    question: 'Can you work with our existing team?',
    answer: 'Absolutely. We frequently collaborate with in-house teams to augment capabilities, provide specialized expertise, or help meet tight deadlines. We integrate seamlessly into your existing workflows and communication tools.',
  },
  {
    question: 'What makes Cardinal Consulting different?',
    answer: 'We combine enterprise-grade technical expertise with a client-first approach. Our team brings decades of combined experience from Fortune 500 companies, and we treat every project with the same level of dedication regardless of size.',
  },
];

export const industries = [
  {
    name: 'Healthcare & Medical',
    description: 'HIPAA-compliant solutions for healthcare providers, medical practices, and health tech startups.',
    icon: 'health',
  },
  {
    name: 'Finance & Banking',
    description: 'Secure, compliant financial applications for banks, fintech, and investment firms.',
    icon: 'finance',
  },
  {
    name: 'E-commerce & Retail',
    description: 'Scalable e-commerce platforms and retail management solutions.',
    icon: 'retail',
  },
  {
    name: 'Technology & SaaS',
    description: 'Custom software development and SaaS application architecture.',
    icon: 'tech',
  },
  {
    name: 'Manufacturing & Logistics',
    description: 'Supply chain optimization and manufacturing management systems.',
    icon: 'manufacturing',
  },
  {
    name: 'Real Estate & PropTech',
    description: 'Property management platforms and real estate technology solutions.',
    icon: 'realestate',
  },
];
