import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import AppLayout from './components/layout/AppLayout';
import ErrorBoundary from './components/common/ErrorBoundary';
import { LenisScrollProvider } from './components/motion/MotionPrimitives';
import { SiteDataProvider } from './context/SiteDataContext';
import { PublicRoute } from './components/auth/RouteGuards';
import HomePage from './pages/HomePage';

const AboutPage = lazy(() => import('./pages/AboutPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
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
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function RouteFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-[#F8FAFC] text-sm font-medium text-[#475569]">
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
                  <Route path="/" element={<PublicRoute><HomePage /></PublicRoute>} />
                  <Route path="/about" element={<PublicRoute><AboutPage /></PublicRoute>} />
                  <Route path="/services" element={<PublicRoute><ServicesPage /></PublicRoute>} />
                  <Route path="/it-services" element={<PublicRoute><ItServicesPage /></PublicRoute>} />
                  <Route path="/saas-products" element={<PublicRoute><SaasProductsPage /></PublicRoute>} />
                  <Route path="/digital-platforms" element={<PublicRoute><DigitalPlatformsPage /></PublicRoute>} />
                  <Route path="/products" element={<PublicRoute><ProductsPage /></PublicRoute>} />
                  <Route path="/products/:slug" element={<PublicRoute><ProductDetailPage /></PublicRoute>} />
                  <Route path="/case-studies" element={<PublicRoute><CaseStudiesPage /></PublicRoute>} />
                  <Route path="/insights" element={<PublicRoute><InsightsPage /></PublicRoute>} />
                  <Route path="/insights/:slug" element={<PublicRoute><InsightsPage /></PublicRoute>} />
                  <Route path="/blog" element={<PublicRoute><InsightsPage /></PublicRoute>} />
                  <Route path="/blog/:slug" element={<PublicRoute><InsightsPage /></PublicRoute>} />
                  <Route path="/careers" element={<PublicRoute><CareersPage /></PublicRoute>} />
                  <Route path="/contact" element={<PublicRoute><ContactPage /></PublicRoute>} />
                  <Route path="/legal" element={<PublicRoute><LegalPage initialTab="privacy" /></PublicRoute>} />
                  <Route path="/privacy-policy" element={<PublicRoute><LegalPage initialTab="privacy" /></PublicRoute>} />
                  <Route path="/terms-of-service" element={<PublicRoute><LegalPage initialTab="terms" /></PublicRoute>} />
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="/admin/login" element={<AdminPage />} />
                  <Route path="/admin/:module" element={<AdminPage />} />
                  <Route path="/admin/*" element={<AdminPage />} />
                  <Route path="*" element={<NotFoundPage />} />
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
