import { HardDrive, Lightbulb, Sun, Wrench } from 'lucide-react';

const TRUST_ITEMS = [
  {
    icon: Sun,
    title: 'Solar where wiring is hard',
    line1: 'Protect perimeter gates and yards without trenching.',
    line2: 'Built-in panels stay charged year-round.',
  },
  {
    icon: HardDrive,
    title: 'PoE when you want it all on record',
    line1: 'Continuous local NVR footage across 4 or 8 channels.',
    line2: 'No mandatory monthly cloud storage fees.',
  },
  {
    icon: Lightbulb,
    title: 'Lighting that reacts',
    line1: 'Motion-activated solar and wired floodlights.',
    line2: 'Brighten driveways before anyone reaches the door.',
  },
  {
    icon: Wrench,
    title: 'Installed by our technicians',
    line1: 'Clean cable runs, weather-sealed mounts and setup.',
    line2: 'No second app, bill or company to blame.',
  },
];

export function TrustBarSection() {
  return (
    <section className="bg-white border-b border-[#E7E1D6]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {TRUST_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex flex-col items-start">
                <div className="w-10 h-10 rounded-xl bg-[#FFFBEB] border border-[#FAC114]/45 text-[#9A5A08] flex items-center justify-center mb-3.5">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="font-display text-base font-semibold tracking-tight text-[#1C1712]">
                  {item.title}
                </h2>
                <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">
                  {item.line1} {item.line2}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
