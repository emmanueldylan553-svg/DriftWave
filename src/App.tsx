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

const BASE_PATH = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

function getAppPath(): string {
  const raw = window.location.pathname || '/';
  if (BASE_PATH && BASE_PATH !== '/' && raw.startsWith(BASE_PATH)) {
    const stripped = raw.slice(BASE_PATH.length);
    return stripped.startsWith('/') ? stripped : `/${stripped}`;
  }
  return raw;
}

function toBrowserPath(appPath: string): string {
  const normalized = appPath.startsWith('/') ? appPath : `/${appPath}`;
  if (BASE_PATH && BASE_PATH !== '/') {
    return `${BASE_PATH}${normalized}`;
  }
  return normalized;
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() => getAppPath());
  const [preselectedInterest, setPreselectedInterest] = useState<InterestOption | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(getAppPath());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((path: string) => {
    const browserPath = toBrowserPath(path);
    if (window.location.pathname !== browserPath) {
      window.history.pushState({}, '', browserPath);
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
