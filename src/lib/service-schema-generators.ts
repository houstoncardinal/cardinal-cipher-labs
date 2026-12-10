// Structured data for /services/* pages: the page, its breadcrumb, the Service with its packages
// (Offers), the visible FAQs and the included features. Only things visitors can see on the page.
// No ratings or reviews: Google doesn't show stars for reviews a business publishes about itself,
// and markup must never claim reviews that don't exist. SEOHead adds the Organization and WebSite.
import { siteConfig } from './seo-config';
import { pageUpdated } from './page-dates';
import { priceSpecification } from './services-catalog';

interface ServicePageSchemaConfig {
  serviceName: string;
  serviceDescription: string;
  serviceType: string;
  serviceUrl: string;
  category: string;
  breadcrumbs: { name: string; url: string }[];
  faqs: { question: string; answer: string }[];
  offers: { name: string; price: string; billing?: string; description: string; features: string[] }[];
  duration?: string;
  keywords?: string[];
  features?: { title: string; description: string }[];
}

export function generateServicePageSchemas(config: ServicePageSchemaConfig) {
  const url = config.serviceUrl;
  const schemas: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      name: config.serviceName,
      description: config.serviceDescription,
      url,
      dateModified: pageUpdated(url.replace(siteConfig.url, '') || '/'),
      inLanguage: 'en-US',
      isPartOf: { '@id': `${siteConfig.url}#website` },
      about: { '@id': `${url}#service` },
      mainEntity: { '@id': `${url}#service` },
      breadcrumb: { '@id': `${url}#breadcrumb` },
      publisher: { '@id': `${siteConfig.url}#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: config.breadcrumbs.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: item.url })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': `${url}#service`,
      name: config.serviceName,
      description: config.serviceDescription,
      serviceType: config.serviceType,
      category: config.category,
      url,
      image: siteConfig.ogImage,
      provider: { '@id': `${siteConfig.url}#organization` },
      areaServed: [
        { '@type': 'City', name: 'Houston', containedInPlace: { '@type': 'State', name: 'Texas' } },
        { '@type': 'State', name: 'Texas' },
        { '@type': 'Country', name: 'United States' },
      ],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: `${config.serviceName} Packages`,
        itemListElement: config.offers.map((offer, i) => ({
          '@type': 'Offer',
          position: i + 1,
          name: offer.name,
          description: offer.description,
          priceSpecification: priceSpecification({ price: offer.price, billing: offer.billing ?? '' }),
          itemOffered: { '@type': 'Service', name: offer.name, description: offer.description },
        })),
      },
      ...(config.duration ? { estimatedDuration: config.duration } : {}),
      ...(config.keywords ? { keywords: config.keywords.join(', ') } : {}),
      termsOfService: `${siteConfig.url}/terms-of-service`,
      knowsAbout: siteConfig.expertise.specialties,
    },
  ];

  if (config.faqs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      name: `${config.serviceName}: frequently asked questions`,
      mainEntity: config.faqs.map((faq) => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })),
    });
  }

  if (config.features?.length) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      '@id': `${url}#features`,
      name: `${config.serviceName}: what's included`,
      numberOfItems: config.features.length,
      itemListElement: config.features.map((f, i) => ({ '@type': 'ListItem', position: i + 1, name: f.title, description: f.description })),
    });
  }

  return schemas;
}
