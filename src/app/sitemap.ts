import type { MetadataRoute } from 'next';
import { sitemapPages } from '@/lib/siteUrls';

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapPages();
}
