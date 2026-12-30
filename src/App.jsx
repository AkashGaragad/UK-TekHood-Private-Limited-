import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import AppLayout from './components/layout/AppLayout';
import ErrorBoundary from './components/common/ErrorBoundary';
import { LenisScrollProvider } from './components/motion/MotionPrimitives';
import { SiteDataProvider } from './context/SiteDataContext';
import HomePage from './pages/HomePage';

const AboutPage = lazy(() => import('./pages/AboutPage'));
const ItServicesPage = lazy(() => import('./pages/ItServicesPage'));
const SaasProductsPage = lazy(() => import('./pages/SaasProductsPage'));
const DigitalPlatformsPage = lazy(() => import('./pages/DigitalPlatformsPage'));
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const CaseStudiesPage = lazy(() => import('./pages/CaseStudiesPage'));
const InsightsPage = lazy(() => import('./pages/InsightsPage'));
const CareersPage = lazy(() => import('./pages/CareersPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

function RouteFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-[#FAF8F4] text-sm font-medium text-[#4C5766]">
      Loading view…
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SiteDataProvider>
        <BrowserRouter>
          <LenisScrollProvider>
            <AppLayout>
              <ErrorBoundary>
                <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/it-services" element={<ItServicesPage />} />
                  <Route path="/saas-products" element={<SaasProductsPage />} />
                  <Route path="/digital-platforms" element={<DigitalPlatformsPage />} />
                  <Route path="/products" element={<ProductsPage />} />
                  <Route path="/products/:slug" element={<ProductDetailPage />} />
                  <Route path="/case-studies" element={<CaseStudiesPage />} />
                  <Route path="/insights" element={<InsightsPage />} />
                  <Route path="/insights/:slug" element={<InsightsPage />} />
                  <Route path="/careers" element={<CareersPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/legal" element={<LegalPage initialTab="privacy" />} />
                  <Route path="/privacy-policy" element={<LegalPage initialTab="privacy" />} />
                  <Route path="/terms-of-service" element={<LegalPage initialTab="terms" />} />
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="*" element={<HomePage />} />
                </Routes>
              </Suspense>
              </ErrorBoundary>
            </AppLayout>
          </LenisScrollProvider>
        </BrowserRouter>
      </SiteDataProvider>
    </MotionConfig>
  );
}
