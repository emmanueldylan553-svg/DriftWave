import { useCallback, useEffect, useState } from 'react';
import { AdminPortal } from './components/admin/AdminPortal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CameraFeaturesSection } from './components/public/CameraFeaturesSection';
import { HeroSection } from './components/public/HeroSection';
import { HowItWorksSection } from './components/public/HowItWorksSection';
import { ProductCategoriesSection } from './components/public/ProductCategoriesSection';
import { PublicFooter } from './components/public/PublicFooter';
import { PublicHeader } from './components/public/PublicHeader';
import { QuoteQuizSection } from './components/public/QuoteQuizSection';
import { SystemsSection } from './components/public/SystemsSection';
import { TrustBarSection } from './components/public/TrustBarSection';
import { InterestOption } from './types/quote';

export default function App() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname || '/');
  const [preselectedInterest, setPreselectedInterest] = useState<InterestOption | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
      setPathname(path);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleSelectInterestForQuote = useCallback((interest: InterestOption) => {
    setPreselectedInterest(interest);
    const quoteEl = document.getElementById('quote');
    if (quoteEl) {
      quoteEl.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleClearPreselection = useCallback(() => {
    setPreselectedInterest(null);
  }, []);

  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');

  return (
    <ErrorBoundary>
      {isAdminRoute ? (
        <AdminPortal pathname={pathname} navigate={navigate} />
      ) : (
        <div className="min-h-screen flex flex-col bg-white text-[#1C1712]">
          <PublicHeader
            onStartQuote={() => {
              const quoteEl = document.getElementById('quote');
              if (quoteEl) quoteEl.scrollIntoView({ behavior: 'smooth' });
            }}
          />
          <main className="flex-1">
            <HeroSection />
            <TrustBarSection />
            <QuoteQuizSection
              preselectedInterest={preselectedInterest}
              onClearPreselection={handleClearPreselection}
            />
            <CameraFeaturesSection />
            <HowItWorksSection />
            <ProductCategoriesSection onSelectInterestForQuote={handleSelectInterestForQuote} />
            <SystemsSection onPriceSystem={handleSelectInterestForQuote} />
          </main>
          <PublicFooter onOpenStaffPortal={() => navigate('/admin')} />
        </div>
      )}
    </ErrorBoundary>
  );
}
