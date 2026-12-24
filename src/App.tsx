import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, lazy, Suspense } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { MotionConfig } from 'framer-motion';
import { Analytics } from '@vercel/analytics/react';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import BackToTop from './components/common/BackToTop';
import FloatingCTA from './components/common/FloatingCTA';
import ScrollToTop from './components/common/ScrollToTop';
import CookieBanner from './components/common/CookieBanner';
import { ContactModalProvider } from './context/ContactModalContext';
import ContactModal from './components/modals/ContactModal';

const Contact = lazy(() => import('./pages/Contact'));
const NotFound = lazy(() => import('./pages/NotFound'));
const CookiePolicy = lazy(() => import('./pages/CookiePolicy'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));

function AppLayout() {
  const [cookieBannerVisible, setCookieBannerVisible] = useState(
    () => !localStorage.getItem('cookie_consent')
  );
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-aluna-alabaster font-sans text-aluna-charcoal flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[350] focus:px-4 focus:py-2 focus:rounded-full focus:bg-aluna-charcoal focus:text-aluna-alabaster focus:text-xs"
      >
        Skip to content
      </a>

      <Navbar onMenuToggle={setMenuOpen} />

      <main id="main-content" className="flex-grow">
        <Suspense fallback={<div className="min-h-screen bg-aluna-alabaster" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<Navigate to="/" replace />} />
            <Route path="/classes" element={<Navigate to="/" replace />} />
            <Route path="/gallery" element={<Navigate to="/" replace />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/cookie-policy" element={<CookiePolicy />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>

      <BackToTop cookieBannerVisible={cookieBannerVisible} />
      <FloatingCTA
        cookieBannerVisible={cookieBannerVisible}
        menuOpen={menuOpen}
      />
      <Footer />
      <ContactModal />
      <CookieBanner onDismiss={() => setCookieBannerVisible(false)} />
      <Analytics />
    </div>
  );
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <HelmetProvider>
        <ContactModalProvider>
          <BrowserRouter>
            <ScrollToTop />
            <AppLayout />
          </BrowserRouter>
        </ContactModalProvider>
      </HelmetProvider>
    </MotionConfig>
  );
}

export default App;
