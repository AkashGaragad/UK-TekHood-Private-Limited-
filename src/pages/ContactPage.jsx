import React from 'react';
import { Building2, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import PageMeta from '../components/common/PageMeta';
import EnquirySection from '../components/common/EnquirySection';
import { RevealBlock, ScrollStaggerGrid, ScrollStaggerItem } from '../components/motion/MotionPrimitives';
import { useSiteData } from '../context/SiteDataContext';

export default function ContactPage() {
  const { websiteContent } = useSiteData();
  const COMPANY = websiteContent.company;
  return (
    <>
      <PageMeta
        title="Contact Us"
        description="Contact UK TekHood Pvt Ltd (Karnataka, India) for ERP Suites, IT Services, SaaS Products, Mobile Apps, or UK RentServe partnerships."
        path="/contact"
      />

      <section className="bg-[#FFFDF9] border-b border-[#E7DEC9] py-16 lg:py-20 bg-arch-grid-light">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock direction="up" className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E61626]">
              Contact {COMPANY.legalName}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0C131F]">
              Let&apos;s Build Your Digital Future.
            </h1>
            <p className="font-kannada text-sm font-semibold text-[#E61626]">
              ಇಂದೇ ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ! — Direct Karnataka & Enterprise Support Desk
            </p>
          </RevealBlock>

          <ScrollStaggerGrid className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <ScrollStaggerItem>
              <div className="h-full rounded-2xl border border-[#E7DEC9] bg-white p-6 space-y-2">
                <Phone className="h-5 w-5 text-[#E61626]" />
                <h2 className="font-display text-base font-bold text-[#0C131F]">Direct Phone</h2>
                <p className="text-xs text-[#4C5766]">Business & ERP demo desk</p>
                <a
                  href={`tel:${COMPANY.phone.replace(/\s+/g, '')}`}
                  className="inline-block pt-1 text-sm font-semibold text-[#E61626]"
                >
                  {COMPANY.phone}
                </a>
              </div>
            </ScrollStaggerItem>

            <ScrollStaggerItem>
              <div className="h-full rounded-2xl border border-[#E7DEC9] bg-white p-6 space-y-2">
                <Mail className="h-5 w-5 text-[#FF6B00]" />
                <h2 className="font-display text-base font-bold text-[#0C131F]">Corporate Email</h2>
                <p className="text-xs text-[#4C5766]">Enquiries, SaaS & UK RentServe</p>
                <a
                  href={`mailto:${COMPANY.email}`}
                  className="inline-block pt-1 text-sm font-semibold text-[#E61626]"
                >
                  {COMPANY.email}
                </a>
              </div>
            </ScrollStaggerItem>

            <ScrollStaggerItem>
              <div className="h-full rounded-2xl border border-[#E7DEC9] bg-white p-6 space-y-2">
                <Building2 className="h-5 w-5 text-[#FF6B00]" />
                <h2 className="font-display text-base font-bold text-[#0C131F]">Web & Social</h2>
                <p className="text-xs text-[#4C5766]">{COMPANY.domain}</p>
                <p className="inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-[#0C131F]">
                  <Instagram className="h-4 w-4 text-[#E61626]" />
                  {COMPANY.instagram}
                </p>
              </div>
            </ScrollStaggerItem>

            <ScrollStaggerItem>
              <div className="h-full rounded-2xl border border-[#E7DEC9] bg-white p-6 space-y-2">
                <MapPin className="h-5 w-5 text-[#0C131F]" />
                <h2 className="font-display text-base font-bold text-[#0C131F]">Karnataka Network</h2>
                <p className="text-xs text-[#4C5766]">{COMPANY.hqSummary}</p>
                <p className="text-xs font-medium text-[#667385]">Local Technical Support</p>
              </div>
            </ScrollStaggerItem>
          </ScrollStaggerGrid>
        </div>
      </section>

      <EnquirySection />
    </>
  );
}
