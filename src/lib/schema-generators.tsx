// Schema.org JSON-LD used by the hand-built pages (About, Pricing, Blog index, Careers, ...).
// Service, landing, start and blog pages build their own in their layouts; SEOHead sanitizes all
// of it (no self-published ratings or reviews, one Organization and WebSite entity per page).
// Only mark up what visitors can see on the page (Google's structured data policies).
import { siteConfig } from './seo-config';
import { pageUpdated } from './page-dates';

export function generateWebPageSchema(page: {
  name: string;
  description: string;
  url: string;
  /** Page subtype, so each URL is described by exactly one page entity */
  type?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';
  mainEntity?: { '@id': string };
  datePublished?: string;
  dateModified?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': page.type ?? 'WebPage',
    '@id': `${page.url}#webpage`,
    name: page.name,
    description: page.description,
    url: page.url,
    ...(page.mainEntity ? { mainEntity: page.mainEntity } : {}),
    ...(page.datePublished ? { datePublished: page.datePublished } : {}),
    dateModified: page.dateModified || pageUpdated(page.url.replace(siteConfig.url, '') || '/'),
    inLanguage: 'en-US',
    isPartOf: {
      '@id': `${siteConfig.url}#website`,
    },
    about: {
      '@id': `${siteConfig.url}#organization`,
    },
    publisher: {
      '@id': `${siteConfig.url}#organization`,
    },
    breadcrumb: {
      '@id': `${page.url}#breadcrumb`,
    },
    potentialAction: {
      '@type': 'ReadAction',
      target: page.url,
    },
  };
}

export function generateBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    // One breadcrumb per page: the @id is anchored to the page it describes
    '@id': `${items[items.length - 1]?.url ?? siteConfig.url}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function generatePersonSchemas() {
  return siteConfig.team.map((person) => ({
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${siteConfig.url}#person-${person.name.toLowerCase().replace(/\s+/g, '-')}`,
    name: person.name,
    givenName: person.name.split(' ')[0],
    familyName: person.name.split(' ').slice(1).join(' '),
    jobTitle: person.role,
    email: person.email,
    telephone: siteConfig.contact.phone,
    image: {
      '@type': 'ImageObject',
      url: `${siteConfig.url}${person.image}`,
      width: 400,
      height: 400,
    },
    url: person.linkedin,
    description: person.description,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Houston',
      addressRegion: 'TX',
      addressCountry: 'US',
    },

    // E-E-A-T: Expertise & Credentials
    knowsAbout: person.expertise,
    hasCredential: person.credentials.map((credential) => ({
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: 'Professional Certification',
      name: credential,
    })),
    alumniOf: [
      {
        '@type': 'CollegeOrUniversity',
        name: 'Stanford University',
        url: 'https://www.stanford.edu',
      },
    ],

    // Affiliation with organization
    worksFor: {
      '@id': `${siteConfig.url}#organization`,
    },
    memberOf: {
      '@type': 'Organization',
      name: siteConfig.legalName,
    },

    // Authority signals — all social profiles
    sameAs: [
      person.linkedin,
      ...(person.twitter ? [person.twitter] : []),
      siteConfig.links.facebook,
      siteConfig.links.instagram,
    ].filter(Boolean),
  }));
}

export function generatePortfolioSchemas() {
  return siteConfig.portfolio.map((project, index) => ({
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    '@id': `${siteConfig.url}#portfolio-${index}`,
    name: project.name,
    description: project.description,
    url: project.url,
    image: `${siteConfig.url}${project.image}`,
    creator: {
      '@id': `${siteConfig.url}#organization`,
    },
    genre: project.category,
    keywords: project.technologies.join(', '),
    dateCreated: siteConfig.business.foundingDate,
  }));
}
