import { useEffect } from 'react';
import { useSiteData } from '../../context/SiteDataContext';
import { sanitizeSafeUrl } from '../../utils/adminSecurity';

/**
 * Updates document title, meta description, keywords, robots, Open Graph tags, and JSON-LD schema per route.
 * Automatically merges dynamic SEO metadata overrides managed via the Admin Dashboard.
 */
export default function PageMeta({
  title,
  description,
  keywords,
  ogImage,
  robots,
  path = '/',
  type = 'website',
  schema = null,
}) {
  const { seoMetadata, websiteContent } = useSiteData();
  const seoOverride = seoMetadata?.find((item) => item.path === path);

  const effectiveTitle = seoOverride?.title || title;
  const effectiveDescription = seoOverride?.description || description;
  const effectiveKeywords = seoOverride?.keywords || keywords;
  const effectiveOgImage = seoOverride?.ogImage || ogImage;
  const effectiveRobots = robots || seoOverride?.robots || 'index, follow, max-image-preview:large';
  const companyName = websiteContent?.company?.legalName || 'UK TekHood Private Limited';

  const fullTitle = effectiveTitle
    ? `${effectiveTitle} | ${companyName}`
    : `${companyName} — Building Practical Technology for a Connected World`;

  useEffect(() => {
    document.title = fullTitle;

    const setMeta = (selector, attr, key, value) => {
      if (!value) return;
      let tag = document.querySelector(selector);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attr, key);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', value);
    };

    const pageUrl = `${window.location.origin}${path}`;
    const rawImg = sanitizeSafeUrl(effectiveOgImage || '/images/uk-tekhood-logo-official.jpg', { allowDataImage: false }) || '/images/uk-tekhood-logo-official.jpg';
    const absImg = rawImg.startsWith('http') ? rawImg : `${window.location.origin}${rawImg}`;

    setMeta('meta[name="description"]', 'name', 'description', effectiveDescription);
    setMeta('meta[name="keywords"]', 'name', 'keywords', effectiveKeywords);
    setMeta('meta[name="robots"]', 'name', 'robots', effectiveRobots);
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', effectiveDescription);
    setMeta('meta[property="og:type"]', 'property', 'og:type', type);
    setMeta('meta[property="og:url"]', 'property', 'og:url', pageUrl);
    setMeta('meta[property="og:image"]', 'property', 'og:image', absImg);
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', effectiveDescription);
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', absImg);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', pageUrl);

    const scriptId = 'uk-tekhood-jsonld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    const breadcrumbSchema =
      path !== '/'
        ? {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: window.location.origin,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: effectiveTitle || path.replace(/^\//, ''),
                item: pageUrl,
              },
            ],
          }
        : null;

    const payload =
      schema && breadcrumbSchema
        ? { '@context': 'https://schema.org', '@graph': [schema, breadcrumbSchema] }
        : schema || breadcrumbSchema;

    if (payload) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(payload);
      document.head.appendChild(script);
    }
  }, [
    fullTitle,
    effectiveTitle,
    effectiveDescription,
    effectiveKeywords,
    effectiveOgImage,
    effectiveRobots,
    path,
    type,
    schema,
  ]);

  return null;
}
