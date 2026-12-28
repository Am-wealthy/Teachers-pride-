import { useState } from 'react';
import { ArrowRight, Camera, CheckCircle2, Cpu, Download, FileCheck2 } from 'lucide-react';
import { SAMPLE_BROADSHEETS } from '../data/landingSampleSheets';
import { calculateBroadsheet } from '../utils/gradingEngine';
import { downloadThirdImageReport } from '../utils/pdfGenerator';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface WalkthroughSectionProps {
  onTryStudio: () => void;
}

const STEPS = [
  {
    number: '01',
    pill: '01 Snap',
    title: 'Capture any grade sheet',
    description:
      'Snap a photo of your handwritten or printed mark book right from your phone or upload an existing image—no special template required.',
    icon: Camera,
  },
  {
    number: '02',
    pill: '02 Auto-Calculate',
    title: 'Instant OCR & precision math',
    description:
      'Our engine extracts every student name and subject mark, computing 1st Term, 2nd Term, 3rd Term, and Annual cumulative totals, percentage averages, class ranks, and grades in milliseconds.',
    icon: Cpu,
  },
  {
    number: '03',
    pill: '03 Export PDF',
    title: 'Download print-ready broadsheets',
    description:
      'Review the structured table, adjust any score if needed, and export an official, cleanly formatted PDF ready for administrators and parents.',
    icon: FileCheck2,
  },
];

export function WalkthroughSection({ onTryStudio }: WalkthroughSectionProps) {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();
  const [activeIndex, setActiveIndex] = useState(0);
  const [downloadedName, setDownloadedName] = useState<string | null>(null);

  const sampleSheet = calculateBroadsheet(SAMPLE_BROADSHEETS[1]);
  const currentStep = STEPS[activeIndex];

  const handleDownloadSample = () => {
    const filename = downloadThirdImageReport();
    setDownloadedName(filename);
    window.setTimeout(() => setDownloadedName(null), 4000);
  };

  return (
    <section
      id="how-it-works"
      ref={ref}
      className="scroll-mt-20 border-b border-[#E2E8F0] bg-[#F7F9FC] py-20 sm:py-24"
    >
      <div
        className={`mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 reveal-element ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        {/* Header + Numbered Pill Tabs */}
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#B5851C]">
              How It Works
            </p>
            <h2 className="mt-2.5 text-3xl font-extrabold tracking-[-0.03em] text-[#0A193B] sm:text-4xl">
              Three steps from paper ledger to official PDF.
            </h2>
          </div>

          {/* Sleek numbered pill stepper */}
          <div
            role="tablist"
            aria-label="Workflow steps"
            className="grid w-full grid-cols-3 gap-1.5 rounded-full border border-[#DCE4F2] bg-white p-1.5 shadow-2xs sm:inline-flex sm:w-auto"
          >
            {STEPS.map((step, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={step.number}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveIndex(idx)}
                  className={`min-h-[38px] rounded-full px-3 sm:px-5 py-1.5 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0A193B] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#0A193B]'
                  }`}
                >
                  {step.pill}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Step Preview Card */}
        <div
          key={currentStep.number}
          className="animate-smooth-rise mt-8 grid grid-cols-1 gap-8 rounded-2xl border border-[#DCE4F2] bg-white p-6 sm:p-8 shadow-[0_16px_44px_-20px_rgba(10,25,59,0.09)] lg:grid-cols-12 lg:items-center"
        >
          {/* Left explanation */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#F7F9FC] px-3 py-1 font-mono text-xs font-semibold text-[#0A193B]">
              <currentStep.icon className="h-3.5 w-3.5 text-[#C9982C]" />
              <span>Step {currentStep.number} of 03</span>
            </div>

            <h3 className="mt-4 text-2xl font-bold tracking-[-0.03em] text-[#0A193B]">
              {currentStep.title}
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {currentStep.description}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onTryStudio}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#0A193B] px-5 py-2 text-xs font-semibold text-white transition-all hover:bg-[#14357A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Try With a Grade Sheet</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#E5C158]" />
              </button>

              <button
                type="button"
                onClick={handleDownloadSample}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#DCE4F2] bg-[#F7F9FC] px-4 py-2 text-xs font-semibold text-[#0A193B] transition-colors hover:border-[#C9982C]/60 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-[#14357A]" />
                <span>{downloadedName ? `Saved ${downloadedName}` : 'Sample PDF'}</span>
              </button>
            </div>
          </div>

          {/* Right visual preview for active step */}
          <div className="lg:col-span-7">
            {activeIndex === 0 && (
              <div className="overflow-hidden rounded-xl border border-[#DCE4F2] bg-[#F7F9FC] p-2 shadow-xs">
                <img
                  src="/assets/aistudio/Gemini_Generated_Image_g119njg119njg119_bfee157c.jpeg"
                  alt="Streamline your grading with Teachers Pride: Upload Grade Sheet, Automatic Calculation, Instant Result Sheet"
                  className="w-full rounded-lg object-contain"
                />
              </div>
            )}

            {activeIndex === 1 && (
              <div className="rounded-xl border border-[#DCE4F2] bg-[#F7F9FC] p-5">
                <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-slate-500">
                  <span>ARITHMETIC_ENGINE · DETERMINISTIC</span>
                  <span className="font-semibold text-[#059669]">0 ERRORS</span>
                </div>
                <div className="space-y-2.5">
                  {sampleSheet.rows.slice(0, 4).map((row) => (
                    <div
                      key={row.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DCE4F2] bg-white px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#0A193B]">{row.name}</p>
                        <p className="mt-0.5 font-mono text-xs tabular-nums text-slate-500">
                          SUM({row.scores.join(', ')}) = {row.total} / {row.maxPossible}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                        <span className="font-semibold text-[#0A193B]">
                          {row.average.toFixed(1)}%
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/10 px-2.5 py-1 font-semibold text-[#059669]">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                          {row.letterGrade}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeIndex === 2 && (
              <div className="rounded-xl border border-[#DCE4F2] bg-[#F7F9FC] p-5">
                <div className="rounded-xl border border-[#DCE4F2] bg-white p-5 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                    <div>
                      <p className="text-xs font-bold text-[#0A193B]">{sampleSheet.school}</p>
                      <p className="text-[11px] text-slate-500">
                        {sampleSheet.title} · {sampleSheet.term}
                      </p>
                    </div>
                    <span className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#9A7113]">
                      Mean {sampleSheet.classAverage}%
                    </span>
                  </div>

                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-xs tabular-nums">
                      <thead>
                        <tr className="border-b border-[#E2E8F0] font-mono text-[10px] uppercase text-slate-400">
                          <th className="py-1.5 pr-3">Student</th>
                          <th className="py-1.5 px-2 text-right">Total</th>
                          <th className="py-1.5 px-2 text-right">Avg %</th>
                          <th className="py-1.5 px-2 text-right">Grade</th>
                          <th className="py-1.5 pl-2 text-right">Rank</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {sampleSheet.rows.slice(0, 4).map((row) => (
                          <tr key={row.id}>
                            <td className="py-2 pr-3 font-medium text-[#0A193B]">{row.name}</td>
                            <td className="py-2 px-2 text-right font-mono text-slate-700">
                              {row.total}
                            </td>
                            <td className="py-2 px-2 text-right font-mono text-slate-800">
                              {row.average.toFixed(1)}%
                            </td>
                            <td className="py-2 px-2 text-right font-mono font-bold text-[#059669]">
                              {row.letterGrade}
                            </td>
                            <td className="py-2 pl-2 text-right font-mono text-slate-500">
                              #{row.rank}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
