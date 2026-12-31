import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, ShieldAlert } from 'lucide-react';
import PageMeta from '../components/common/PageMeta';

export default function NotFoundPage() {
  return (
    <>
      <PageMeta
        title="Page Not Found"
        description="The requested route could not be found on UK TekHood Pvt Ltd."
        path="/404"
        robots="noindex, nofollow"
      />

      <section className="min-h-[70vh] flex items-center justify-center bg-gradient-to-b from-[#FFFDF9] via-[#FAF5EC] to-[#FFFDF9] bg-arch-grid-light px-4 py-16">
        <div className="max-w-lg w-full rounded-2xl border border-[#E7DEC9] bg-white p-8 sm:p-10 text-center space-y-5 shadow-sm">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#E61626]/10 text-[#E61626]">
            <ShieldAlert className="h-6 w-6" />
          </span>

          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E61626]">
              404 · Route Not Found
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0C131F]">
              This page does not exist or is restricted.
            </h1>
            <p className="text-sm leading-relaxed text-[#4C5766]">
              The URL you requested is not an active public route. Return to the main corporate portal or inspect our product ecosystem.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/"
              className="min-h-[46px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#E61626] px-6 text-sm font-semibold text-white hover:bg-[#C4101E] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Return Home</span>
            </Link>
            <Link
              to="/products"
              className="min-h-[46px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[#E7DEC9] bg-[#FAF8F4] px-6 text-sm font-semibold text-[#0C131F] hover:border-[#0C131F] transition-colors"
            >
              <Compass className="h-4 w-4 text-[#E61626]" />
              <span>Explore Products</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
