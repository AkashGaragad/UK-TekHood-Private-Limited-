import { useEffect } from 'react';
import { useSiteData } from '../../context/SiteDataContext';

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
  const effectiveRobots = robots || seoOverride?.robots || 'index, follow';
  const companyName = websiteContent?.company?.legalName || 'UK TekHood Pvt Ltd';

  const fullTitle = effectiveTitle
    ? `${effectiveTitle} | ${companyName}`
    : `${companyName} — Engineering Technology. Empowering Businesses.`;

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

    setMeta('meta[name="description"]', 'name', 'description', effectiveDescription);
    setMeta('meta[name="keywords"]', 'name', 'keywords', effectiveKeywords);
    setMeta('meta[name="robots"]', 'name', 'robots', effectiveRobots);
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', effectiveDescription);
    setMeta('meta[property="og:type"]', 'property', 'og:type', type);
    setMeta('meta[property="og:url"]', 'property', 'og:url', `${window.location.origin}${path}`);
    if (effectiveOgImage) {
      const absImg = effectiveOgImage.startsWith('http')
        ? effectiveOgImage
        : `${window.location.origin}${effectiveOgImage}`;
      setMeta('meta[property="og:image"]', 'property', 'og:image', absImg);
    }

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `${window.location.origin}${path}`);

    const scriptId = 'uk-tekhood-jsonld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    if (schema) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    }
  }, [
    fullTitle,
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
