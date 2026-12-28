export type PropertyType = 'house' | 'townhome' | 'condo' | 'business';
export type OpeningsCount = '1' | '2' | '3' | '4+';
export type InterestOption =
  | 'solar_cameras'
  | 'poe_system'
  | 'video_doorbell'
  | 'solar_lighting'
  | 'smart_plugs_bulbs'
  | 'alarm_sensors';

export type PipelineStage =
  | 'new'
  | 'contacted'
  | 'quoted'
  | 'scheduled'
  | 'won'
  | 'lost';

export interface QuoteRequestRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  propertyType: PropertyType;
  openings: OpeningsCount;
  interests: InterestOption[];
  status: PipelineStage;
  notes: string;
  source: 'website_quote_quiz';
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface AdminMemberRecord {
  uid: string;
  email: string;
  role: 'admin';
  displayName?: string;
  createdAt: Date | null;
}

// Validation constants synchronized verbatim with firebase-blueprint.json
export const QUOTE_VALIDATION = {
  NAME_MIN_LENGTH: 1,
  NAME_MAX_LENGTH: 120,
  EMAIL_MIN_LENGTH: 3,
  EMAIL_MAX_LENGTH: 180,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_MIN_LENGTH: 6,
  PHONE_MAX_LENGTH: 40,
  NOTES_MAX_LENGTH: 2000,
  MIN_INTERESTS: 1,
  MAX_INTERESTS: 6,
} as const;

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  house: 'House',
  townhome: 'Townhome',
  condo: 'Condo / Apartment',
  business: 'Business',
};

export const INTEREST_LABELS: Record<InterestOption, string> = {
  solar_cameras: 'Solar cameras',
  poe_system: 'PoE camera system',
  video_doorbell: 'Video doorbell',
  solar_lighting: 'Solar lighting',
  smart_plugs_bulbs: 'Smart plugs & bulbs',
  alarm_sensors: 'Alarm & sensors',
};

export const PIPELINE_STAGES: {
  value: PipelineStage;
  label: string;
  badgeClass: string;
  dotClass: string;
}[] = [
  {
    value: 'new',
    label: 'New',
    badgeClass: 'bg-amber-100 text-[#7A4400] border-amber-300',
    dotClass: 'bg-[#FAC114]',
  },
  {
    value: 'contacted',
    label: 'Contacted',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
    dotClass: 'bg-sky-600',
  },
  {
    value: 'quoted',
    label: 'Quoted',
    badgeClass: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    dotClass: 'bg-indigo-600',
  },
  {
    value: 'scheduled',
    label: 'Scheduled',
    badgeClass: 'bg-purple-100 text-purple-900 border-purple-300',
    dotClass: 'bg-purple-600',
  },
  {
    value: 'won',
    label: 'Won',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    dotClass: 'bg-emerald-600',
  },
  {
    value: 'lost',
    label: 'Lost',
    badgeClass: 'bg-stone-200 text-stone-700 border-stone-300',
    dotClass: 'bg-stone-500',
  },
];

export const STAGE_META: Record<
  PipelineStage,
  { label: string; badgeClass: string; dotClass: string }
> = Object.fromEntries(
  PIPELINE_STAGES.map((s) => [s.value, { label: s.label, badgeClass: s.badgeClass, dotClass: s.dotClass }])
) as Record<PipelineStage, { label: string; badgeClass: string; dotClass: string }>;
