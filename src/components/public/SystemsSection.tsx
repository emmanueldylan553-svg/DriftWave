import { Check } from 'lucide-react';
import { InterestOption } from '../../types/quote';

interface SystemsSectionProps {
  onPriceSystem: (interest: InterestOption) => void;
}

// Built-in JMD starting price slots: intentionally null until published per property
const STARTING_PRICES_JMD: Record<'solar' | 'poe4' | 'poe8', number | null> = {
  solar: null,
  poe4: null,
  poe8: null,
};

interface SystemTier {
  key: 'solar' | 'poe4' | 'poe8';
  name: string;
  audience: string;
  featured: boolean;
  badge?: string;
  interest: InterestOption;
  features: string[];
}

const SYSTEM_TIERS: SystemTier[] = [
  {
    key: 'solar',
    name: 'Solar wireless',
    audience: 'Ideal for gates, yards and rentals where running power cables is impractical.',
    featured: false,
    interest: 'solar_cameras',
    features: [
      '2K HDR wire-free camera with solar charging panel',
      'Full-colour night vision and motion spotlight',
      'Two-way talk and instant mobile alerts',
      'Weatherproof mount installed by our technicians',
      'Expandable anytime with extra cameras or doorbell',
    ],
  },
  {
    key: 'poe4',
    name: '4-camera PoE',
    audience: 'Complete perimeter coverage for homes and townhomes with 24/7 local recording.',
    featured: true,
    badge: 'MOST REQUESTED',
    interest: 'poe_system',
    features: [
      '4 wired PoE 2K HDR cameras with NVR recorder',
      'Continuous 24/7 recording — zero monthly cloud fees',
      'Single-cable power and video stability',
      '8–10 seconds pre-event roll on every alert',
      'Full mobile viewing setup in one visit',
    ],
  },
  {
    key: 'poe8',
    name: '8-camera PoE',
    audience: 'Built for larger homes, farms and business premises needing full-site oversight.',
    featured: false,
    interest: 'poe_system',
    features: [
      '8 wired PoE 2K HDR cameras with high-capacity NVR',
      'Covers gates, driveways, loading bays and side yards',
      'Dedicated local storage plus remote phone access',
      'Surge-protected installation by our crew',
      'Multi-user access for family or store managers',
    ],
  },
];

export function SystemsSection({ onPriceSystem }: SystemsSectionProps) {
  return (
    <section id="systems" className="bg-[#FFFBEB]/60 border-t border-[#E7E1D6] py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#9A5A08]">
            SYSTEM PACKAGES
          </p>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#1C1712] mt-2 text-balance">
            Quoted in JMD for your exact layout
          </h2>
          <p className="text-sm sm:text-base text-stone-700 mt-2.5 leading-relaxed">
            Every property is different, so we do not publish flat sticker prices. Every system is
            quoted in JMD after a brief call or site visit — equipment and installation together.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {SYSTEM_TIERS.map((tier) => {
            const startingPrice = STARTING_PRICES_JMD[tier.key];

            return (
              <div
                key={tier.key}
                className={`flex flex-col rounded-2xl p-6 sm:p-8 ${
                  tier.featured
                    ? 'bg-[#1C1712] text-white border-2 border-[#FAC114] shadow-xl'
                    : 'bg-white text-[#1C1712] border border-[#E7E1D6]'
                }`}
              >
                <div className="flex items-center justify-between gap-3 min-h-[28px]">
                  <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight">
                    {tier.name}
                  </h3>
                  {tier.badge && (
                    <span className="inline-flex items-center rounded-full bg-[#FAC114] text-[#1C1712] px-3 py-1 text-[10px] font-bold tracking-[0.16em] uppercase whitespace-nowrap shrink-0">
                      {tier.badge}
                    </span>
                  )}
                </div>

                <p
                  className={`text-sm mt-2.5 leading-relaxed ${
                    tier.featured ? 'text-stone-300' : 'text-stone-600'
                  }`}
                >
                  {tier.audience}
                </p>

                {startingPrice !== null && (
                  <p
                    className={`mt-4 text-sm font-semibold tabular-nums ${
                      tier.featured ? 'text-[#FAC114]' : 'text-[#9A5A08]'
                    }`}
                  >
                    From J${startingPrice.toLocaleString('en-JM')}
                  </p>
                )}

                <ul
                  className={`mt-6 pt-6 border-t space-y-3 flex-1 ${
                    tier.featured ? 'border-white/15' : 'border-[#E7E1D6]'
                  }`}
                >
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm">
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          tier.featured ? 'text-[#FAC114]' : 'text-[#9A5A08]'
                        }`}
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                      <span className={tier.featured ? 'text-stone-100' : 'text-[#1C1712]'}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  <a
                    href="#quote"
                    onClick={() => onPriceSystem(tier.interest)}
                    className={`w-full inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition-colors whitespace-nowrap ${
                      tier.featured
                        ? 'bg-[#FAC114] text-[#1C1712] hover:bg-[#e5ae0c]'
                        : 'bg-[#1C1712] text-white hover:bg-stone-800'
                    }`}
                  >
                    Price this system
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-8 text-center text-sm text-stone-600">
          Need more coverage? You can add solar or wired motion lighting, smart plugs, smart bulbs
          or a door-and-window alarm kit to any installation.
        </p>
      </div>
    </section>
  );
}
