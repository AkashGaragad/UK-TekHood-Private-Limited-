import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import EnquirySection from '../components/common/EnquirySection';
import { ScrollStaggerGrid, ScrollStaggerItem } from '../components/motion/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';

export default function InsightsPage() {
  const { slug } = useParams();
  const { publishedInsights: INSIGHTS } = useSiteData();
  const [category, setCategory] = useState('All');

  if (slug) {
    const article = INSIGHTS.find((a) => a.slug === slug);
    if (!article) {
      return (
        <>
          <PageMeta
            title="Article Not Found"
            description="The requested insight or announcement could not be found."
            path={`/insights/${encodeURIComponent(slug)}`}
            robots="noindex, nofollow"
          />
          <section className="min-h-[60vh] flex items-center justify-center bg-[#FAF8F4] px-4 py-16">
            <div className="max-w-md w-full rounded-2xl border border-[#E7DEC9] bg-white p-8 text-center space-y-4 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-[#E61626]">404 · Not Found</p>
              <h1 className="font-display text-2xl font-bold text-[#0C131F]">Article not found</h1>
              <p className="text-sm text-[#4C5766]">
                This article or announcement is unavailable or has been unpublished.
              </p>
              <Link
                to="/insights"
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#0C131F] px-5 text-sm font-semibold text-white hover:bg-[#1E2B3E]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>All Insights & Announcements</span>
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

        <article className="bg-[#FAF8F4] py-16 lg:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-8">
            <Link
              to="/insights"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#E61626] hover:text-[#C4101E]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>All Insights & Announcements</span>
            </Link>

            <header className="space-y-4 border-b border-[#E2DDD4] pb-8">
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#667385]">
                <span className="rounded-full bg-[#E61626]/10 px-2.5 py-0.5 text-[#E61626] uppercase tracking-wider">
                  {article.kind === 'announcement' ? 'Announcement' : article.category}
                </span>
                <span>· {article.date}</span>
                <span>· {article.readTime}</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0C131F] leading-[1.14]">
                {article.title}
              </h1>
              <p className="text-sm font-medium text-[#4C5766]">By {article.author}</p>
            </header>

            <div className="space-y-5 text-base leading-[1.78] text-[#1E2B3E]">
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
        title="Insights & Blogs"
        description="Engineering essays, SaaS architecture deep-dives, and digital platform perspectives from UK TekHood Pvt Ltd."
        path="/insights"
      />

      <section className="bg-[#FAF5EC] border-b border-[#E7DEC9] py-14 lg:py-20 bg-arch-grid-light">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
              Insights & Engineering Journal
            </p>
            <h1 className="font-display text-[2rem] leading-[1.1] sm:text-5xl font-extrabold tracking-tight text-[#0C131F]">
              Technical perspectives from our architecture teams.
            </h1>
          </div>

          <div role="tablist" aria-label="Filter insights by category" className="mobile-scroll-tabs gap-2 pb-1 sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                role="tab"
                type="button"
                aria-selected={category === cat}
                onClick={() => setCategory(cat)}
                className={`min-h-[44px] shrink-0 rounded-xl px-4 text-sm font-semibold active:scale-[0.98] transition-all cursor-pointer ${
                  category === cat
                    ? 'bg-[#0C131F] text-white'
                    : 'bg-white border border-[#E7DEC9] text-[#4C5766] hover:text-[#0C131F]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-white">
        <ScrollStaggerGrid className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
          {visible.map((post) => (
            <ScrollStaggerItem key={post.slug}>
              <Link
                to={`/insights/${post.slug}`}
                className="group h-full rounded-2xl border border-[#E7DEC9] bg-[#FFFDF9] p-7 hover:bg-white hover:border-[#E61626] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#667385]">
                    <span className="font-semibold text-[#E61626]">{post.category}</span>
                    <span>{post.readTime}</span>
                  </div>
                  <h2 className="mt-3 font-display text-xl font-bold text-[#0C131F] group-hover:text-[#E61626]">
                    {post.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#4C5766]">{post.excerpt}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#E7DEC9] flex items-center justify-between text-xs font-semibold text-[#0C131F]">
                  <span>{post.date}</span>
                  <span className="inline-flex items-center gap-1 group-hover:text-[#E61626]">
                    Read Article <ArrowRight className="h-3.5 w-3.5" />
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
