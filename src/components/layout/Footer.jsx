import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Globe, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { TekHoodLogo } from '../brand/BrandLogo';
import { useSiteData } from '../../context/SiteDataContext';
import { RevealBlock } from '../motion/MotionPrimitives';

export default function Footer() {
  const { websiteContent } = useSiteData();
  const COMPANY = websiteContent.company;
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0C131F] text-slate-300 border-t-4 border-[#FFD400]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <RevealBlock direction="up" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-10 sm:pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-5">
            <Link to="/" aria-label="UK TekHood Pvt Ltd Home" className="inline-block min-h-[44px]">
              <TekHoodLogo variant="dark" showSubtitle size="md" />
            </Link>
            <p className="text-sm leading-relaxed text-slate-300 max-w-sm">
              {COMPANY.tagline} — {COMPANY.closingTagline}
            </p>
            <p className="font-kannada text-xs text-[#FFD400]">
              {COMPANY.kannadaHeroBanner}
            </p>
            <div className="space-y-1.5 text-sm text-slate-300">
              <div className="flex items-start gap-2.5 py-1">
                <MapPin className="h-4 w-4 text-[#FFD400] shrink-0 mt-0.5" />
                <span>{COMPANY.region}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#E61626] shrink-0" />
                <a href={`tel:${COMPANY.phone.replace(/\s+/g, '')}`} className="inline-flex min-h-[38px] items-center hover:text-white transition-colors">
                  {COMPANY.phone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#FF6B00] shrink-0" />
                <a href={`mailto:${COMPANY.email}`} className="inline-flex min-h-[38px] items-center hover:text-white transition-colors">
                  {COMPANY.email}
                </a>
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-[#FFD400]" />
                  {COMPANY.domain}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Instagram className="h-3.5 w-3.5 text-[#E61626]" />
                  {COMPANY.instagram}
                </span>
              </div>
            </div>
          </div>

          {/* Divisions */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Business Divisions
            </h3>
            <ul className="space-y-0.5 text-sm">
              <li>
                <Link to="/it-services" className="inline-flex min-h-[38px] items-center hover:text-white transition-colors">
                  IT Services & ERP Suites
                </Link>
              </li>
              <li>
                <Link to="/saas-products" className="inline-flex min-h-[38px] items-center hover:text-white transition-colors">
                  SaaS Products Engineering
                </Link>
              </li>
              <li>
                <Link to="/digital-platforms" className="inline-flex min-h-[38px] items-center hover:text-white transition-colors">
                  Digital Platforms & Mobile Apps
                </Link>
              </li>
              <li>
                <Link to="/products" className="inline-flex min-h-[38px] items-center hover:text-white transition-colors">
                  Cloud & Product Ventures
                </Link>
              </li>
            </ul>
          </div>

          {/* Products & Portfolio */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Ecosystem
            </h3>
            <ul className="space-y-0.5 text-sm">
              <li>
                <Link
                  to="/products/uk-rentserve"
                  className="inline-flex min-h-[38px] items-center gap-1 text-[#FFD400] hover:text-white transition-colors font-medium"
                >
                  <span>UK RentServe</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
              <li>
                <Link to="/products" className="inline-flex min-h-[38px] items-center hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/case-studies" className="inline-flex min-h-[38px] items-center hover:text-white transition-colors">
                  Case Studies
                </Link>
              </li>
              <li>
                <Link to="/insights" className="inline-flex min-h-[38px] items-center hover:text-white transition-colors">
                  Insights & Blogs
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Legal */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Organization
            </h3>
            <ul className="space-y-0.5 text-sm">
              <li>
                <Link to="/about" className="inline-flex min-h-[38px] items-center hover:text-white transition-colors">
                  About UK TekHood
                </Link>
              </li>
              <li>
                <Link to="/careers" className="inline-flex min-h-[38px] items-center hover:text-white transition-colors">
                  Careers & Engineering Culture
                </Link>
              </li>
              <li>
                <Link to="/contact" className="inline-flex min-h-[38px] items-center hover:text-white transition-colors">
                  Contact & Business Enquiry
                </Link>
              </li>
              <li>
                <Link to="/legal" className="inline-flex min-h-[38px] items-center hover:text-white transition-colors">
                  Privacy Policy & Terms
                </Link>
              </li>
            </ul>
          </div>
        </RevealBlock>

        {/* Bottom Legal Bar */}
        <div className="pt-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {year} {COMPANY.legalName} — {COMPANY.closingTagline}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/privacy-policy" className="inline-flex min-h-[36px] items-center hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms-of-service" className="inline-flex min-h-[36px] items-center hover:text-white transition-colors">
              Terms of Service
            </Link>
            <Link to="/contact" className="inline-flex min-h-[36px] items-center hover:text-white transition-colors">
              Karnataka Support Desk
            </Link>
            <Link to="/admin" className="inline-flex min-h-[36px] items-center text-[#FFD400] hover:text-white transition-colors font-semibold">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
