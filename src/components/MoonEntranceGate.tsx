import React, { useState, useEffect, useRef, useCallback } from "react";
import { ArrowRight, UserPlus, GraduationCap } from "lucide-react";
import { SchoolAccount } from "../types";

interface MoonEntranceGateProps {
  onEnter: () => void;
  activeSchool?: SchoolAccount | null;
  onOpenAuthModal?: () => void;
  schoolName?: string;
  schoolMotto?: string;
  schoolLogo?: string;
  isTeacherSession?: boolean;
}

export const MoonEntranceGate: React.FC<MoonEntranceGateProps> = ({
  onEnter,
  activeSchool,
  onOpenAuthModal,
  schoolName,
  schoolMotto,
  schoolLogo,
  isTeacherSession = false,
}) => {
  const isRegistered = Boolean(activeSchool || isTeacherSession);
  const [isHolding, setIsHolding] = useState<boolean>(false);

  const [holdProgress, setHoldProgress] = useState<number>(0); // 0 to 100
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const animFrameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  // Target hold duration: 1.2 seconds for a magical, responsive feel
  const HOLD_DURATION_MS = 1200;

  // Animation loop for holding
  const startHold = useCallback(() => {
    if (isCompleted) return;
    setIsHolding(true);
    startTimeRef.current = performance.now() - (holdProgress / 100) * HOLD_DURATION_MS;

    if (typeof navigator !== "undefined" && navigator.vibrate) {
      try {
        navigator.vibrate(20);
      } catch {
        // Ignore haptic error
      }
    }

    const step = (time: number) => {
      if (!startTimeRef.current) return;
      const elapsed = time - startTimeRef.current;
      const progress = Math.min(100, (elapsed / HOLD_DURATION_MS) * 100);
      setHoldProgress(progress);

      if (progress >= 100) {
        if (!isRegistered) {
          setIsHolding(false);
          setHoldProgress(0);
          if (onOpenAuthModal) onOpenAuthModal();
          return;
        }

        setIsCompleted(true);
        setIsHolding(false);
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          try {
            navigator.vibrate([40, 50, 60]);
          } catch {
            // Ignore
          }
        }
        // Brief luminous pause for bloom effect before opening into the website
        setTimeout(() => {
          onEnter();
        }, 450);
        return;
      }

      animFrameRef.current = requestAnimationFrame(step);
    };

    animFrameRef.current = requestAnimationFrame(step);
  }, [holdProgress, isCompleted, onEnter, isRegistered, onOpenAuthModal]);

  const endHold = useCallback(() => {
    if (isCompleted) return;
    setIsHolding(false);
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    // Graceful release rewind
    const rewindStart = performance.now();
    const currentProg = holdProgress;

    const rewindStep = (time: number) => {
      const elapsed = time - rewindStart;
      const decayedProg = Math.max(0, currentProg - (elapsed / 300) * 100);
      setHoldProgress(decayedProg);
      if (decayedProg > 0) {
        animFrameRef.current = requestAnimationFrame(rewindStep);
      }
    };

    animFrameRef.current = requestAnimationFrame(rewindStep);
  }, [holdProgress, isCompleted]);

  useEffect(() => {
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  // Block text selection, copying, and long-press context menus across the entire intro screen
  useEffect(() => {
    const blockCopyAndSelect = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      return false;
    };

    document.addEventListener("contextmenu", blockCopyAndSelect, { capture: true });
    document.addEventListener("copy", blockCopyAndSelect, { capture: true });
    document.addEventListener("cut", blockCopyAndSelect, { capture: true });
    document.addEventListener("selectstart", blockCopyAndSelect, { capture: true });
    document.addEventListener("dragstart", blockCopyAndSelect, { capture: true });

    return () => {
      document.removeEventListener("contextmenu", blockCopyAndSelect, { capture: true });
      document.removeEventListener("copy", blockCopyAndSelect, { capture: true });
      document.removeEventListener("cut", blockCopyAndSelect, { capture: true });
      document.removeEventListener("selectstart", blockCopyAndSelect, { capture: true });
      document.removeEventListener("dragstart", blockCopyAndSelect, { capture: true });
    };
  }, []);

  // Keyboard accessibility: hold Space or Enter
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.code === "Space" || e.code === "Enter") && !isHolding && !isCompleted) {
        e.preventDefault();
        startHold();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if ((e.code === "Space" || e.code === "Enter") && isHolding) {
        e.preventDefault();
        endHold();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [isHolding, isCompleted, startHold, endHold]);

  // Touch event handlers that prevent long-press context menu / callout loupe on mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.cancelable) {
      e.preventDefault();
    }
    startHold();
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (e.cancelable) {
      e.preventDefault();
    }
    endHold();
  };

  const handleTouchCancel = (e: React.TouchEvent) => {
    if (e.cancelable) {
      e.preventDefault();
    }
    endHold();
  };

  // Dynamic glow intensity based on hold progress
  const glowMultiplier = holdProgress / 100;

  const cleanSchoolName = (name?: string | null) => {
    if (!name) return null;
    const trimmed = name.trim();
    if (!trimmed || trimmed.toLowerCase() === "school portal") return null;
    return trimmed;
  };

  const displayedSchoolName =
    cleanSchoolName(activeSchool?.schoolName) ||
    cleanSchoolName(schoolName) ||
    "TEACHERS PRIDE";

  const displayedSchoolMotto =
    activeSchool?.schoolMotto?.trim() ||
    schoolMotto?.trim() ||
    "";

  return (
    <div
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }}
      onCopy={(e) => {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }}
      onCut={(e) => {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }}
      onSelect={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onDragStart={(e) => {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between p-4 sm:p-8 overflow-y-auto overflow-x-hidden select-none touch-pan-y intro-unselectable intro-solid-bg transition-all duration-700 ${
        isCompleted
          ? "bg-canvas opacity-0 scale-105 pointer-events-none"
          : "bg-canvas opacity-100 scale-100"
      }`}
    >
      {/* Subtle Architectural Grid Backdrop */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-60 bg-arch-grid [mask-image:radial-gradient(ellipse_75%_70%_at_50%_45%,black_30%,transparent_100%)]" />

      {/* Subtle Animated Ambient Mesh Glow */}
      <div
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] sm:w-[580px] h-[360px] sm:h-[580px] rounded-full pointer-events-none obsidian-mesh-glow z-0 blur-3xl"
        style={{
          background: `radial-gradient(circle at 42% 40%, rgba(37, 99, 235, ${0.14 + glowMultiplier * 0.2}) 0%, rgba(5, 150, 105, ${0.08 + glowMultiplier * 0.12}) 48%, transparent 72%)`,
        }}
      />

      {/* Top Spacer for vertical balance */}
      <div className="h-2 sm:h-4 shrink-0" />

      {/* Center Executive Cluster */}
      <div className="relative z-10 w-full max-w-md mx-auto flex flex-col items-center text-center my-auto py-4 select-none intro-unselectable">
        {/* Subtle Non-Clickable Portal Badge */}
        <div className="mb-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#111827] border border-white/[0.08] text-xs font-medium text-slate-300">
          <span className="text-[11px] uppercase tracking-[0.14em] text-blue-300 font-semibold">
            Academic Suite
          </span>
        </div>

        {/* School / Brand Heading */}
        <div className="mb-6 flex flex-col items-center text-center px-3 max-w-md select-none">
          <h1 className="font-display font-bold text-xl sm:text-2xl md:text-[26px] tracking-tight text-[#F8FAFC] leading-tight">
            {displayedSchoolName}
          </h1>
          {displayedSchoolMotto && (
            <p className="text-xs sm:text-sm text-slate-400 mt-1.5 tracking-wide line-clamp-2 max-w-sm">
              &ldquo;{displayedSchoolMotto}&rdquo;
            </p>
          )}
        </div>

        {/* Centered Blue Circle + Circular School Logo Stacked On Top */}
        <div className="relative flex items-center justify-center select-none my-1">
          {/* Soft Ambient Halo */}
          <div
            className={`absolute rounded-full pointer-events-none transition-all duration-500 ${
              isHolding
                ? "w-[218px] h-[218px] sm:w-[244px] sm:h-[244px] bg-blue-500/25 blur-2xl scale-105"
                : "w-[196px] h-[196px] sm:w-[222px] sm:h-[222px] bg-blue-500/15 blur-xl"
            }`}
          />

          <button
            type="button"
            onMouseDown={startHold}
            onMouseUp={endHold}
            onMouseLeave={endHold}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchCancel}
            onContextMenu={(e) => {
              e.preventDefault();
              e.stopPropagation();
              return false;
            }}
            onCopy={(e) => {
              e.preventDefault();
              e.stopPropagation();
              return false;
            }}
            onSelect={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            className={`group relative isolate flex items-center justify-center rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 transition-all duration-300 w-[178px] h-[178px] sm:w-[202px] sm:h-[202px] bg-gradient-to-b from-[#3B82F6] via-[#2563EB] to-[#1D4ED8] border-2 border-blue-300/50 select-none touch-none intro-unselectable ${
              isHolding
                ? "scale-[1.03] shadow-[0_0_48px_rgba(37,99,235,0.65),inset_0_1px_0_rgba(255,255,255,0.3)]"
                : "scale-100 hover:scale-[1.015] shadow-[0_18px_40px_-10px_rgba(37,99,235,0.55),inset_0_1px_0_rgba(255,255,255,0.22)]"
            }`}
            aria-label="Press and hold the circle button to enter website"
          >
            {/* Outer Progress Ring Behind Logo */}
            <svg
              viewBox="0 0 200 200"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="absolute inset-0 w-full h-full pointer-events-none select-none z-0"
            >
              <defs>
                <linearGradient id="medallionTrackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.32)" />
                  <stop offset="100%" stopColor="rgba(191,219,254,0.45)" />
                </linearGradient>
                <linearGradient id="medallionProgressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="50%" stopColor="#93C5FD" />
                  <stop offset="100%" stopColor="#34D399" />
                </linearGradient>
              </defs>

              <circle
                cx="100"
                cy="100"
                r="94"
                stroke="url(#medallionTrackGrad)"
                strokeWidth="2.5"
                fill="none"
              />

              {holdProgress > 0 && (
                <circle
                  cx="100"
                  cy="100"
                  r="94"
                  stroke="url(#medallionProgressGrad)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray="590.62"
                  strokeDashoffset={590.62 - (holdProgress / 100) * 590.62}
                  transform="rotate(-90 100 100)"
                  className="drop-shadow-[0_0_8px_rgba(255,255,255,0.7)]"
                />
              )}
            </svg>
          </button>

          {/* Circular School Logo — Rendered Directly On Top of the Blue Circle in the Same Center */}
          <div className="pointer-events-none select-none absolute z-30 flex items-center justify-center w-[138px] h-[138px] sm:w-[158px] sm:h-[158px] rounded-full overflow-hidden bg-[#0B234A] ring-4 ring-white/30 shadow-[0_12px_28px_rgba(0,0,0,0.4)] aspect-square">
            <img
              src={
                (activeSchool?.schoolLogo && activeSchool.schoolLogo.trim()) ||
                (schoolLogo && schoolLogo.trim()) ||
                "/assets/aistudio/Gemini_Generated_Image_f07f90297e115874_0758ee8a.jpeg"
              }
              alt={displayedSchoolName || "Website Logo"}
              className={`w-full h-full object-cover rounded-full select-none pointer-events-none transition-transform duration-300 ${
                isHolding ? "scale-[1.05]" : "scale-100"
              }`}
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/assets/aistudio/Gemini_Generated_Image_f07f90297e115874_0758ee8a.jpeg";
              }}
            />
          </div>
        </div>

        {/* Hold Hint & Minimal Linear Progress Status */}
        <div className="mt-5 flex flex-col items-center text-center space-y-2 select-none pointer-events-none">
          <p
            className={`font-sans-ui text-xs sm:text-sm font-medium tracking-wide transition-colors duration-300 select-none ${
              isHolding ? "text-blue-300" : "text-slate-300"
            }`}
          >
            {isRegistered
              ? "Press & hold medallion to unlock portal"
              : "Sign in or register your school to continue"}
          </p>

          <div className="flex items-center gap-2 text-[11px] font-mono-code text-slate-400">
            <span className={isHolding ? "text-blue-400 font-semibold" : "text-slate-400"}>
              {isHolding
                ? isRegistered
                  ? `UNLOCKING ${Math.round(holdProgress)}%`
                  : "OPENING PORTAL..."
                : isRegistered
                ? "HOLD TOUCH / MOUSE / SPACE"
                : "REGISTRATION REQUIRED"}
            </span>
          </div>
        </div>

        {/* Single Primary Royal Blue CTA */}
        <div className="mt-6 flex flex-col items-center gap-3 w-full max-w-[300px] pointer-events-auto">
          {isRegistered && (
            <button
              type="button"
              onClick={onEnter}
              className="w-full min-h-[48px] py-3 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#1E40AF] border border-blue-400/50 shadow-[0_8px_24px_-6px_rgba(37,99,235,0.65)] font-semibold text-sm text-white flex items-center justify-center gap-2.5 cursor-pointer transition-all"
            >
              <GraduationCap className="w-4 h-4 text-white shrink-0" />
              <span>Enter to Scan Sheet</span>
              <ArrowRight className="w-4 h-4 text-white shrink-0" />
            </button>
          )}

          {!activeSchool && !isTeacherSession && onOpenAuthModal && (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="w-full min-h-[48px] py-3 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#1E40AF] border border-blue-400/50 shadow-[0_8px_24px_-6px_rgba(37,99,235,0.65)] font-semibold text-sm text-white flex items-center justify-center gap-2.5 cursor-pointer transition-all"
            >
              <UserPlus className="w-4 h-4 text-white shrink-0" />
              <span>Register / Sign In</span>
            </button>
          )}
        </div>
      </div>

      {/* Sleek, Understated Footer Attribution */}
      <footer className="relative z-10 pt-4 pb-1 flex items-center justify-center select-none">
        <div className="px-3.5 py-1.5 rounded-full border border-white/[0.07] bg-[#111827]/60 backdrop-blur-md flex items-center justify-center text-center">
          <span className="text-[11px] font-sans-ui tracking-wide text-slate-400">
            Powered by{" "}
            <strong className="text-slate-200 font-semibold tracking-normal">
              Fav Li$ Noble tech company
            </strong>
          </span>
        </div>
      </footer>
    </div>
  );
};
