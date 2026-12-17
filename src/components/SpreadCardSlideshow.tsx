import { useEffect, useState } from 'react';

const SLIDE_DECK_IMAGES = [
  {
    src: '/assets/aistudio/IMG-20261022-WA0009_80500bdb_80500bdb.jpg',
    label: 'Handwritten Mark Book — Part 1 (English, Maths, Igbo)',
  },
  {
    src: '/assets/aistudio/Screenshot_20261201-104915_1_f1255e25.jpg',
    label: 'Official Termly Report Card — Aguekwe Chiagozie Anthony',
  },
  {
    src: '/assets/aistudio/IMG-20261022-WA0005_2d4912df_2d4912df.jpg',
    label: 'Handwritten Mark Book — Part 2 (Civic, Chemistry, Biology, Agric)',
  },
  {
    src: '/assets/aistudio/Screenshot_20260930-102250_c398c749.jpg',
    label: 'Eagles Mind Termly Report Card — Adebayo Adeyemi',
  },
];

export function SpreadCardSlideshow() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = SLIDE_DECK_IMAGES.length;

  useEffect(() => {
    if (paused) return undefined;
    const timer = window.setInterval(() => {
      setActiveIdx((current) => (current + 1) % total);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [paused, total]);

  return (
    <div
      aria-roledescription="carousel"
      aria-label="Teachers Pride sheet to report card slideshow"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative mx-auto w-full max-w-[520px] select-none"
    >
      {/* Frameless spread-out card deck stage — zero enclosing box */}
      <div className="relative mx-auto flex h-[300px] w-full items-center justify-center sm:h-[365px]">
        {SLIDE_DECK_IMAGES.map((slide, idx) => {
          const rel = (idx - activeIdx + total) % total;

          // Left -> Center -> Right card deck flow (loops seamlessly 0 -> 1 -> 2 -> 3 -> 0)
          let positionClasses =
            'translate-x-0 scale-[0.68] opacity-0 pointer-events-none z-0';
          if (rel === 0) {
            positionClasses =
              'translate-x-0 scale-100 rotate-0 opacity-100 z-30 shadow-[0_22px_54px_-14px_rgba(10,25,59,0.28)]';
          } else if (rel === 1) {
            positionClasses =
              '-translate-x-[30%] sm:-translate-x-[36%] scale-[0.80] -rotate-[3deg] opacity-75 hover:opacity-95 z-20 cursor-pointer shadow-[0_14px_34px_-14px_rgba(10,25,59,0.18)]';
          } else if (rel === total - 1) {
            positionClasses =
              'translate-x-[30%] sm:translate-x-[36%] scale-[0.80] rotate-[3deg] opacity-75 hover:opacity-95 z-20 cursor-pointer shadow-[0_14px_34px_-14px_rgba(10,25,59,0.18)]';
          }

          return (
            <button
              key={slide.src}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`Focus slide ${idx + 1}: ${slide.label}`}
              aria-current={rel === 0 ? 'true' : undefined}
              className={`absolute inline-flex max-w-[60vw] sm:max-w-[320px] items-center justify-center overflow-hidden rounded-2xl transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9982C] ${positionClasses}`}
            >
              <img
                src={slide.src}
                alt={slide.label}
                className="block h-[265px] w-auto max-w-full object-contain sm:h-[330px]"
              />
            </button>
          );
        })}
      </div>

      {/* Minimal unboxed indicator dots + subtle caption below */}
      <div className="mt-3 flex flex-col items-center gap-2 text-center">
        <div className="flex items-center gap-2" role="tablist" aria-label="Slideshow navigation">
          {SLIDE_DECK_IMAGES.map((slide, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={slide.src}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Show slide ${idx + 1}`}
                onClick={() => setActiveIdx(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  active
                    ? 'w-8 bg-[#0A193B]'
                    : 'w-2 bg-slate-300 hover:bg-[#C9982C]'
                }`}
              />
            );
          })}
        </div>
        <p className="font-mono text-[11px] font-medium text-slate-500">
          {activeIdx + 1} / {total} · {SLIDE_DECK_IMAGES[activeIdx].label}
        </p>
      </div>
    </div>
  );
}
