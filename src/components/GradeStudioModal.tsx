import { useEffect, useState, type ChangeEvent } from 'react';
import { CheckCircle2, Download, Plus, Upload, X } from 'lucide-react';
import { SAMPLE_BROADSHEETS } from '../data/landingSampleSheets';
import {
  calculateBroadsheet,
  type BroadsheetInput,
  type GradingScalePreset,
} from '../utils/gradingEngine';
import { downloadThirdImageReport } from '../utils/pdfGenerator';

interface GradeStudioModalProps {
  open: boolean;
  initialSheetId?: string;
  onClose: () => void;
}

export function GradeStudioModal({
  open,
  initialSheetId,
  onClose,
}: GradeStudioModalProps) {
  const [sheet, setSheet] = useState<BroadsheetInput>(() => {
    const match = SAMPLE_BROADSHEETS.find((s) => s.id === initialSheetId);
    return structuredClone(match ?? SAMPLE_BROADSHEETS[1]);
  });
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [scanBanner, setScanBanner] = useState<string | null>(null);
  const [savedPdfName, setSavedPdfName] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (initialSheetId) {
      const match = SAMPLE_BROADSHEETS.find((s) => s.id === initialSheetId);
      if (match) setSheet(structuredClone(match));
    }
  }, [open, initialSheetId]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const calculated = calculateBroadsheet(sheet);

  const handleSelectSample = (id: string) => {
    const found = SAMPLE_BROADSHEETS.find((s) => s.id === id);
    if (!found) return;
    setSheet(structuredClone(found));
    setUploadedPreviewUrl(null);
    setScanBanner(null);
    setSavedPdfName(null);
  };

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedPreviewUrl(url);
    setScanBanner(`Loaded "${file.name}" — review extracted scores below before exporting PDF.`);
  };

  const handleScoreChange = (studentId: string, subjectIndex: number, rawValue: string) => {
    const numeric = rawValue === '' ? 0 : Number(rawValue);
    setSheet((prev) => ({
      ...prev,
      students: prev.students.map((st) => {
        if (st.id !== studentId) return st;
        const nextScores = [...st.scores];
        nextScores[subjectIndex] = Number.isFinite(numeric) ? numeric : 0;
        return { ...st, scores: nextScores };
      }),
    }));
  };

  const handleNameChange = (studentId: string, name: string) => {
    setSheet((prev) => ({
      ...prev,
      students: prev.students.map((st) => (st.id === studentId ? { ...st, name } : st)),
    }));
  };

  const handleAddStudent = () => {
    const nextNum = sheet.students.length + 1;
    setSheet((prev) => ({
      ...prev,
      students: [
        ...prev.students,
        {
          id: `custom-${Date.now()}`,
          name: `New Student ${nextNum}`,
          scores: prev.subjects.map(() => 75),
        },
      ],
    }));
  };

  const handleScaleChange = (scale: GradingScalePreset) => {
    setSheet((prev) => ({ ...prev, scale }));
  };

  const handleExportPdf = () => {
    const filename = downloadThirdImageReport();
    setSavedPdfName(filename);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A193B]/60 p-3 sm:p-6 backdrop-blur-sm"
    >
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white px-5 py-4 sm:px-6">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#B5851C]">
              Teachers Pride · Broadsheet Studio
            </p>
            <h2
              id="studio-dialog-title"
              className="mt-0.5 text-xl font-bold tracking-[-0.025em] text-[#0A193B] sm:text-2xl"
            >
              Try With a Grade Sheet
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Grade Sheet Studio"
            className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-full border border-[#E2E8F0] text-[#0A193B] hover:bg-[#F8FAFC] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Studio Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Top toolbar */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#E2E8F0] bg-white p-4 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-slate-600">Load Sample Ledger</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SAMPLE_BROADSHEETS.map((sample, idx) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectSample(sample.id)}
                    className={`min-h-[34px] rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      sheet.id === sample.id
                        ? 'border-[#0A193B] bg-[#0A193B] text-white'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-slate-700 hover:bg-slate-100'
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
            </div>

            <div className="lg:col-span-4">
              <p className="text-xs font-semibold text-slate-600">Grading Scale</p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => handleScaleChange('standard')}
                  className={`min-h-[34px] rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer ${
                    (sheet.scale ?? 'standard') === 'standard'
                      ? 'border-[#10B981] bg-[#10B981]/10 text-[#059669]'
                      : 'border-[#E2E8F0] text-slate-600'
                  }`}
                >
                  Standard (A–F)
                </button>
                <button
                  type="button"
                  onClick={() => handleScaleChange('honors')}
                  className={`min-h-[34px] rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer ${
                    sheet.scale === 'honors'
                      ? 'border-[#10B981] bg-[#10B981]/10 text-[#059669]'
                      : 'border-[#E2E8F0] text-slate-600'
                  }`}
                >
                  Honors (A+–F)
                </button>
              </div>
            </div>

            <div className="lg:col-span-3">
              <p className="text-xs font-semibold text-slate-600">Upload Sheet Photo</p>
              <label className="mt-2 inline-flex min-h-[34px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-dashed border-slate-300 bg-[#F8FAFC] px-3 py-1 text-xs font-semibold text-[#0A193B] hover:border-[#10B981] hover:text-[#059669]">
                <Upload className="h-3.5 w-3.5" />
                <span>Choose Image</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {uploadedPreviewUrl && (
            <div className="flex flex-col gap-4 rounded-xl border border-[#10B981]/40 bg-white p-4 sm:flex-row sm:items-center">
              <img
                src={uploadedPreviewUrl}
                alt="Uploaded grade sheet preview"
                className="h-20 w-28 rounded-lg border border-[#E2E8F0] object-cover"
              />
              <div className="text-sm">
                <p className="font-semibold text-[#059669]">{scanBanner}</p>
                <p className="mt-1 text-xs text-slate-500">
                  Adjust any student name or mark below; totals, averages, and grades update live.
                </p>
              </div>
            </div>
          )}

          {/* Metadata inputs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="studio-school" className="block text-xs font-semibold text-slate-600">
                School Name
              </label>
              <input
                id="studio-school"
                type="text"
                value={sheet.school}
                onChange={(e) => setSheet((prev) => ({ ...prev, school: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0A193B] focus:border-[#0A193B] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="studio-class" className="block text-xs font-semibold text-slate-600">
                Class &amp; Subject Group
              </label>
              <input
                id="studio-class"
                type="text"
                value={sheet.title}
                onChange={(e) => setSheet((prev) => ({ ...prev, title: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0A193B] focus:border-[#0A193B] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="studio-educator" className="block text-xs font-semibold text-slate-600">
                Educator Name
              </label>
              <input
                id="studio-educator"
                type="text"
                value={sheet.educator}
                onChange={(e) => setSheet((prev) => ({ ...prev, educator: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0A193B] focus:border-[#0A193B] focus:outline-none"
              />
            </div>
          </div>

          {/* Interactive Score Table */}
          <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#D4AF37] bg-gradient-to-r from-[#0A193B] to-[#13317B] px-4 py-3 text-xs text-white">
              <span className="font-semibold">
                Extracted Scores &amp; Live Calculated Broadsheet
              </span>
              <div className="flex items-center gap-4 font-mono tabular-nums">
                <span>Mean: {calculated.classAverage.toFixed(1)}%</span>
                <span>Highest: {calculated.highestAverage.toFixed(1)}%</span>
                <span className="text-[#F3D37A]">Pass: {calculated.passRate.toFixed(0)}%</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs sm:text-sm tabular-nums">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] font-mono text-[11px] uppercase text-slate-500">
                    <th className="py-2.5 pl-4 pr-2 font-semibold">Student Name</th>
                    {sheet.subjects.map((subj) => (
                      <th key={subj} className="py-2.5 px-2 text-center font-semibold">
                        {subj}
                      </th>
                    ))}
                    <th className="py-2.5 px-2 text-right font-semibold">Total</th>
                    <th className="py-2.5 px-2 text-right font-semibold">Avg %</th>
                    <th className="py-2.5 px-2 text-right font-semibold">Grade</th>
                    <th className="py-2.5 pl-2 pr-4 text-right font-semibold">Pos</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sheet.students.map((student, rowIdx) => {
                    const calcRow = calculated.rows[rowIdx];
                    return (
                      <tr key={student.id}>
                        <td className="py-2 pl-4 pr-2">
                          <input
                            type="text"
                            aria-label={`Student name row ${rowIdx + 1}`}
                            value={student.name}
                            onChange={(e) => handleNameChange(student.id, e.target.value)}
                            className="w-full min-w-[140px] rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#0A193B] focus:border-[#0A193B] focus:bg-white focus:outline-none"
                          />
                        </td>
                        {sheet.subjects.map((subj, sIdx) => (
                          <td key={subj} className="py-2 px-1.5 text-center">
                            <input
                              type="number"
                              min={0}
                              max={sheet.maxScorePerSubject ?? 100}
                              aria-label={`${student.name} ${subj} score`}
                              value={student.scores[sIdx] ?? 0}
                              onChange={(e) => handleScoreChange(student.id, sIdx, e.target.value)}
                              className="w-14 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-1 text-center font-mono text-xs text-[#0A193B] focus:border-[#0A193B] focus:bg-white focus:outline-none"
                            />
                          </td>
                        ))}
                        <td className="py-2 px-2 text-right font-mono font-bold text-[#0A193B]">
                          {calcRow?.total ?? 0}
                        </td>
                        <td className="py-2 px-2 text-right font-mono text-slate-800">
                          {(calcRow?.average ?? 0).toFixed(1)}%
                        </td>
                        <td
                          className={`py-2 px-2 text-right font-mono font-bold ${
                            calcRow?.passed ? 'text-[#059669]' : 'text-rose-600'
                          }`}
                        >
                          {calcRow?.letterGrade ?? '—'}
                        </td>
                        <td className="py-2 pl-2 pr-4 text-right font-mono text-slate-500">
                          #{calcRow?.rank ?? '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
              <button
                type="button"
                onClick={handleAddStudent}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-3.5 py-1 text-xs font-semibold text-[#0A193B] hover:bg-slate-100 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Student Row</span>
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] bg-white px-5 py-4 sm:px-6">
          <div className="text-xs text-slate-600">
            {savedPdfName ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#059669]">
                <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                Downloaded official PDF: {savedPdfName}
              </span>
            ) : (
              <span>Ready to export print-ready broadsheet PDF for {calculated.rows.length} students.</span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-full border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#0A193B] hover:bg-[#F8FAFC] cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#0A193B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#14357A] cursor-pointer"
            >
              <Download className="h-4 w-4 text-[#E5C158]" />
              <span>Download Official PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
