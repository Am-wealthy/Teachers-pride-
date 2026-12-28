import { useState } from 'react';
import { Download, SlidersHorizontal } from 'lucide-react';
import { SAMPLE_BROADSHEETS } from '../data/landingSampleSheets';
import { calculateBroadsheet } from '../utils/gradingEngine';
import { downloadThirdImageReport } from '../utils/pdfGenerator';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { OcrViewfinderWidget } from './OcrViewfinderWidget';

type DemoViewMode = 'raw' | 'pdf' | 'split';

interface BeforeAfterSectionProps {
  onOpenStudio: (sheetId: string) => void;
}

export function BeforeAfterSection({ onOpenStudio }: BeforeAfterSectionProps) {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();
  const [selectedIdx, setSelectedIdx] = useState(1);
  const [mode, setMode] = useState<DemoViewMode>('pdf');
  const [sliderPos, setSliderPos] = useState(50);
  const [downloadedFile, setDownloadedFile] = useState<string | null>(null);

  const rawInput = SAMPLE_BROADSHEETS[selectedIdx];
  const calculated = calculateBroadsheet(rawInput);

  const handleDownload = () => {
    const file = downloadThirdImageReport();
    setDownloadedFile(file);
    window.setTimeout(() => setDownloadedFile(null), 4000);
  };

  return (
    <section
      id="live-demo"
      ref={ref}
      className="scroll-mt-20 overflow-x-hidden border-b border-[#E2E8F0] bg-[#FFFFFF] py-20 sm:py-24"
    >
      <div
        className={`mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 reveal-element ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        {/* Header + Controls */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#14357A]">
              Interactive Live Demo
            </p>
            <h2 className="mt-2.5 text-3xl font-extrabold tracking-[-0.03em] text-[#0A193B] sm:text-4xl">
              Compare raw marks against the finished Teachers Pride PDF.
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Toggle between the uncalculated raw paper table and the automated Teachers Pride OCR
              calculation view—or drag the live comparison slider.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Dataset switch */}
            <div
              role="group"
              aria-label="Sample class selector"
              className="flex flex-wrap items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1"
            >
              {SAMPLE_BROADSHEETS.map((sample, idx) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedIdx === idx
                      ? 'bg-white text-[#0A193B] font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-[#0A193B]'
                  }`}
                >
                  {idx === 0
                    ? 'Class 11-B'
                    : idx === 1
                      ? 'Grade 10B STEM'
                      : 'Year 8A Humanities'}
                </button>
              ))}
            </div>

            {/* Sleek segmented pill toggle */}
            <div
              role="group"
              aria-label="Comparison view mode"
              className="flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1"
            >
              <button
                type="button"
                onClick={() => setMode('raw')}
                className={`min-h-[34px] rounded-full px-3.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'raw'
                    ? 'bg-[#0A193B] text-white'
                    : 'text-slate-600 hover:text-[#0A193B]'
                }`}
              >
                Raw Paper Sheet
              </button>
              <button
                type="button"
                onClick={() => setMode('pdf')}
                className={`min-h-[34px] rounded-full px-3.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'pdf'
                    ? 'bg-[#0A193B] text-white'
                    : 'text-slate-600 hover:text-[#0A193B]'
                }`}
              >
                Teachers Pride PDF
              </button>
              <button
                type="button"
                onClick={() => setMode('split')}
                className={`min-h-[34px] rounded-full px-3.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'split'
                    ? 'bg-[#0A193B] text-white'
                    : 'text-slate-600 hover:text-[#0A193B]'
                }`}
              >
                Slider
              </button>
            </div>
          </div>
        </div>

        {/* Comparison Viewport */}
        <div className="mt-8">
          {mode === 'split' ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500">
                <span>Left: Messy Raw Paper Sheet</span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[#0A193B]">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#10B981]" />
                  {sliderPos}%
                </span>
                <span className="font-semibold text-[#059669]">Right: Teachers Pride PDF</span>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-[#E2E8F0] bg-white select-none">
                <div className="w-full py-4 sm:py-6 px-3 sm:px-6 bg-white">
                  <OcrViewfinderWidget onOpenStudio={() => onOpenStudio(rawInput.id)} />
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden bg-[#F8FAFC]"
                  style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                >
                  <div className="h-full w-full p-5 sm:p-7">
                    <RawPaperTable raw={rawInput} />
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-[#0A193B]"
                  style={{ left: `${sliderPos}%` }}
                >
                  <div className="absolute top-1/2 -left-4 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#0A193B] bg-white text-[11px] font-bold text-[#0A193B] shadow-md">
                    ↔
                  </div>
                </div>

                <input
                  type="range"
                  min={8}
                  max={92}
                  value={sliderPos}
                  onChange={(e) => setSliderPos(Number(e.target.value))}
                  aria-label="Comparison slider between raw paper sheet and Teachers Pride PDF"
                  className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
                />
              </div>
            </div>
          ) : mode === 'raw' ? (
            <div className="animate-smooth-rise rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-8">
              <RawPaperTable raw={rawInput} />
            </div>
          ) : (
            <div className="animate-smooth-rise py-2">
              <OcrViewfinderWidget onOpenStudio={() => onOpenStudio(rawInput.id)} />
            </div>
          )}

          {/* Action bar */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] pt-5">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-slate-600 tabular-nums">
              <span>{calculated.rows.length} students</span>
              <span aria-hidden="true" className="text-slate-300">/</span>
              <span>Mean {calculated.classAverage}%</span>
              <span aria-hidden="true" className="text-slate-300">/</span>
              <span className="text-[#059669] font-semibold">
                Pass Rate {calculated.passRate}%
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0A193B] transition-colors hover:bg-[#F8FAFC] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-slate-600" />
                <span>{downloadedFile ? `Saved ${downloadedFile}` : 'Download Official PDF'}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenStudio(rawInput.id)}
                className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#0A193B] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#14357A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Edit &amp; Test in Studio
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function RawPaperTable({ raw }: { raw: (typeof SAMPLE_BROADSHEETS)[number] }) {
  return (
    <div className="font-mono text-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-slate-300 pb-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            RAW PAPER LEDGER · UNCALCULATED
          </p>
          <p className="mt-1 text-sm font-bold text-[#0A193B]">
            {raw.title} — {raw.educator}
          </p>
        </div>
        <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
          Manual corrections &amp; missing sums
        </span>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-xs tabular-nums">
          <thead>
            <tr className="border-b border-slate-300 text-slate-500">
              <th className="py-2 pr-3 font-semibold">Name</th>
              {raw.subjects.map((subj) => (
                <th key={subj} className="py-2 px-2 font-semibold">
                  {subj}
                </th>
              ))}
              <th className="py-2 px-2 font-semibold text-amber-700">Note</th>
              <th className="py-2 pl-2 text-right font-semibold">Tot / Avg</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80">
            {raw.students.map((st, idx) => (
              <tr key={st.id}>
                <td className="py-2.5 pr-3 font-medium">{st.name}</td>
                {st.scores.map((score, sIdx) => (
                  <td
                    key={sIdx}
                    className={`py-2.5 px-2 ${
                      idx === 0 && sIdx === 1
                        ? 'underline decoration-wavy decoration-rose-500'
                        : ''
                    }`}
                  >
                    {score}
                  </td>
                ))}
                <td className="py-2.5 px-2 text-[11px] italic text-amber-700">
                  {st.rawNote ?? '—'}
                </td>
                <td className="py-2.5 pl-2 text-right text-slate-400">? / ?</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

