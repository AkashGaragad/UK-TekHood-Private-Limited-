import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Megaphone } from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import { ScrollProgressBar } from '../motion/MotionPrimitives';
import { useSiteData } from '../../context/SiteDataContext';
import { sanitizeInternalPath } from '../../utils/adminSecurity';

export default function AppLayout({ children }) {
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();
  const { websiteContent } = useSiteData();

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] text-[#0C131F]">
        {children}
      </div>
    );
  }

  const banner = websiteContent?.announcementBanner;
  const safeBannerPath = banner?.linkPath ? sanitizeInternalPath(banner.linkPath, '') : '';

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF9] text-[#0C131F]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar />
      <ScrollProgressBar />

      <AnimatePresence initial={false} mode="wait">
        <motion.main
          key={pathname}
          id="main-content"
          tabIndex={-1}
          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? undefined : { opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1 pt-[74px] focus:outline-none"
        >
          {banner?.enabled && banner?.text && (
            <div className="bg-[#0C131F] text-white border-b border-white/10">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E61626] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  <Megaphone className="h-3 w-3" />
                  {banner.badge || 'Announcement'}
                </span>
                <span className="text-slate-200 font-medium">{banner.text}</span>
                {safeBannerPath && (
                  <Link
                    to={safeBannerPath}
                    className="inline-flex items-center gap-1 font-semibold text-[#FFD400] hover:text-[#FFD400] transition-colors"
                  >
                    <span>{banner.linkLabel || 'Read More'}</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                )}
              </div>
            </div>
          )}
          {children}
        </motion.main>
      </AnimatePresence>

      <Footer />
    </div>
  );
}
