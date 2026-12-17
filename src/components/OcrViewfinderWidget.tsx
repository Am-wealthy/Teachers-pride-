import { useState } from 'react';
import { CheckCircle2, FileSpreadsheet } from 'lucide-react';

interface OcrViewfinderWidgetProps {
  onOpenStudio: () => void;
}

interface ScannedStudent {
  id: string;
  name: string;
  scores: number[];
  total: number;
  average: string;
  grade: string;
}

const SCANNED_STUDENTS: ScannedStudent[] = [
  {
    id: 'amina',
    name: 'Amina Okafor',
    scores: [82, 76, 79, 75, 80, 76],
    total: 468,
    average: '78.0%',
    grade: 'A',
  },
  {
    id: 'daniel',
    name: 'Daniel Mensah',
    scores: [88, 84, 86, 81, 85, 84],
    total: 508,
    average: '84.7%',
    grade: 'A',
  },
  {
    id: 'chidinma',
    name: 'Chidinma Nwosu',
    scores: [92, 90, 94, 89, 91, 90],
    total: 546,
    average: '91.0%',
    grade: 'A+',
  },
];

const SUBJECT_CODES = ['MTH', 'PHY', 'CHM', 'BIO', 'ENG', 'CSC'];

export function OcrViewfinderWidget({ onOpenStudio }: OcrViewfinderWidgetProps) {
  const [activeRowIdx, setActiveRowIdx] = useState(0);
  const selected = SCANNED_STUDENTS[activeRowIdx];

  return (
    <div className="relative mx-auto max-w-2xl rounded-3xl border border-[#DCE4F2] bg-[#F7F9FC]/90 p-4 sm:p-6 shadow-[0_24px_64px_-24px_rgba(10,25,59,0.16)] backdrop-blur-md">
      {/* Smartphone Viewfinder Card in Royal Navy */}
      <div className="rounded-2xl border border-[#1E3A7A]/60 bg-gradient-to-br from-[#0A193B] to-[#0F275E] p-4 sm:p-5 text-white">
        {/* Top bezel bar */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#E5C158]" />
            <span className="truncate font-mono text-[10px] sm:text-[11px] font-semibold tracking-wider text-slate-200">
              VIEWFINDER · OCR_CAPTURE
            </span>
          </div>
          <span className="shrink-0 whitespace-nowrap rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#F3D37A]">
            AUTO-SCANNING
          </span>
        </div>

        {/* Paper grade sheet framed inside phone camera with glowing gold scan beam */}
        <div className="relative mt-4 overflow-hidden rounded-xl border border-white/15 bg-white p-3.5 text-[#0A193B]">
          <div
            aria-hidden="true"
            className="animate-laser-scan pointer-events-none absolute inset-x-0 top-0 z-10 h-12 border-b-2 border-[#C9982C] bg-gradient-to-b from-transparent via-[#D4AF37]/20 to-[#D4AF37]/5 shadow-[0_4px_18px_rgba(201,152,44,0.35)]"
          />

          <div className="mb-2 flex items-center justify-between font-mono text-[10px] text-slate-400">
            <span>GRADE_10B_LEDGER.JPG</span>
            <span>6 SUBJECTS / ROW</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-[11px] tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400">
                  <th className="py-1 pr-2 font-semibold">STUDENT</th>
                  {SUBJECT_CODES.map((code) => (
                    <th key={code} className="py-1 px-1.5 text-right font-semibold">
                      {code}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SCANNED_STUDENTS.map((student, idx) => {
                  const isSelected = idx === activeRowIdx;
                  return (
                    <tr
                      key={student.id}
                      className={isSelected ? 'bg-[#14357A]/[0.07]' : 'hover:bg-slate-50'}
                    >
                      <td className="py-2 pr-2">
                        <button
                          type="button"
                          onClick={() => setActiveRowIdx(idx)}
                          className="text-left font-sans text-xs font-semibold text-[#0A193B] hover:text-[#14357A] cursor-pointer"
                        >
                          {student.name}
                        </button>
                      </td>
                      {student.scores.map((score, sIdx) => (
                        <td
                          key={sIdx}
                          className="py-2 px-1.5 text-right text-slate-700"
                        >
                          {score}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Structured Digital Broadsheet Output Card */}
      <div className="mt-4 rounded-2xl border border-[#DCE4F2] bg-white p-4 sm:p-5 shadow-[0_14px_34px_-16px_rgba(10,25,59,0.14)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#0A193B] text-[#E5C158]">
              <FileSpreadsheet className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-[#0A193B]">{selected.name}</p>
              <p className="font-mono text-[10px] text-slate-500">
                DIGITAL BROADSHEET OUTPUT
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/10 px-2.5 py-1 text-[11px] font-semibold text-[#059669]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
            Verified Math
          </span>
        </div>

        <div className="mt-3.5 grid grid-cols-3 gap-2.5 font-mono tabular-nums">
          <div className="rounded-xl border border-[#DCE4F2] bg-[#F7F9FC] px-3 py-2.5">
            <p className="text-[10px] uppercase text-slate-500">Total</p>
            <p className="mt-0.5 text-sm font-bold text-[#0A193B] sm:text-base">
              {selected.total}
            </p>
          </div>
          <div className="rounded-xl border border-[#DCE4F2] bg-[#F7F9FC] px-3 py-2.5">
            <p className="text-[10px] uppercase text-slate-500">Avg</p>
            <p className="mt-0.5 text-sm font-bold text-[#0A193B] sm:text-base">
              {selected.average}
            </p>
          </div>
          <div className="rounded-xl border border-[#D4AF37]/45 bg-[#D4AF37]/10 px-3 py-2.5">
            <p className="text-[10px] uppercase text-[#9A7113]">Grade</p>
            <p className="mt-0.5 text-sm font-extrabold text-[#9A7113] sm:text-base">
              {selected.grade}
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
          <span>Click any student row above to inspect calculation</span>
          <button
            type="button"
            onClick={onOpenStudio}
            className="font-semibold text-[#14357A] hover:text-[#B5851C] cursor-pointer"
          >
            Edit in Studio →
          </button>
        </div>
      </div>
    </div>
  );
}
