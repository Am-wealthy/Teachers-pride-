import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Plus,
  Minus,
  ArrowRight,
  GripVertical,
  Check,
  AlertCircle,
} from "lucide-react";
import {
  SUBJECTS_BY_LEVEL,
  CLASS_LEVEL_LABELS,
  CLASS_OPTIONS_BY_LEVEL,
  ClassLevelKey,
  inferLevelFromClassName,
} from "../data/subjectsByLevel";

export interface UploadSheetConfig {
  studentCount: number;
  className: string;
  level: ClassLevelKey;
  selectedSubjects: string[];
}

interface PreUploadSheetConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialConfig: UploadSheetConfig | null;
  defaultClassName?: string;
  onConfirm: (config: UploadSheetConfig) => void;
}

const LEVELS_ORDER: ClassLevelKey[] = ["nursery", "primary", "jss", "sss"];

export const PreUploadSheetConfigModal: React.FC<PreUploadSheetConfigModalProps> = ({
  isOpen,
  onClose,
  initialConfig,
  defaultClassName,
  onConfirm,
}) => {
  const [activeLevel, setActiveLevel] = useState<ClassLevelKey>(() =>
    initialConfig?.level || inferLevelFromClassName(defaultClassName)
  );
  const [selectedClass, setSelectedClass] = useState<string>(() => {
    if (initialConfig?.className) return initialConfig.className;
    const inferred = inferLevelFromClassName(defaultClassName);
    const opts = CLASS_OPTIONS_BY_LEVEL[inferred];
    const matched = opts.find((c) =>
      (defaultClassName || "").toUpperCase().startsWith(c.toUpperCase())
    );
    return matched || opts[0];
  });
  const [studentCountInput, setStudentCountInput] = useState<string>(() =>
    initialConfig?.studentCount ? String(initialConfig.studentCount) : ""
  );

  // Per-level custom added subjects so each level retains any custom subjects added
  const [customSubjectsByLevel, setCustomSubjectsByLevel] = useState<
    Record<ClassLevelKey, string[]>
  >({
    nursery: [],
    primary: [],
    jss: [],
    sss: [],
  });

  // Per-level ordered selected subjects
  const [selectedByLevel, setSelectedByLevel] = useState<Record<ClassLevelKey, string[]>>(() => {
    const base: Record<ClassLevelKey, string[]> = {
      nursery: [],
      primary: [],
      jss: [],
      sss: [],
    };
    if (initialConfig && initialConfig.selectedSubjects.length > 0) {
      base[initialConfig.level] = [...initialConfig.selectedSubjects];
    }
    return base;
  });

  const [newSubjectInput, setNewSubjectInput] = useState<string>("");
  const [formError, setFormError] = useState<string | null>(null);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [isAtSubjectsSection, setIsAtSubjectsSection] = useState(false);
  const previewScrollRef = useRef<HTMLDivElement | null>(null);
  const studentInputRef = useRef<HTMLInputElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const subjectsSectionRef = useRef<HTMLElement | null>(null);

  // Sync initial values whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    setFormError(null);
    setNewSubjectInput("");
    setDraggedIdx(null);
    setDragOverIdx(null);
    setIsAtSubjectsSection(false);

    if (initialConfig) {
      setActiveLevel(initialConfig.level);
      setSelectedClass(initialConfig.className);
      setStudentCountInput(String(initialConfig.studentCount));
      setSelectedByLevel((prev) => ({
        ...prev,
        [initialConfig.level]: [...initialConfig.selectedSubjects],
      }));
      const baseList = SUBJECTS_BY_LEVEL[initialConfig.level];
      const extras = initialConfig.selectedSubjects.filter((s) => !baseList.includes(s));
      if (extras.length > 0) {
        setCustomSubjectsByLevel((prev) => ({
          ...prev,
          [initialConfig.level]: Array.from(new Set([...prev[initialConfig.level], ...extras])),
        }));
      }
    } else if (defaultClassName) {
      const inferred = inferLevelFromClassName(defaultClassName);
      const opts = CLASS_OPTIONS_BY_LEVEL[inferred];
      const matched = opts.find((c) =>
        defaultClassName.toUpperCase().startsWith(c.toUpperCase())
      );
      setActiveLevel(inferred);
      setSelectedClass(matched || opts[0]);
    }
  }, [isOpen, initialConfig, defaultClassName]);

  // Prevent background scrolling while modal is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  // Track scroll position so header instruction upgrades when reaching Subjects section
  useEffect(() => {
    if (!isOpen) return;
    const container = scrollContainerRef.current;
    if (!container) return;

    const updateScrollState = () => {
      const section = subjectsSectionRef.current;
      if (!section) return;
      const containerRect = container.getBoundingClientRect();
      const sectionRect = section.getBoundingClientRect();
      const reachedSubjectsTop = sectionRect.top <= containerRect.top + 64;
      const reachedBottom =
        container.scrollTop > 32 &&
        container.scrollTop + container.clientHeight >= container.scrollHeight - 24;
      setIsAtSubjectsSection(container.scrollTop > 12 && (reachedSubjectsTop || reachedBottom));
    };

    updateScrollState();
    container.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState, { passive: true });
    return () => {
      container.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const availableSubjects = [
    ...SUBJECTS_BY_LEVEL[activeLevel],
    ...customSubjectsByLevel[activeLevel],
  ];
  const currentSelected = selectedByLevel[activeLevel] || [];

  const parsedStudentCount = parseInt(studentCountInput, 10);
  const hasValidStudentCount =
    Number.isFinite(parsedStudentCount) && parsedStudentCount >= 1 && parsedStudentCount <= 500;
  const hasSubjectsSelected = currentSelected.length > 0;

  const handleStepStudentCount = (delta: number) => {
    setFormError(null);
    const current = Number.isFinite(parsedStudentCount) && parsedStudentCount > 0 ? parsedStudentCount : 0;
    const next = Math.min(500, Math.max(1, current + delta));
    setStudentCountInput(String(next));
  };

  const handleSelectLevel = (lvl: ClassLevelKey, specificClass?: string) => {
    setActiveLevel(lvl);
    setSelectedClass(specificClass || CLASS_OPTIONS_BY_LEVEL[lvl][0]);
    setNewSubjectInput("");
    setFormError(null);
    setDraggedIdx(null);
    setDragOverIdx(null);
  };

  const toggleSubject = (subject: string) => {
    setFormError(null);
    setSelectedByLevel((prev) => {
      const list = prev[activeLevel] || [];
      const exists = list.includes(subject);
      const updated = exists ? list.filter((s) => s !== subject) : [...list, subject];
      return {
        ...prev,
        [activeLevel]: updated,
      };
    });

    // Keep newest selected chip scrolled into view smoothly in the horizontal order strip
    if (!currentSelected.includes(subject)) {
      requestAnimationFrame(() => {
        if (previewScrollRef.current) {
          previewScrollRef.current.scrollTo({
            left: previewScrollRef.current.scrollWidth,
            behavior: "smooth",
          });
        }
      });
    }
  };

  const removeSelectedSubject = (subject: string) => {
    setFormError(null);
    setSelectedByLevel((prev) => ({
      ...prev,
      [activeLevel]: (prev[activeLevel] || []).filter((s) => s !== subject),
    }));
  };

  const reorderSelectedSubject = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return;
    setSelectedByLevel((prev) => {
      const list = [...(prev[activeLevel] || [])];
      if (fromIdx >= list.length || toIdx >= list.length) return prev;
      const [moved] = list.splice(fromIdx, 1);
      list.splice(toIdx, 0, moved);
      return {
        ...prev,
        [activeLevel]: list,
      };
    });
  };

  const handleSelectAll = () => {
    setFormError(null);
    setSelectedByLevel((prev) => ({
      ...prev,
      [activeLevel]: [...availableSubjects],
    }));
  };

  const handleClearAll = () => {
    setSelectedByLevel((prev) => ({
      ...prev,
      [activeLevel]: [],
    }));
  };

  const handleAddSubject = () => {
    const trimmed = newSubjectInput.trim();
    if (!trimmed) return;
    setFormError(null);

    const existingMatch = availableSubjects.find(
      (s) => s.toLowerCase() === trimmed.toLowerCase()
    );
    const canonicalName = existingMatch || trimmed;

    if (!existingMatch) {
      setCustomSubjectsByLevel((prev) => ({
        ...prev,
        [activeLevel]: [...prev[activeLevel], canonicalName],
      }));
    }

    setSelectedByLevel((prev) => {
      const list = prev[activeLevel] || [];
      if (list.includes(canonicalName)) return prev;
      return {
        ...prev,
        [activeLevel]: [...list, canonicalName],
      };
    });

    setNewSubjectInput("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasValidStudentCount) {
      setFormError("Please enter the total number of students on your grade sheet (1 - 500).");
      studentInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      studentInputRef.current?.focus();
      return;
    }
    if (!selectedClass) {
      setFormError("Please select the class for this grade sheet.");
      return;
    }
    if (currentSelected.length === 0) {
      setFormError(`Please select at least 1 subject for ${selectedClass}.`);
      return;
    }

    onConfirm({
      studentCount: parsedStudentCount,
      className: selectedClass,
      level: activeLevel,
      selectedSubjects: currentSelected,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="score-sheet-setup-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full sm:max-w-2xl rounded-t-3xl sm:rounded-2xl bg-[#0B0F19] border-t sm:border border-white/[0.08] shadow-[0_24px_64px_-12px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.06)] text-[#F8FAFC] h-[94dvh] sm:h-auto sm:max-h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Mobile grab affordance */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0">
          <div className="w-9 h-1 rounded-full bg-white/15" aria-hidden="true" />
        </div>

        {/* 1. Compact Header */}
        <div
          className={`flex items-start justify-between gap-3 px-4 pt-3 pb-3.5 sm:px-6 sm:pt-5 sm:pb-4 border-b shrink-0 transition-colors duration-300 ${
            isAtSubjectsSection
              ? "bg-[#11141E] border-amber-400/40"
              : "border-white/[0.08]"
          }`}
        >
          <div className="min-w-0 flex-1 space-y-1.5">
            <h2
              id="score-sheet-setup-title"
              className="text-lg sm:text-xl font-bold tracking-tight text-[#F8FAFC] font-display"
            >
              Score Sheet Setup
            </h2>
            {isAtSubjectsSection ? (
              <div
                role="status"
                aria-live="polite"
                className="important-instruction-glow flex items-start gap-2 rounded-xl border border-amber-400/70 bg-amber-500/15 px-3 py-2 text-xs sm:text-[13px] font-semibold leading-snug text-amber-100"
              >
                <AlertCircle
                  className="w-4 h-4 text-amber-300 shrink-0 mt-0.5 drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]"
                  aria-hidden="true"
                />
                <span className="drop-shadow-[0_0_10px_rgba(251,191,36,0.45)]">
                  Pick each subject according to how it appears on your grade sheet or score sheet.
                </span>
              </div>
            ) : (
              <p className="text-xs sm:text-[13px] text-slate-400 leading-relaxed transition-opacity duration-200">
                Confirm student count, class tier, and tap subjects in the left-to-right order on your sheet.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] -mr-1.5 -mt-1 flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-[#131A2A] border border-transparent hover:border-white/[0.08] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            aria-label="Close setup modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5 space-y-4"
        >
          {/* 2. Student Count Card with - / + Tactile Stepper */}
          <section className="rounded-2xl bg-[#131A2A] border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] p-4 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="preupload-student-count"
                className="text-sm font-semibold text-[#F8FAFC] font-display"
              >
                Total Students on Sheet
              </label>
              <span className="text-xs text-slate-400 tabular-nums">1 – 500 rows</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleStepStudentCount(-1)}
                disabled={hasValidStudentCount && parsedStudentCount <= 1}
                aria-label="Decrease student count"
                className="min-w-[44px] h-11 flex items-center justify-center rounded-xl bg-[#0B0F19] border border-white/[0.08] text-slate-200 hover:text-white hover:border-white/20 active:scale-95 disabled:opacity-35 transition-all shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <Minus className="w-4 h-4" />
              </button>

              <input
                ref={studentInputRef}
                id="preupload-student-count"
                type="number"
                inputMode="numeric"
                min={1}
                max={500}
                value={studentCountInput}
                onChange={(e) => {
                  setStudentCountInput(e.target.value);
                  setFormError(null);
                }}
                placeholder="e.g. 32"
                className="min-w-0 flex-1 h-11 px-3.5 rounded-xl bg-[#0B0F19] border border-white/[0.08] focus:border-blue-500 focus:ring-2 focus:ring-blue-500/25 text-center text-base font-semibold tabular-nums text-white placeholder-slate-500 focus:outline-none transition-all"
                autoFocus
              />

              <button
                type="button"
                onClick={() => handleStepStudentCount(1)}
                disabled={hasValidStudentCount && parsedStudentCount >= 500}
                aria-label="Increase student count"
                className="min-w-[44px] h-11 flex items-center justify-center rounded-xl bg-[#0B0F19] border border-white/[0.08] text-slate-200 hover:text-white hover:border-white/20 active:scale-95 disabled:opacity-35 transition-all shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </section>

          {/* 3. Two-Tier Class Selection Card */}
          <section className="rounded-2xl bg-[#131A2A] border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] p-4 space-y-3.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-[#F8FAFC] font-display">
                Class Level &amp; Arm
              </span>
              <span className="text-xs text-blue-300 font-medium">{selectedClass}</span>
            </div>

            {/* Tier 1: Main Level Segmented Control */}
            <div
              className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#0B0F19] border border-white/[0.08]"
              role="tablist"
              aria-label="School level"
            >
              {LEVELS_ORDER.map((lvl) => {
                const isActive = activeLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectLevel(lvl)}
                    className={`min-h-[42px] px-1.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      isActive
                        ? "bg-[#2563EB] text-white shadow-sm shadow-blue-950/50"
                        : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]"
                    }`}
                  >
                    {CLASS_LEVEL_LABELS[lvl]}
                  </button>
                );
              })}
            </div>

            {/* Tier 2: Sub-class Selector */}
            <div className="grid grid-cols-3 gap-2">
              {CLASS_OPTIONS_BY_LEVEL[activeLevel].map((cls) => {
                const isSelected = selectedClass === cls;
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => handleSelectLevel(activeLevel, cls)}
                    aria-pressed={isSelected}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-[13px] font-semibold border transition-all whitespace-nowrap flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      isSelected
                        ? "bg-blue-500/15 border-blue-500 text-blue-200 shadow-[inset_0_1px_0_rgba(147,197,253,0.18)]"
                        : "bg-[#0B0F19] border-white/[0.08] text-slate-300 hover:border-white/20 hover:text-white"
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 text-blue-400 shrink-0" />}
                    <span>{cls}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. Ordered Subject Selection Card */}
          <section
            ref={subjectsSectionRef}
            className="rounded-2xl bg-[#131A2A] border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] p-4 space-y-3.5"
          >
            {/* Section Title & Quick Actions */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h3 className="text-sm font-semibold text-[#F8FAFC] font-display">
                  {CLASS_LEVEL_LABELS[activeLevel]} Subjects ({currentSelected.length} selected)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Pick each subject according to how it appears on your grade sheet or score sheet.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-medium shrink-0">
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="min-h-[36px] px-2.5 py-1 rounded-lg text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 transition-colors whitespace-nowrap"
                >
                  Select All
                </button>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={handleClearAll}
                  disabled={currentSelected.length === 0}
                  className="min-h-[36px] px-2.5 py-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/[0.05] disabled:opacity-40 transition-colors whitespace-nowrap"
                >
                  Clear
                </button>
              </div>
            </div>

            {/* Live Horizontal Column-Order Preview Strip (drag-to-reorder or tap-to-remove) */}
            <div className="rounded-xl bg-[#0B0F19] border border-white/[0.08] p-2.5">
              {currentSelected.length === 0 ? (
                <p className="text-xs text-slate-500 py-1 px-1">
                  Column order preview: tap subjects below to build sequence (1 → 2 → 3...)
                </p>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
                    <span>Column order ({currentSelected.length})</span>
                    <span>Drag to reorder · Tap × to remove</span>
                  </div>
                  <div
                    ref={previewScrollRef}
                    className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
                  >
                    {currentSelected.map((subj, idx) => {
                      const isDragTarget = dragOverIdx === idx && draggedIdx !== idx;
                      return (
                        <React.Fragment key={`order-${subj}`}>
                          <div
                            draggable
                            onDragStart={() => setDraggedIdx(idx)}
                            onDragOver={(e) => {
                              e.preventDefault();
                              setDragOverIdx(idx);
                            }}
                            onDragLeave={() => setDragOverIdx(null)}
                            onDrop={(e) => {
                              e.preventDefault();
                              if (draggedIdx !== null) {
                                reorderSelectedSubject(draggedIdx, idx);
                              }
                              setDraggedIdx(null);
                              setDragOverIdx(null);
                            }}
                            onDragEnd={() => {
                              setDraggedIdx(null);
                              setDragOverIdx(null);
                            }}
                            className={`inline-flex items-center gap-1.5 pl-2 pr-1.5 py-1.5 rounded-lg border text-xs font-medium shrink-0 cursor-grab active:cursor-grabbing select-none transition-all ${
                              isDragTarget
                                ? "bg-blue-500/25 border-blue-400 text-white scale-[1.02]"
                                : "bg-[#131A2A] border-white/[0.12] text-slate-100 hover:border-blue-500/50"
                            }`}
                          >
                            <GripVertical className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                            <span className="text-[11px] font-bold text-blue-400 tabular-nums">
                              {idx + 1}.
                            </span>
                            <span className="whitespace-nowrap">{subj}</span>
                            <button
                              type="button"
                              onClick={() => removeSelectedSubject(subj)}
                              aria-label={`Remove ${subj} from order`}
                              className="w-6 h-6 ml-0.5 rounded-md flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                          {idx < currentSelected.length - 1 && (
                            <span className="text-slate-600 text-xs shrink-0" aria-hidden="true">
                              →
                            </span>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Responsive Two-Column Subject Grid — Full Labels, Zero Truncation */}
            <div className="grid grid-cols-2 gap-2">
              {availableSubjects.map((subject) => {
                const orderIndex = currentSelected.indexOf(subject);
                const checked = orderIndex !== -1;
                return (
                  <button
                    key={subject}
                    type="button"
                    onClick={() => toggleSubject(subject)}
                    aria-pressed={checked}
                    className={`min-h-[46px] px-3 py-2.5 rounded-xl border text-left text-xs sm:text-[13px] font-medium leading-snug flex items-center justify-between gap-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      checked
                        ? "bg-blue-500/15 border-blue-500/75 text-white shadow-[inset_0_1px_0_rgba(147,197,253,0.16)]"
                        : "bg-[#0B0F19] border-white/[0.08] text-slate-300 hover:border-white/20 hover:text-white"
                    }`}
                  >
                    <span className="break-words min-w-0 flex-1">{subject}</span>
                    <span
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 text-[11px] font-bold tabular-nums transition-all ${
                        checked
                          ? "bg-[#2563EB] border-[#3B82F6] text-white shadow-sm shadow-blue-950/60"
                          : "border-slate-700 bg-[#131A2A] text-transparent"
                      }`}
                      aria-hidden="true"
                    >
                      {checked ? orderIndex + 1 : ""}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Inline Custom Subject Adder (Zero Button Cutoff) */}
            <div className="pt-1 space-y-1.5">
              <label
                htmlFor="add-custom-subject-input"
                className="block text-xs font-medium text-slate-400"
              >
                Missing a subject for {selectedClass}? Add it below:
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="add-custom-subject-input"
                  type="text"
                  value={newSubjectInput}
                  onChange={(e) => setNewSubjectInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddSubject();
                    }
                  }}
                  placeholder={`Type ${CLASS_LEVEL_LABELS[activeLevel]} subject...`}
                  className="min-w-0 flex-1 h-11 px-3.5 rounded-xl bg-[#0B0F19] border border-white/[0.08] focus:border-blue-500 focus:ring-2 focus:ring-blue-500/25 text-sm text-white placeholder-slate-500 focus:outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={handleAddSubject}
                  disabled={!newSubjectInput.trim()}
                  className="min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl border border-white/[0.12] bg-[#0B0F19] hover:bg-white/[0.06] hover:border-blue-500/60 disabled:opacity-40 text-xs sm:text-sm font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-all shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <Plus className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>Add Subject</span>
                </button>
              </div>
            </div>
          </section>

          {formError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs sm:text-sm text-rose-200 font-medium"
            >
              {formError}
            </div>
          )}
        </div>

        {/* 5. Sticky Frosted-Glass Footer with Live Progress Summary */}
        <div className="sticky bottom-0 shrink-0 px-4 py-3.5 sm:px-6 sm:py-4 bg-[#0B0F19]/85 backdrop-blur-xl border-t border-white/[0.08] space-y-2.5">
          {/* Live unboxed progress summary */}
          <div className="flex items-center justify-between gap-2 text-xs text-slate-300 tabular-nums flex-wrap">
            <span>
              <strong className="font-semibold text-white">{selectedClass}</strong>
              <span className="text-slate-500 mx-1.5" aria-hidden="true">
                •
              </span>
              {hasValidStudentCount ? (
                <span>{parsedStudentCount} {parsedStudentCount === 1 ? "Student" : "Students"}</span>
              ) : (
                <span className="text-slate-400">Enter student count</span>
              )}
              <span className="text-slate-500 mx-1.5" aria-hidden="true">
                •
              </span>
              {currentSelected.length > 0 ? (
                <span className="text-blue-300 font-medium">
                  {currentSelected.length} {currentSelected.length === 1 ? "Subject" : "Subjects"} selected
                </span>
              ) : (
                <span className="text-slate-400">Select subjects</span>
              )}
            </span>
          </div>

          <button
            type="submit"
            className={`w-full min-h-[50px] px-5 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all whitespace-nowrap cursor-pointer active:translate-y-[1px] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
              hasSubjectsSelected
                ? "bg-gradient-to-b from-[#3B82F6] to-[#2563EB] hover:from-[#60A5FA] hover:to-[#3B82F6] text-white border border-blue-300/40 shadow-[0_8px_24px_-4px_rgba(37,99,235,0.65),inset_0_1px_0_rgba(255,255,255,0.28)]"
                : "bg-[#172542] hover:bg-[#1E3158] text-blue-100 border border-blue-400/35 shadow-[0_4px_14px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.14)]"
            }`}
          >
            <span>Continue to Upload Sheet</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </form>
    </div>
  );
};
