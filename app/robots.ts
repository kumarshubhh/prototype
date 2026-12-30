import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/reporter', '/api/'],
    },
    sitemap: 'https://enews24ukandup.demo/sitemap.xml',
  };
}
