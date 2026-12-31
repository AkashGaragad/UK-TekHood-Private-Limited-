import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import EnquirySection from '../components/common/EnquirySection';
import { RevealBlock, ScrollStaggerGrid, ScrollStaggerItem } from '../components/motion/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';

const FALLBACK_COVERS = [
  '/images/blog-product-dev.jpg',
  '/images/blog-networking.jpg',
  '/images/blog-startup-team.jpg',
];

export default function InsightsPage() {
  const { slug } = useParams();
  const { publishedInsights: INSIGHTS, websiteContent } = useSiteData();
  const [category, setCategory] = useState('All');
  const siteImages = websiteContent?.siteImages || {};
  const blogCovers = [
    siteImages.blogCover1 || FALLBACK_COVERS[0],
    siteImages.blogCover2 || FALLBACK_COVERS[1],
    siteImages.blogCover3 || FALLBACK_COVERS[2],
  ];

  if (slug) {
    const article = INSIGHTS.find((a) => a.slug === slug);
    if (!article) {
      return (
        <>
          <PageMeta
            title="Article Not Found"
            description="The requested article or announcement could not be found."
            path={`/insights/${encodeURIComponent(slug)}`}
            robots="noindex, nofollow"
          />
          <section className="min-h-[60vh] flex items-center justify-center bg-[#F8FAFC] px-4 py-16">
            <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-4 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-700">404 · Not Found</p>
              <h1 className="font-display text-2xl font-bold text-[#0F172A]">Article not found</h1>
              <p className="text-sm text-[#475569]">
                This article or announcement is unavailable or has been unpublished.
              </p>
              <Link
                to="/blog"
                className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-[#0B1324] px-5 text-sm font-semibold text-white hover:bg-amber-500 hover:text-[#0B1324] transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>All Articles &amp; Insights</span>
              </Link>
            </div>
          </section>
        </>
      );
    }
    return (
      <>
        <PageMeta
          title={article.title}
          description={article.excerpt}
          path={`/insights/${article.slug}`}
          type="article"
        />

        <section className="bg-[#0B1324] text-white py-14 lg:py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-5">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-sm font-semibold text-amber-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>All Insights &amp; Stories</span>
            </Link>

            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-300">
              <span className="rounded-full bg-amber-500/20 border border-amber-400/30 px-3 py-0.5 text-amber-300 uppercase tracking-wider">
                {article.kind === 'announcement' ? 'Announcement' : article.category}
              </span>
              <span>· {article.date}</span>
              <span>· {article.readTime}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-[1.14]">
              {article.title}
            </h1>
            <p className="text-sm font-medium text-slate-300">By {article.author}</p>
          </div>
        </section>

        <article className="bg-[#F8FAFC] py-12 lg:py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-8">
            {article.coverImage && (
              <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
                <img
                  src={article.coverImage}
                  alt={article.title}
                  width={1200}
                  height={675}
                  className="w-full h-64 sm:h-80 object-cover"
                />
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 space-y-5 text-base leading-[1.8] text-[#1E293B] shadow-xs">
              {article.content.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>
        </article>

        <EnquirySection compact />
      </>
    );
  }

  const dynamicCats = Array.from(new Set(INSIGHTS.map((i) => i.category).filter(Boolean)));
  const categories = ['All', 'Blogs', 'Announcements', ...dynamicCats];
  const visible =
    category === 'All'
      ? INSIGHTS
      : category === 'Blogs'
      ? INSIGHTS.filter((item) => item.kind !== 'announcement')
      : category === 'Announcements'
      ? INSIGHTS.filter((item) => item.kind === 'announcement')
      : INSIGHTS.filter((item) => item.category === category);

  return (
    <>
      <PageMeta
        title="Blog & Insights"
        description="Tech updates, product learnings, troubleshooting guides, and engineering stories from UK TekHood Private Limited."
        path="/blog"
      />

      <section className="relative bg-[#0B1324] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={siteImages.blogHeroBanner || '/images/hero-mountain-sunrise.jpg'}
            alt=""
            width={1600}
            height={900}
            className="h-full w-full object-cover object-center opacity-40"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#070D1B] via-[#0B1324]/90 to-[#0B1324]/50"
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-6">
          <RevealBlock direction="up" className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold text-amber-300">
              Latest Insights &amp; Blog
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              Ideas, Learnings and Real Stories
            </h1>
            <p className="text-base sm:text-lg text-slate-200 max-w-2xl">
              Tech, product updates, troubleshooting guides and behind-the-scenes perspectives from our engineering team.
            </p>
          </RevealBlock>

          <div role="tablist" aria-label="Filter insights by category" className="mobile-scroll-tabs gap-2 pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                role="tab"
                type="button"
                aria-selected={category === cat}
                onClick={() => setCategory(cat)}
                className={`min-h-[42px] shrink-0 rounded-full px-4 text-sm font-semibold active:scale-[0.98] transition-all cursor-pointer ${
                  category === cat
                    ? 'bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-[#0B1324]'
                    : 'bg-white/10 border border-white/15 text-slate-200 hover:bg-white/15'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-[#F8FAFC]">
        <ScrollStaggerGrid className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {visible.map((post, idx) => (
            <ScrollStaggerItem key={post.slug}>
              <Link
                to={`/insights/${post.slug}`}
                className="group h-full rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 bg-slate-900 overflow-hidden">
                    <img
                      src={post.coverImage || blogCovers[idx % blogCovers.length]}
                      alt={post.title}
                      width={640}
                      height={360}
                      loading="lazy"
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute bottom-3 left-3 rounded-md bg-[#0B1324]/85 backdrop-blur-sm px-2.5 py-0.5 text-[11px] font-semibold text-amber-300 border border-white/10">
                      {post.category}
                    </span>
                  </div>
                  <div className="p-6">
                    <h2 className="font-display text-lg font-bold text-[#0F172A] group-hover:text-amber-700 transition-colors leading-snug">
                      {post.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">{post.excerpt}</p>
                  </div>
                </div>
                <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>{post.date} · {post.readTime}</span>
                  <span className="inline-flex items-center gap-1 text-[#0F172A] group-hover:text-amber-600">
                    Read <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            </ScrollStaggerItem>
          ))}
        </ScrollStaggerGrid>
      </section>
    </>
  );
}
