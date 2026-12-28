import { useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { BrandLogo } from '../BrandLogo';

interface PublicHeaderProps {
  onStartQuote: () => void;
}

export function PublicHeader({ onStartQuote }: PublicHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMenu = () => setMobileMenuOpen(false);

  const handleQuoteClick = () => {
    closeMenu();
    onStartQuote();
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E7E1D6]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAC114] rounded-xl shrink-0"
          aria-label="Drift Wave Home Security home"
        >
          <BrandLogo />
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#1C1712]"
        >
          <a
            href="#cameras"
            className="whitespace-nowrap shrink-0 hover:text-[#9A5A08] transition-colors py-1"
          >
            Cameras
          </a>
          <a
            href="#systems"
            className="whitespace-nowrap shrink-0 hover:text-[#9A5A08] transition-colors py-1"
          >
            Systems
          </a>
          <a
            href="#how-it-works"
            className="whitespace-nowrap shrink-0 hover:text-[#9A5A08] transition-colors py-1"
          >
            How it works
          </a>
        </nav>

        <div className="hidden md:flex items-center gap-5 shrink-0">
          <a
            href="tel:+18767918613"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#1C1712] hover:text-[#9A5A08] transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            <Phone className="w-4 h-4 text-[#FAC114] fill-[#FAC114]/20" aria-hidden="true" />
            (876) 791-8613
          </a>
          <a
            href="#quote"
            onClick={handleQuoteClick}
            className="inline-flex items-center justify-center rounded-full bg-[#FAC114] text-[#1C1712] px-5 py-2.5 text-sm font-semibold hover:bg-[#e5ae0c] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1712]"
          >
            Free quote
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#E7E1D6] text-[#1C1712] hover:bg-[#FFFBEB] transition-colors cursor-pointer"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-panel"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div
          id="mobile-nav-panel"
          className="md:hidden border-t border-[#E7E1D6] bg-white px-4 py-5 space-y-4"
        >
          <nav aria-label="Mobile" className="flex flex-col space-y-1">
            <a
              href="#cameras"
              onClick={closeMenu}
              className="py-2.5 px-3 rounded-xl text-base font-medium text-[#1C1712] hover:bg-[#FFFBEB]"
            >
              Cameras
            </a>
            <a
              href="#systems"
              onClick={closeMenu}
              className="py-2.5 px-3 rounded-xl text-base font-medium text-[#1C1712] hover:bg-[#FFFBEB]"
            >
              Systems
            </a>
            <a
              href="#how-it-works"
              onClick={closeMenu}
              className="py-2.5 px-3 rounded-xl text-base font-medium text-[#1C1712] hover:bg-[#FFFBEB]"
            >
              How it works
            </a>
          </nav>

          <div className="pt-3 border-t border-[#E7E1D6] space-y-3">
            <a
              href="tel:+18767918613"
              onClick={closeMenu}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-full border border-[#E7E1D6] text-sm font-semibold text-[#1C1712] hover:bg-[#FFFBEB]"
            >
              <Phone className="w-4 h-4 text-[#9A5A08]" aria-hidden="true" />
              Call (876) 791-8613
            </a>
            <a
              href="#quote"
              onClick={handleQuoteClick}
              className="flex items-center justify-center w-full py-3 rounded-full bg-[#FAC114] text-[#1C1712] text-sm font-semibold hover:bg-[#e5ae0c]"
            >
              Get a free quote
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
