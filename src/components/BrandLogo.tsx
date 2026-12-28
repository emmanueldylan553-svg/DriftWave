import { ShieldCheck } from 'lucide-react';

interface BrandLogoProps {
  variant?: 'default' | 'inverted';
}

export function BrandLogo({ variant = 'default' }: BrandLogoProps) {
  const tileBg = variant === 'inverted' ? 'bg-[#1C1712] text-white' : 'bg-[#1C1712] text-white';
  const titleColor = 'text-[#1C1712]';
  const subColor = variant === 'inverted' ? 'text-[#1C1712]/80' : 'text-[#9A5A08]';

  return (
    <span className="inline-flex items-center gap-3 shrink-0">
      <span
        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tileBg}`}
        aria-hidden="true"
      >
        <ShieldCheck className="w-5 h-5" strokeWidth={2.2} />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-sm font-semibold tracking-[0.16em] uppercase whitespace-nowrap ${titleColor}`}
        >
          DRIFT WAVE
        </span>
        <span
          className={`text-[10px] font-medium tracking-[0.2em] uppercase mt-1 whitespace-nowrap ${subColor}`}
        >
          Home Security
        </span>
      </span>
    </span>
  );
}
