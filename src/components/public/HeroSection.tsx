import { useState } from 'react';
import { ArrowRight, Shield } from 'lucide-react';
import heroHomeDuskCamera from '../../assets/images/hero_home_dusk_camera_1795717871672.jpg';

const HERO_IMAGE = heroHomeDuskCamera;

export function HeroSection() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#FAC114] text-[#1C1712]"
      style={{
        backgroundImage:
          'radial-gradient(circle at 18% 35%, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0) 58%)',
      }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/85 border border-[#1C1712]/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#1C1712]">
              <Shield className="w-3.5 h-3.5 text-[#9A5A08]" aria-hidden="true" />
              <span>SOLAR · WIRED · WIRELESS</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.65rem] font-semibold tracking-tight leading-[1.06] text-[#1C1712] lg:max-w-[9ch] text-balance">
              See it coming, not just after.
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-[#1C1712]/85 max-w-xl">
              Solar cameras, 4- and 8-camera PoE systems, video doorbells, motion lighting and
              smart sensors — supplied and installed by our own technicians, for homes, rentals and
              business premises.
            </p>

            <div className="pt-1">
              <a
                href="#quote"
                className="group inline-flex items-center gap-3 rounded-full bg-[#1C1712] text-white px-7 py-3.5 text-sm sm:text-base font-semibold hover:bg-stone-800 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Get a free quote</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>
            </div>

            <div className="pt-6 border-t border-[#1C1712]/15 grid grid-cols-3 gap-4 sm:gap-8 max-w-lg">
              <div>
                <div className="font-display text-xl sm:text-2xl font-semibold tracking-tight tabular-nums">
                  Solar
                </div>
                <div className="text-xs sm:text-sm text-[#1C1712]/75 mt-0.5">Powered options</div>
              </div>
              <div>
                <div className="font-display text-xl sm:text-2xl font-semibold tracking-tight tabular-nums">
                  4–8
                </div>
                <div className="text-xs sm:text-sm text-[#1C1712]/75 mt-0.5">
                  Camera PoE systems
                </div>
              </div>
              <div>
                <div className="font-display text-xl sm:text-2xl font-semibold tracking-tight tabular-nums">
                  1 day
                </div>
                <div className="text-xs sm:text-sm text-[#1C1712]/75 mt-0.5">
                  Typical installation
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative rounded-2xl overflow-hidden border border-[#1C1712]/15 bg-[#1C1712] aspect-[4/3] lg:aspect-[4/5]">
              {!imgFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="Modern Jamaican home exterior at dusk with an eave-mounted Drift Wave security camera overlooking the driveway"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#2b231b] to-[#1C1712] flex flex-col items-center justify-center p-6 text-center text-white/80">
                  <Shield className="w-10 h-10 text-[#FAC114] mb-3" aria-hidden="true" />
                  <p className="text-sm font-medium">Exterior Dusk Camera Coverage</p>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 bg-gradient-to-t from-[#1C1712]/90 via-[#1C1712]/65 to-transparent">
                <div className="flex items-center justify-between gap-3 rounded-xl bg-[#1C1712]/90 border border-white/10 px-3.5 py-2.5 text-xs text-white">
                  <span className="font-medium whitespace-nowrap">Front porch · Live</span>
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-wider uppercase text-[#FAC114] whitespace-nowrap">
                    <span
                      className="w-2 h-2 rounded-full bg-[#FAC114] animate-pulse"
                      aria-hidden="true"
                    />
                    RECORDING
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
