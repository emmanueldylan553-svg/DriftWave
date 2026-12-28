import { useState } from 'react';
import { ArrowRight, Check, ShieldCheck } from 'lucide-react';
import camerasDoorbellsImg from '../../assets/images/cat_cameras_doorbells_1795717871444.jpg';
import motionLightingImg from '../../assets/images/cat_motion_lighting_1795717872373.jpg';
import smartAlarmImg from '../../assets/images/cat_smart_alarm_1795717872822.jpg';
import { InterestOption } from '../../types/quote';

interface ProductCategoriesSectionProps {
  onSelectInterestForQuote: (interest: InterestOption) => void;
}

const CATEGORIES: {
  title: string;
  summary: string;
  image: string;
  imageAlt: string;
  items: string[];
  interest: InterestOption;
}[] = [
  {
    title: 'Cameras & doorbells',
    summary: 'Watch driveways, verandas and front gates in sharp 2K detail.',
    image: camerasDoorbellsImg,
    imageAlt: 'Solar wireless camera and video doorbell mounted next to a timber front door',
    items: [
      'Solar wireless camera',
      '4-camera PoE system with recorder',
      '8-camera PoE system with recorder',
      'Video doorbell',
    ],
    interest: 'solar_cameras',
  },
  {
    title: 'Solar & wired lighting',
    summary: 'Automatic perimeter illumination that deters intruders on approach.',
    image: motionLightingImg,
    imageAlt: 'Stone perimeter wall and driveway illuminated by motion sconces and solar floodlights',
    items: [
      'Solar motion floodlight',
      'Hardwired dusk-to-dawn wall sconce',
      'Driveway & gate approach lighting',
      'Weather-sealed outdoor housings',
    ],
    interest: 'solar_lighting',
  },
  {
    title: 'Smart & alarm',
    summary: 'Instant door alerts, indoor deterrence and automated lighting schedules.',
    image: smartAlarmImg,
    imageAlt: 'Home entryway with smart alarm keypad, wireless door sensor and smart lamp',
    items: [
      'Door & window contact sensors',
      'Basic alarm kit with indoor siren',
      'Smart Wi-Fi plugs for indoor lamps',
      'Scheduled smart bulbs for travel',
    ],
    interest: 'alarm_sensors',
  },
];

export function ProductCategoriesSection({
  onSelectInterestForQuote,
}: ProductCategoriesSectionProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section className="bg-white py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#9A5A08]">
            EQUIPMENT WE INSTALL
          </p>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#1C1712] mt-2 text-balance">
            One crew, one app, every corner covered
          </h2>
          <p className="text-sm sm:text-base text-stone-600 mt-2.5">
            Mix cameras, lighting and smart sensors under a single installation — no second app,
            second bill or second company to blame.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {CATEGORIES.map((category) => (
            <article
              key={category.title}
              className="group flex flex-col rounded-2xl border border-[#E7E1D6] bg-white overflow-hidden"
            >
              <div className="aspect-[4/3] overflow-hidden bg-stone-100">
                {!failedImages[category.title] ? (
                  <img
                    src={category.image}
                    alt={category.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [category.title]: true }))
                    }
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full bg-[#FFFBEB] flex flex-col items-center justify-center p-6 text-[#9A5A08]">
                    <ShieldCheck className="w-8 h-8 mb-2" aria-hidden="true" />
                    <span className="text-sm font-medium">{category.title}</span>
                  </div>
                )}
              </div>

              <div className="p-6 flex flex-col flex-1">
                <h3 className="font-display text-xl font-semibold tracking-tight text-[#1C1712]">
                  {category.title}
                </h3>
                <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">{category.summary}</p>

                <ul className="mt-5 space-y-2.5 flex-1">
                  {category.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#1C1712]">
                      <Check
                        className="w-4 h-4 text-[#9A5A08] shrink-0 mt-0.5"
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 pt-4 border-t border-[#E7E1D6]">
                  <a
                    href="#quote"
                    onClick={() => onSelectInterestForQuote(category.interest)}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#9A5A08] hover:text-[#1C1712] transition-colors"
                  >
                    <span>Get a quote</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
