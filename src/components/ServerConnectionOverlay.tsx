import React, { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import {
  dismissServerOverlay,
  getServerConnectionState,
  ServerConnectionState,
  subscribeServerConnection,
  wakeUpBackendServer,
} from "../utils/apiConfig";

const BRAND_LOGO_URL = "/assets/aistudio/Gemini_Generated_Image_f07f90297e115874_0758ee8a.jpeg";

export const ServerConnectionOverlay: React.FC = () => {
  const [state, setState] = useState<ServerConnectionState>(() => getServerConnectionState());
  const [isVisible, setIsVisible] = useState<boolean>(() => getServerConnectionState().isConnecting);
  const [isExiting, setIsExiting] = useState<boolean>(false);

  useEffect(() => {
    const unsubscribe = subscribeServerConnection((next) => {
      setState(next);
      if (next.isConnecting) {
        setIsExiting(false);
        setIsVisible(true);
      } else {
        setIsExiting(true);
      }
    });

    // Wake the backend server immediately as the app initializes
    wakeUpBackendServer();

    return () => {
      unsubscribe();
    };
  }, []);

  // Unmount cleanly after the fade-out transition completes
  useEffect(() => {
    if (!isExiting) return;
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [isExiting]);

  if (!isVisible) return null;

  const statusMessage = state.isWakingUp
    ? "Waking up server, almost ready..."
    : "Connecting to server...";

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={statusMessage}
      className={`fixed inset-0 z-[10060] flex items-center justify-center p-4 bg-[#0B0F19] text-[#F8FAFC] transition-opacity duration-300 ${
        isExiting ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Subtle Architectural Grid Backdrop */}
      <div
        className="fixed inset-0 pointer-events-none opacity-55 bg-arch-grid [mask-image:radial-gradient(ellipse_75%_70%_at_50%_50%,black_30%,transparent_100%)]"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-sm rounded-2xl bg-[#131A2A] border border-white/[0.08] shadow-[0_24px_64px_-12px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.06)] p-7 sm:p-8 flex flex-col items-center text-center gap-5">
        {/* Branded Logo with Crisp Spinner Ring */}
        <div className="relative flex items-center justify-center w-24 h-24">
          <div
            className="absolute inset-0 rounded-full border-2 border-white/[0.08] border-t-[#3B82F6] border-r-[#60A5FA]/70 animate-spin"
            aria-hidden="true"
          />
          <div className="w-[74px] h-[74px] rounded-full overflow-hidden bg-[#0B234A] ring-2 ring-white/20 shadow-lg shadow-blue-950/60 flex items-center justify-center">
            <img
              src={BRAND_LOGO_URL}
              alt="Teachers Pride"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Status Message */}
        <div className="space-y-1.5">
          <h2 className="font-display text-lg font-bold tracking-tight text-white">
            Teachers Pride
          </h2>
          <p className="text-sm font-medium text-blue-200 transition-all duration-300">
            {statusMessage}
          </p>
          {state.isWakingUp && !state.error && (
            <p className="text-xs text-slate-400">
              Please hold on a moment while we establish a secure connection.
            </p>
          )}
        </div>

        {/* Recovery Actions Only Shown If Connection Times Out */}
        {state.error && (
          <div className="w-full space-y-2.5 pt-1">
            <p className="text-xs text-amber-200 bg-amber-500/10 border border-amber-400/30 rounded-xl px-3 py-2 leading-relaxed">
              {state.error}
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => wakeUpBackendServer({ forceRetry: true })}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <RefreshCw className="w-4 h-4 shrink-0" />
                <span>Retry Connection</span>
              </button>
              <button
                type="button"
                onClick={dismissServerOverlay}
                className="w-full min-h-[42px] px-4 py-2 rounded-xl border border-white/[0.1] bg-transparent hover:bg-white/[0.05] text-slate-300 text-xs font-medium transition-colors"
              >
                Continue Offline
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
