import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';

const FAQS = [
  {
    q: 'Does Teachers Pride work with handwritten grade sheets as well as printed ones?',
    a: 'Yes. Teachers Pride parses both handwritten classroom mark books and printed assessment sheets, capturing student names, subject columns, and crossed-out corrections accurately.',
  },
  {
    q: 'Does Teachers Pride calculate First Term, Second Term, Third Term, and Annual results?',
    a: 'Yes. Teachers Pride automatically calculates 1st Term, 2nd Term, 3rd Term, and cumulative Annual totals, averages, class positions, and promotion remarks from your uploaded sheets.',
  },
  {
    q: 'Can I edit any score before generating the final PDF?',
    a: 'Yes. Every extracted name and mark opens in an interactive verification grid so you can tweak any value and watch totals, averages, and ranks update instantaneously.',
  },
  {
    q: 'Which grading scales and pass thresholds are supported?',
    a: 'Switch anytime between Standard A–F boundaries and Honors A+–F scales. Class averages, tie rankings, and pass rates recalculate automatically.',
  },
  {
    q: 'Do I need a scanner or desktop computer?',
    a: 'No. Snap a photo directly on your phone at your desk, verify the broadsheet in seconds, and export or print the PDF from mobile or desktop.',
  },
  {
    q: 'Who builds and supports Teachers Pride?',
    a: 'Teachers Pride is engineered and maintained by Fav Lis Noble Tech Company for modern schools and educators.',
  },
];

export function FaqSection() {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      ref={ref}
      className="scroll-mt-20 bg-[#FFFFFF] py-20 sm:py-24"
    >
      <div
        className={`mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 reveal-element ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#14357A]">
            FAQ
          </p>
          <h2 className="mt-2.5 text-3xl font-extrabold tracking-[-0.03em] text-[#0A193B] sm:text-4xl">
            Frequently asked questions
          </h2>
        </div>

        <div className="mt-12 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${idx}`}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex min-h-[60px] w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:text-[#14357A] cursor-pointer"
                >
                  <span className="text-sm font-semibold text-[#0A193B] sm:text-base">
                    {item.q}
                  </span>
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#DCE4F2] bg-[#F7F9FC] text-[#0A193B]">
                    {isOpen ? (
                      <Minus className="h-3.5 w-3.5 text-[#C9982C]" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" />
                    )}
                  </span>
                </button>
                {isOpen && (
                  <div
                    id={`faq-panel-${idx}`}
                    className="pb-5 pr-8 text-sm leading-relaxed text-slate-600"
                  >
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
