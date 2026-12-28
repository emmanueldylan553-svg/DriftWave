import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  HardDrive,
  Home,
  Loader2,
  Phone,
  Plug,
  ShieldAlert,
  Sun,
} from 'lucide-react';
import { submitQuoteRequest } from '../../lib/quotesService';
import {
  INTEREST_LABELS,
  InterestOption,
  OpeningsCount,
  PROPERTY_TYPE_LABELS,
  PropertyType,
  QUOTE_VALIDATION,
} from '../../types/quote';

interface QuoteQuizSectionProps {
  preselectedInterest: InterestOption | null;
  onClearPreselection: () => void;
}

const PROPERTY_OPTIONS: {
  value: PropertyType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: 'house', label: 'House', icon: Home },
  { value: 'townhome', label: 'Townhome', icon: Home },
  { value: 'condo', label: 'Condo / Apartment', icon: Building2 },
  { value: 'business', label: 'Business', icon: Building2 },
];

const OPENINGS_OPTIONS: OpeningsCount[] = ['1', '2', '3', '4+'];

const INTEREST_OPTIONS: {
  value: InterestOption;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: 'solar_cameras', label: 'Solar cameras', icon: Sun },
  { value: 'poe_system', label: 'PoE camera system', icon: HardDrive },
  { value: 'video_doorbell', label: 'Video doorbell', icon: Bell },
  { value: 'solar_lighting', label: 'Solar lighting', icon: Camera },
  { value: 'smart_plugs_bulbs', label: 'Smart plugs & bulbs', icon: Plug },
  { value: 'alarm_sensors', label: 'Alarm & sensors', icon: ShieldAlert },
];

