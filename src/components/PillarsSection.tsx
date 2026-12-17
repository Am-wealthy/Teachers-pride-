import { useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  Download,
  FileText,
  MonitorSmartphone,
  ScanText,
} from 'lucide-react';
import { downloadThirdImageReport } from '../utils/pdfGenerator';
import { useScrollReveal } from '../hooks/useScrollReveal';

export function PillarsSection() {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();
  const [activeOcrRow, setActiveOcrRow] = useState(0);
  const [savedSample, setSavedSample] = useState(false);

  const ocrRows = [
    { raw: 'Amina Okafor   92  88  91', name: 'Amina Okafor', scores: [92, 88, 91] },
    { raw: 'Daniel Mensah  78  82  74', name: 'Daniel Mensah', scores: [78, 82, 74] },
    { raw: 'Chidinma Nwosu 95  93  90', name: 'Chidinma Nwosu', scores: [95, 93, 90] },
  ];

  const handleDownloadQuickPdf = () => {
    downloadThirdImageReport();
    setSavedSample(true);
    window.setTimeout(() => setSavedSample(false), 3500);
  };

  return (
    <section
      id="features"
      ref={ref}
      aria-labelledby="bento-heading"
      className="scroll-mt-20 border-b border-[#E2E8F0] bg-[#F8FAFC] py-20 sm:py-24"
    >
      <div
        className={`mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 reveal-element ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#B5851C]">
            Why Modern Educators Switch
          </p>
          <h2
            id="bento-heading"
            className="mt-2.5 text-3xl font-extrabold tracking-[-0.03em] text-[#0A193B] sm:text-4xl"
          >
            Engineered to replace calculators and spreadsheets.
          </h2>
        </div>

        {/* 2x2 Asymmetric Bento Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-12">
          {/* Card 1: Zero Manual Typing (7 cols) */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-2xs transition-all duration-200 hover:border-slate-300 hover:shadow-md md:col-span-7">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE4F2] bg-[#F7F9FC] text-[#0A193B]">
                  <ScanText className="h-5 w-5 text-[#14357A]" />
                </span>
                <span className="font-mono text-xs font-semibold text-slate-400">01 · OCR</span>
              </div>

              <h3 className="mt-5 text-xl font-bold tracking-[-0.025em] text-[#0A193B]">
                Zero Manual Typing
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Instant optical extraction turns handwritten student rows and subject marks
                into structured cells—click a row below to inspect token mapping.
              </p>
            </div>

            {/* Interactive OCR Mini-UI Preview */}
            <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <div className="space-y-1.5">
                {ocrRows.map((row, idx) => {
                  const selected = idx === activeOcrRow;
                  return (
                    <button
                      key={row.name}
                      type="button"
                      onClick={() => setActiveOcrRow(idx)}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left font-mono text-xs transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#10B981] bg-white shadow-2xs'
                          : 'border-transparent bg-transparent hover:bg-white/70'
                      }`}
                    >
                      <span className="truncate text-slate-500">{row.raw}</span>
                      <span className="inline-flex items-center gap-1.5 shrink-0 font-semibold text-[#059669]">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                        Parsed
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-3 font-mono text-[11px]">
                <span className="rounded bg-[#0A193B] px-2 py-0.5 text-white">
                  {ocrRows[activeOcrRow].name}
                </span>
                {ocrRows[activeOcrRow].scores.map((score, i) => (
                  <span
                    key={i}
                    className="rounded border border-[#E2E8F0] bg-white px-2 py-0.5 text-[#0A193B] tabular-nums"
                  >
                    Score_{i + 1}: {score}
                  </span>
                ))}
              </div>
            </div>
          </article>

          {/* Card 2: 100% Arithmetic Precision (5 cols) */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-2xs transition-all duration-200 hover:border-slate-300 hover:shadow-md md:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE4F2] bg-[#F7F9FC] text-[#0A193B]">
                  <Calculator className="h-5 w-5 text-[#C9982C]" />
                </span>
                <span className="font-mono text-xs font-semibold text-slate-400">02 · MATH</span>
              </div>

              <h3 className="mt-5 text-xl font-bold tracking-[-0.025em] text-[#0A193B]">
                100% Arithmetic Precision
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Eliminates late-night calculator fatigue. Calculates First Term, Second Term, Third
                Term, and Annual cumulative totals, averages, tie rankings, and grade thresholds
                deterministically.
              </p>
            </div>

            {/* Monospace Formula Mini-UI */}
            <div className="mt-6 rounded-xl border border-[#1E3A7A]/60 bg-gradient-to-br from-[#0A193B] to-[#0F275E] p-4 font-mono text-xs text-slate-300 tabular-nums">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>formula_eval.ts</span>
                <span className="text-[#F3D37A]">VERIFIED</span>
              </div>
              <div className="mt-3 space-y-1.5">
                <p>
                  <span className="text-slate-400">sum =</span> 92 + 88 + 91 + 86 + 89{' '}
                  <span className="text-white font-semibold">= 446</span>
                </p>
                <p>
                  <span className="text-slate-400">avg =</span> 446 / 500 * 100{' '}
                  <span className="text-white font-semibold">= 89.2%</span>
                </p>
                <p>
                  <span className="text-slate-400">grd =</span> boundary(89.2){' '}
                  <span className="text-[#F3D37A] font-bold">=&gt; Grade A</span>
                </p>
              </div>
            </div>
          </article>

          {/* Card 3: Instant Official PDFs (5 cols) */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-2xs transition-all duration-200 hover:border-slate-300 hover:shadow-md md:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0A193B]">
                  <FileText className="h-5 w-5 text-[#10B981]" />
                </span>
                <span className="font-mono text-xs font-semibold text-slate-400">03 · PDF</span>
              </div>

              <h3 className="mt-5 text-xl font-bold tracking-[-0.025em] text-[#0A193B]">
                Instant Official PDFs
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Download crisp, print-ready 1st, 2nd, 3rd Term, and Annual broadsheets complete with
                class means, pass rates, and approval lines.
              </p>
            </div>

            {/* Sleek Downloadable PDF Mini-Card */}
            <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0A193B] font-mono text-[10px] font-bold text-[#E5C158]">
                  PDF
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#0A193B]">
                    Grade_10B_Broadsheet.pdf
                  </p>
                  <p className="font-mono text-[11px] text-slate-500">Print-ready · A4 / Letter</p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDownloadQuickPdf}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#0A193B] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#14357A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-[#E5C158]" />
                <span>{savedSample ? 'Saved' : 'Download'}</span>
              </button>
            </div>
          </article>

          {/* Card 4: Built for Mobile & Desktop (7 cols) */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-2xs transition-all duration-200 hover:border-slate-300 hover:shadow-md md:col-span-7">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE4F2] bg-[#F7F9FC] text-[#0A193B]">
                  <MonitorSmartphone className="h-5 w-5 text-[#14357A]" />
                </span>
                <span className="font-mono text-xs font-semibold text-slate-400">04 · SYNC</span>
              </div>

              <h3 className="mt-5 text-xl font-bold tracking-[-0.025em] text-[#0A193B]">
                Built for Mobile &amp; Desktop
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Capture directly from your phone camera at your desk, then verify, edit, or
                print seamlessly from any laptop or tablet.
              </p>
            </div>

            {/* Phone-to-Desktop Workflow Mini-UI */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#DCE4F2] bg-[#F7F9FC] p-3.5">
                <p className="font-mono text-[10px] font-semibold uppercase text-slate-400">
                  Mobile Capture
                </p>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#0A193B]">Snap ledger photo</span>
                  <span className="rounded-full bg-[#10B981]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#059669]">
                    390px Ready
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-[#DCE4F2] bg-[#F7F9FC] p-3.5">
                <p className="font-mono text-[10px] font-semibold uppercase text-slate-400">
                  Desktop &amp; Print
                </p>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#0A193B]">Broadsheet PDF export</span>
                  <span className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#9A7113]">
                    Instant Sync
                  </span>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
