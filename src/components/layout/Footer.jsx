import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Github, Instagram, Linkedin, Youtube } from 'lucide-react';
import { TekHoodLogo } from '../brand/BrandLogo';
import { useSiteData } from '../../context/SiteDataContext';
import { validateEmail } from '../../utils/adminSecurity';

export default function Footer() {
  const { websiteContent } = useSiteData();
  const COMPANY = websiteContent.company;
  const year = new Date().getFullYear();

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [emailError, setEmailError] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    const cleaned = newsletterEmail.trim();
    if (!cleaned || !validateEmail(cleaned)) {
      setEmailError('Enter a valid email address.');
      return;
    }
    setEmailError('');
    setSubscribed(true);
    setNewsletterEmail('');
  };

  return (
    <footer className="bg-[#070D19] text-slate-300 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-8 pb-10 sm:pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-3 space-y-4">
            <Link to="/" aria-label="UK TekHood Private Limited Home" className="inline-block min-h-[44px]">
              <TekHoodLogo variant="dark" showSubtitle size="md" />
            </Link>
            <p className="text-sm leading-relaxed text-slate-400 max-w-xs">
              A technology company building practical solutions for a connected world.
            </p>
            <p className="font-kannada text-xs text-amber-300/90">
              {COMPANY.kannadaHeroBanner}
            </p>
          </div>

          {/* Company */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-display text-sm font-bold text-white">Company</h3>
            <ul className="space-y-1 text-sm text-slate-400">
              <li>
                <Link to="/about" className="inline-flex min-h-[34px] items-center hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/about#team" className="inline-flex min-h-[34px] items-center hover:text-white transition-colors">
                  Our Team
                </Link>
              </li>
              <li>
                <Link to="/careers" className="inline-flex min-h-[34px] items-center hover:text-white transition-colors">
                  Careers
                </Link>
              </li>
              <li>
                <Link to="/contact" className="inline-flex min-h-[34px] items-center hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-display text-sm font-bold text-white">Services</h3>
            <ul className="space-y-1 text-sm text-slate-400">
              <li>
                <Link to="/services#website-development" className="inline-flex min-h-[34px] items-center hover:text-white transition-colors">
                  Website Development
                </Link>
              </li>
              <li>
                <Link to="/services#mobile-application-development" className="inline-flex min-h-[34px] items-center hover:text-white transition-colors">
                  Mobile App Development
                </Link>
              </li>
              <li>
                <Link to="/it-services" className="inline-flex min-h-[34px] items-center hover:text-white transition-colors">
                  ERPs Development
                </Link>
              </li>
              <li>
                <Link to="/saas-products" className="inline-flex min-h-[34px] items-center hover:text-white transition-colors">
                  SaaS App Development
                </Link>
              </li>
            </ul>
          </div>

          {/* Products */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-display text-sm font-bold text-white">Products</h3>
            <ul className="space-y-1 text-sm text-slate-400">
              <li>
                <Link to="/products/uk-rentserve" className="inline-flex min-h-[34px] items-center text-amber-300 hover:text-white transition-colors font-medium">
                  UK RentServe
                </Link>
              </li>
              <li>
                <Link to="/products/tekflow-ops" className="inline-flex min-h-[34px] items-center hover:text-white transition-colors">
                  TekFlow Ops
                </Link>
              </li>
              <li>
                <Link to="/products/tekgrid-commerce" className="inline-flex min-h-[34px] items-center hover:text-white transition-colors">
                  Enterprise Systems
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources + Stay Updated */}
          <div className="sm:col-span-2 lg:col-span-3 space-y-4">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-1 lg:gap-0 lg:space-y-4">
              <div className="space-y-2.5">
                <h3 className="font-display text-sm font-bold text-white">Stay Updated</h3>
                {subscribed ? (
                  <p role="status" aria-live="polite" className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Thanks for subscribing to UK TekHood updates.</span>
                  </p>
                ) : (
                  <form onSubmit={handleSubscribe} noValidate className="space-y-1.5">
                    <label htmlFor="footer-newsletter" className="sr-only">
                      Email address for updates
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="footer-newsletter"
                        type="email"
                        name="newsletterEmail"
                        autoComplete="email"
                        value={newsletterEmail}
                        onChange={(e) => {
                          setNewsletterEmail(e.target.value);
                          if (emailError) setEmailError('');
                        }}
                        placeholder="Enter your email"
                        aria-invalid={Boolean(emailError)}
                        className="w-full min-h-[42px] rounded-xl border border-white/15 bg-[#121C30] px-3.5 text-sm text-white placeholder:text-slate-400 focus:border-[#F59E0B] focus:outline-none"
                      />
                      <button
                        type="submit"
                        aria-label="Subscribe to newsletter"
                        className="min-h-[42px] min-w-[42px] shrink-0 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-[#0B1324] hover:brightness-105 active:scale-95 transition-all cursor-pointer"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                    {emailError && (
                      <p role="alert" className="text-xs text-amber-400">
                        {emailError}
                      </p>
                    )}
                  </form>
                )}

                <div className="flex items-center gap-2.5 pt-2">
                  {[
                    { label: 'LinkedIn', href: '/contact', icon: Linkedin },
                    { label: 'GitHub', href: '/products', icon: Github },
                    { label: 'YouTube', href: '/blog', icon: Youtube },
                    { label: 'Instagram', href: '/contact', icon: Instagram },
                  ].map((soc) => {
                    const Icon = soc.icon;
                    return (
                      <Link
                        key={soc.label}
                        to={soc.href}
                        aria-label={soc.label}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:border-amber-400/50 hover:text-amber-300 transition-colors"
                      >
                        <Icon className="h-4 w-4" />
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 pt-1 lg:pt-2 border-t border-white/10">
                <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-400">
                  Resources
                </h3>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                  <Link to="/blog" className="hover:text-white transition-colors">Blog</Link>
                  <Link to="/case-studies" className="hover:text-white transition-colors">Case Studies</Link>
                  <Link to="/services#faq" className="hover:text-white transition-colors">FAQ</Link>
                  <Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
                  <Link to="/terms-of-service" className="hover:text-white transition-colors">Terms &amp; Conditions</Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {year} {COMPANY.legalName || 'UK TekHood Private Limited'}. All rights reserved.</p>
          <p className="font-medium text-slate-300 tracking-wide">
            Building · Solving · Scaling
          </p>
        </div>
      </div>
    </footer>
  );
}