export function QuoteQuizSection({
  preselectedInterest,
  onClearPreselection,
}: QuoteQuizSectionProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [propertyType, setPropertyType] = useState<PropertyType | null>(null);
  const [openings, setOpenings] = useState<OpeningsCount | null>(null);
  const [interests, setInterests] = useState<InterestOption[]>([]);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedSummary, setSubmittedSummary] = useState<{
    firstName: string;
    phone: string;
    propertyType: PropertyType;
    openings: OpeningsCount;
    interests: InterestOption[];
  } | null>(null);

  useEffect(() => {
    if (preselectedInterest) {
      setInterests((prev) =>
        prev.includes(preselectedInterest) ? prev : [...prev, preselectedInterest]
      );
      if (submittedSummary) {
        setSubmittedSummary(null);
        setStep(1);
      }
      onClearPreselection();
    }
  }, [preselectedInterest, onClearPreselection, submittedSummary]);

  const toggleInterest = (value: InterestOption) => {
    setInterests((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const canAdvance = (() => {
    if (step === 1) return propertyType !== null;
    if (step === 2) return openings !== null;
    if (step === 3) return interests.length >= 1;
    if (step === 4) {
      return (
        fullName.trim().length >= QUOTE_VALIDATION.NAME_MIN_LENGTH &&
        phone.trim().length >= QUOTE_VALIDATION.PHONE_MIN_LENGTH &&
        QUOTE_VALIDATION.EMAIL_PATTERN.test(email.trim())
      );
    }
    return false;
  })();

  const handleNext = () => {
    if (step < 4 && canAdvance) {
      setStep((prev) => (prev + 1) as 1 | 2 | 3 | 4);
    }
  };

  const handleBack = () => {
    setSubmitError(null);
    if (step > 1) {
      setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!propertyType || !openings || interests.length === 0 || !canAdvance) {
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      await submitQuoteRequest({
        name: fullName,
        email,
        phone,
        propertyType,
        openings,
        interests,
      });

      const firstName = fullName.trim().split(/\s+/)[0] || fullName.trim();
      setSubmittedSummary({
        firstName,
        phone: phone.trim(),
        propertyType,
        openings,
        interests: [...interests],
      });
    } catch {
      setSubmitError('We could not send that just now. Please try again or call us.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setStep(1);
    setPropertyType(null);
    setOpenings(null);
    setInterests([]);
    setFullName('');
    setPhone('');
    setEmail('');
    setSubmitError(null);
    setSubmittedSummary(null);
  };

  return (
    <section id="quote" className="bg-white py-14 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#FFFBEB] border border-[#E7E1D6] rounded-2xl p-6 sm:p-10 lg:p-12">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#9A5A08]">
              GET PEACE OF MIND TODAY
            </p>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#1C1712] mt-2 text-balance">
              Build your system in four steps
            </h2>
            <p className="text-sm sm:text-base text-stone-700 mt-2.5 leading-relaxed">
              Answer a few questions and we will recommend the right cameras and plan for your
              property. No obligation, no pressure.
            </p>
          </div>

          {submittedSummary ? (
            <div className="mt-8 bg-white border border-[#E7E1D6] rounded-2xl p-6 sm:p-8">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#FAC114] text-[#1C1712] mb-4">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-display text-2xl font-semibold tracking-tight text-[#1C1712]">
                Your recommendation is on its way
              </h3>
              <p className="text-base text-stone-700 mt-3 leading-relaxed">
                Thanks, {submittedSummary.firstName}. We have your details and a specialist will
                call <span className="font-semibold text-[#1C1712]">{submittedSummary.phone}</span>{' '}
                within one business day with a system built for your{' '}
                {PROPERTY_TYPE_LABELS[submittedSummary.propertyType].toLowerCase()} and{' '}
                {submittedSummary.openings} openings.
              </p>
              <p className="text-sm text-stone-600 mt-4 pt-4 border-t border-[#E7E1D6]">
                <span className="font-semibold text-[#1C1712]">Selected interests:</span>{' '}
                {submittedSummary.interests.map((item) => INTEREST_LABELS[item]).join(', ')}.
              </p>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-sm font-semibold text-[#9A5A08] hover:underline cursor-pointer"
                >
                  Start another quote request
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8">
              <div className="flex items-center justify-between gap-4 pb-6 border-b border-[#E7E1D6]">
                <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#9A5A08] tabular-nums">
                  STEP {step} OF 4
                </span>
                <div className="flex items-center gap-2" aria-hidden="true">
                  {[1, 2, 3, 4].map((segment) => (
                    <span
                      key={segment}
                      className={`h-1.5 w-8 sm:w-12 rounded-full transition-colors duration-200 ${
                        segment <= step ? 'bg-[#FAC114]' : 'bg-[#E7E1D6]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {step === 1 && (
                <div className="pt-6">
                  <h3 className="font-display text-lg sm:text-xl font-semibold text-[#1C1712]">
                    What kind of property are we securing?
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-5">
                    {PROPERTY_OPTIONS.map((option) => {
                      const Icon = option.icon;
                      const selected = propertyType === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setPropertyType(option.value)}
                          className={`flex items-center sm:flex-col sm:items-start gap-3.5 p-5 rounded-2xl border text-left transition-all cursor-pointer min-h-[56px] ${
                            selected
                              ? 'border-[#FAC114] bg-[#FFFBEB] ring-2 ring-[#FAC114]'
                              : 'border-[#E7E1D6] bg-white hover:border-[#1C1712]/35'
                          }`}
                        >
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                              selected
                                ? 'bg-[#FAC114] text-[#1C1712]'
                                : 'bg-[#FFFBEB] text-[#9A5A08] border border-[#E7E1D6]'
                            }`}
                          >
                            <Icon className="w-5 h-5" aria-hidden="true" />
                          </div>
                          <span className="font-display text-base font-semibold text-[#1C1712]">
                            {option.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="pt-6">
                  <h3 className="font-display text-lg sm:text-xl font-semibold text-[#1C1712]">
                    How many doors and windows do you want covered?
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mt-5">
                    {OPENINGS_OPTIONS.map((count) => {
                      const selected = openings === count;
                      return (
                        <button
                          key={count}
                          type="button"
                          onClick={() => setOpenings(count)}
                          className={`flex flex-col items-start justify-between p-5 rounded-2xl border text-left transition-all cursor-pointer ${
                            selected
                              ? 'border-[#FAC114] bg-[#FFFBEB] ring-2 ring-[#FAC114]'
                              : 'border-[#E7E1D6] bg-white hover:border-[#1C1712]/35'
                          }`}
                        >
                          <span className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1712] tabular-nums">
                            {count}
                          </span>
                          <span className="text-xs sm:text-sm text-stone-600 mt-2">
                            {count === '1' ? 'door or window' : 'doors & windows'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="pt-6">
                  <h3 className="font-display text-lg sm:text-xl font-semibold text-[#1C1712]">
                    Which equipment are you interested in?
                  </h3>
                  <p className="text-sm text-stone-600 mt-1">
                    Select one or more options. We will size the package to match.
                  </p>
                  <div className="flex flex-wrap gap-3 mt-5">
                    {INTEREST_OPTIONS.map((option) => {
                      const Icon = option.icon;
                      const selected = interests.includes(option.value);
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => toggleInterest(option.value)}
                          aria-pressed={selected}
                          className={`inline-flex items-center gap-2.5 rounded-full px-5 py-3 text-sm font-medium border transition-all cursor-pointer min-h-[44px] ${
                            selected
                              ? 'border-[#FAC114] bg-[#FFFBEB] ring-2 ring-[#FAC114] text-[#1C1712] font-semibold'
                              : 'border-[#E7E1D6] bg-white text-[#1C1712] hover:border-[#1C1712]/35'
                          }`}
                        >
                          <Icon className="w-4 h-4 text-[#9A5A08]" aria-hidden="true" />
                          <span>{option.label}</span>
                          {selected && (
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#FAC114] text-[#1C1712]">
                              <Check className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="pt-6 space-y-5">
                  <div>
                    <h3 className="font-display text-lg sm:text-xl font-semibold text-[#1C1712]">
                      Where should we send your recommendation?
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label
                        htmlFor="quiz-name"
                        className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5"
                      >
                        Full name
                      </label>
                      <input
                        id="quiz-name"
                        type="text"
                        required
                        maxLength={QUOTE_VALIDATION.NAME_MAX_LENGTH}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Kemar Brown"
                        className="w-full rounded-xl border border-[#E7E1D6] bg-white px-4 py-3 text-sm text-[#1C1712] placeholder:text-stone-400 focus:outline-none focus:border-[#1C1712] focus:ring-2 focus:ring-[#FAC114]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="quiz-phone"
                        className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5"
                      >
                        Phone
                      </label>
                      <input
                        id="quiz-phone"
                        type="tel"
                        required
                        minLength={QUOTE_VALIDATION.PHONE_MIN_LENGTH}
                        maxLength={QUOTE_VALIDATION.PHONE_MAX_LENGTH}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(876) 555-0142"
                        className="w-full rounded-xl border border-[#E7E1D6] bg-white px-4 py-3 text-sm text-[#1C1712] placeholder:text-stone-400 focus:outline-none focus:border-[#1C1712] focus:ring-2 focus:ring-[#FAC114]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="quiz-email"
                        className="block text-xs font-semibold uppercase tracking-wider text-stone-700 mb-1.5"
                      >
                        Email
                      </label>
                      <input
                        id="quiz-email"
                        type="email"
                        required
                        maxLength={QUOTE_VALIDATION.EMAIL_MAX_LENGTH}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-[#E7E1D6] bg-white px-4 py-3 text-sm text-[#1C1712] placeholder:text-stone-400 focus:outline-none focus:border-[#1C1712] focus:ring-2 focus:ring-[#FAC114]"
                      />
                    </div>
                  </div>

                  <p className="text-xs text-stone-600">
                    By submitting you agree to be contacted about your quote. We never sell your
                    details.
                  </p>

                  {submitError && (
                    <div
                      role="alert"
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
                    >
                      <div className="flex items-center gap-2.5">
                        <AlertCircle className="w-4 h-4 shrink-0 text-red-700" aria-hidden="true" />
                        <span>{submitError}</span>
                      </div>
                      <a
                        href="tel:+18767918613"
                        className="inline-flex items-center gap-1.5 font-semibold text-red-900 underline whitespace-nowrap"
                      >
                        <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                        (876) 791-8613
                      </a>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-8 pt-6 border-t border-[#E7E1D6] flex items-center justify-between gap-4">
                <div>
                  {step > 1 && (
                    <button
                      type="button"
                      onClick={handleBack}
                      disabled={submitting}
                      className="inline-flex items-center justify-center rounded-full border border-[#E7E1D6] bg-white text-[#1C1712] px-6 py-3 text-sm font-semibold hover:bg-stone-50 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      Back
                    </button>
                  )}
                </div>

                {step < 4 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={!canAdvance}
                    className="inline-flex items-center justify-center rounded-full bg-[#FAC114] text-[#1C1712] px-7 py-3 text-sm font-semibold hover:bg-[#e5ae0c] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!canAdvance || submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FAC114] text-[#1C1712] px-7 py-3 text-sm font-semibold hover:bg-[#e5ae0c] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Sending</span>
                      </>
                    ) : (
                      <span>Get my recommendation</span>
                    )}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
