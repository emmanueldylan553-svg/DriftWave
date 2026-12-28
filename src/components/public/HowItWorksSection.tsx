const STEPS = [
  {
    number: '01',
    title: 'Tell us about your home',
    body: 'Complete the four-step quiz with your property type, entry points and equipment interests.',
  },
  {
    number: '02',
    title: 'We design the system',
    body: 'A specialist calls within one business day to confirm camera angles, power options and a tailored JMD quote.',
  },
  {
    number: '03',
    title: 'Our technicians install',
    body: 'One visit, usually under four hours. Clean mounting, weatherproof seals and zero third-party contractors.',
  },
  {
    number: '04',
    title: 'You are live the same day',
    body: 'We pair every camera, doorbell, light and sensor to one app and walk your household through how it works.',
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-[#FFFBEB] border-y border-[#E7E1D6] py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#9A5A08]">
            HOW IT WORKS
          </p>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#1C1712] mt-2 text-balance">
            From first call to first alert in a week
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {STEPS.map((step) => (
            <div key={step.number} className="pt-6 border-t border-[#1C1712]/15">
              <span className="font-mono text-sm font-semibold text-[#9A5A08] tabular-nums">
                {step.number}
              </span>
              <h3 className="font-display text-lg font-semibold tracking-tight text-[#1C1712] mt-3">
                {step.title}
              </h3>
              <p className="text-sm text-stone-700 mt-2 leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
