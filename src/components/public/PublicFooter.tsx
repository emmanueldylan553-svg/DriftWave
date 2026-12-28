import { Phone } from 'lucide-react';
import { BrandLogo } from '../BrandLogo';

interface PublicFooterProps {
  onOpenStaffPortal: () => void;
}

export function PublicFooter({ onOpenStaffPortal }: PublicFooterProps) {
  return (
    <footer className="bg-[#FAC114] text-[#1C1712]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-6 space-y-4">
            <a href="#top" className="inline-block">
              <BrandLogo variant="inverted" />
            </a>
            <p className="text-sm leading-relaxed text-[#1C1712]/85 max-w-md">
              Solar and PoE cameras, video doorbells, motion lighting and smart sensors — supplied
              and installed by our own technicians for homes, rentals and business premises.
            </p>
            <div>
              <a
                href="tel:+18767918613"
                className="inline-flex items-center gap-2 text-base font-semibold text-[#1C1712] hover:underline tabular-nums"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                (876) 791-8613
              </a>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#1C1712]/75">
              Explore
            </h2>
            <ul className="space-y-2.5 text-sm font-medium">
              <li>
                <a href="#cameras" className="hover:underline">
                  Cameras
                </a>
              </li>
              <li>
                <a href="#systems" className="hover:underline">
                  Systems
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:underline">
                  How it works
                </a>
              </li>
              <li>
                <a href="#quote" className="hover:underline">
                  Get a quote
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#1C1712]/75">
              Company
            </h2>
            <ul className="space-y-2.5 text-sm font-medium">
              <li>
                <button
                  type="button"
                  onClick={onOpenStaffPortal}
                  className="hover:underline cursor-pointer text-left"
                >
                  Staff sign in
                </button>
              </li>
              <li className="text-[#1C1712]/85">Mon–Sat, 8am–8pm</li>
              <li className="text-[#1C1712]/85">Emergency monitoring 24/7</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#1C1712]/15 text-xs text-[#1C1712]/80">
          © 2026 Drift Wave Home Security. Monitoring services subject to agreement.
        </div>
      </div>
    </footer>
  );
}
