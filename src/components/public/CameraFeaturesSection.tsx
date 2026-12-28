import { useState } from 'react';
import { Camera, Check } from 'lucide-react';
import hdrDetailImg from '../../assets/images/feat_hdr_detail_1795717872360.jpg';
import nightColourImg from '../../assets/images/feat_night_colour_1795717874642.jpg';
import prerollGateImg from '../../assets/images/feat_preroll_gate_1795717874312.jpg';
import wideFovImg from '../../assets/images/feat_wide_fov_1795717874095.jpg';

interface FeatureTab {
  id: string;
  label: string;
  heading: string;
  description: string;
  bullets: string[];
  image: string;
  imageAlt: string;
}

const FEATURE_TABS: FeatureTab[] = [
  {
    id: 'quality',
    label: 'Image quality',
    heading: 'Clear faces and number plates, even in harsh midday glare',
    description:
      'Jamaican sun and covered verandas create heavy shadow contrast. Our 2K HDR optics balance bright driveways and shaded porches in a single frame.',
    bullets: [
      '2K HDR sensor on every camera',
      'Balanced exposure from bright gate to shaded veranda',
      'Sharp digital zoom without blocky grain',
    ],
    image: hdrDetailImg,
    imageAlt: 'High dynamic range camera view across a sunlit driveway and shaded veranda',
  },
  {
    id: 'fov',
    label: 'Field of view',
    heading: 'Cover an entire front wall or yard with fewer cameras',
    description:
      'Wide rectilinear optics capture edge-to-edge movement across gates, garages and side walkways without curved blind spots.',
    bullets: [
      '180° lens, no fisheye distortion',
      'Straight wall and gate lines at the frame edges',
      'Cleaner coverage with fewer mounting points',
    ],
    image: wideFovImg,
    imageAlt: 'Wide rectilinear security view across perimeter gate, driveway and walkway',
  },
  {
    id: 'preroll',
    label: 'Pre-event recording',
    heading: 'See how someone arrived, not just their back walking away',
    description:
      'Continuous rolling memory saves what happened right before motion triggered an alert, so every clip tells the full story.',
    bullets: [
      '8–10 seconds of pre-roll on every event',
      'Captures vehicles turning in before reaching the gate',
      'Instant timeline playback from your phone',
    ],
    image: prerollGateImg,
    imageAlt: 'Residential entry gate and lit walkway at twilight',
  },
  {
    id: 'colour',
    label: 'True colour',
    heading: 'Keep real colours after sundown instead of washed-out grey',
    description:
      'Low-light sensors and warm smart spotlights reveal clothing colours, vehicle paint and yard boundaries cleanly at night.',
    bullets: [
      'True colour night vision in low ambient light',
      'Spotlights trigger only on people or vehicles',
      'Zero blinding glare into neighbours’ windows',
    ],
    image: nightColourImg,
    imageAlt: 'Full colour night exterior view of a residential veranda and garden',
  },
];

export function CameraFeaturesSection() {
  const [activeId, setActiveId] = useState<string>(FEATURE_TABS[0].id);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const activeTab = FEATURE_TABS.find((t) => t.id === activeId) ?? FEATURE_TABS[0];

  return (
    <section id="cameras" className="bg-white py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#9A5A08]">
            CAMERA ENGINEERING
          </p>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#1C1712] mt-2 text-balance">
            Built to capture detail, day and night
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Camera features"
          className="flex flex-wrap gap-2 mt-7"
        >
          {FEATURE_TABS.map((tab) => {
            const isActive = tab.id === activeTab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(tab.id)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#1C1712] text-white border-[#1C1712]'
                    : 'bg-white text-[#1C1712] border-[#E7E1D6] hover:bg-[#FFFBEB]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-[#E7E1D6] bg-stone-100 aspect-[4/3]">
              {!failedImages[activeTab.id] ? (
                <img
                  src={activeTab.image}
                  alt={activeTab.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [activeTab.id]: true }))
                  }
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-[#FFFBEB] flex flex-col items-center justify-center p-6 text-center text-[#9A5A08]">
                  <Camera className="w-8 h-8 mb-2" aria-hidden="true" />
                  <span className="text-sm font-medium">{activeTab.label}</span>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#1C1712] text-balance">
              {activeTab.heading}
            </h3>
            <p className="text-base text-stone-600 leading-relaxed">{activeTab.description}</p>
            <ul className="space-y-3 pt-2">
              {activeTab.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-3 text-sm sm:text-base text-[#1C1712]">
                  <span className="w-6 h-6 rounded-full bg-[#FFFBEB] border border-[#FAC114]/60 text-[#9A5A08] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />
                  </span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
