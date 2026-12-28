import React, { useEffect, useRef, useState } from 'react';
import { Download, Share, PlusSquare, X, WifiOff, Wifi } from 'lucide-react';
import { usePWAInstall, useOnlineStatus } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'gate';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, showIOSGuide, setShowIOSGuide, promptInstall } =
    usePWAInstall();

  if (isInstalled || (!isInstallable && !isIOS)) {
    return null;
  }

  return (
    <>
      {variant === 'gate' ? (
        <button
          type="button"
          onClick={promptInstall}
          className="w-full min-h-[44px] py-2.5 px-4 rounded-xl border border-slate-700/80 bg-[#111827]/80 hover:bg-slate-800/80 hover:border-blue-500/50 text-slate-200 text-xs sm:text-sm font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
          aria-label="Install Teachers Pride App"
        >
          <Download className="w-4 h-4 text-blue-400 shrink-0" />
          <span>Install App on Device</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={promptInstall}
          className="flex items-center gap-1.5 min-h-[34px] sm:min-h-[36px] px-2 sm:px-2.5 py-1.5 rounded-xl border border-blue-500/40 bg-blue-500/10 hover:bg-blue-500/20 hover:border-blue-400/60 text-blue-200 text-xs font-medium transition-all cursor-pointer whitespace-nowrap shrink-0"
          title="Install Teachers Pride as an App"
          aria-label="Install Teachers Pride App"
        >
          <Download className="w-3.5 h-3.5 text-blue-400 shrink-0" />
          <span className="hidden sm:inline">Install App</span>
        </button>
      )}

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-[10050] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          onClick={() => setShowIOSGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Install Teachers Pride on iPhone or iPad"
        >
          <div
            className="bg-[#111827] border border-white/[0.12] rounded-2xl p-5 max-w-sm w-full shadow-2xl text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/pwa-192x192.png?v=2"
                  alt="Teachers Pride"
                  className="w-9 h-9 rounded-xl border border-white/10 object-cover"
                />
                <div>
                  <h3 className="font-semibold text-sm text-white">Install Teachers Pride</h3>
                  <p className="text-[11px] text-slate-400">Add to your Home Screen</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                aria-label="Close install instructions"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="text-xs sm:text-sm text-slate-300 space-y-3 mt-4">
              <li className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center justify-center text-xs font-bold shrink-0">
                  1
                </span>
                <span className="flex items-center gap-1.5 flex-wrap">
                  Tap the <Share className="w-4 h-4 inline text-blue-400 shrink-0" />{' '}
                  <strong className="text-white">Share</strong> button in Safari
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center justify-center text-xs font-bold shrink-0">
                  2
                </span>
                <span className="flex items-center gap-1.5 flex-wrap">
                  Scroll and tap <PlusSquare className="w-4 h-4 inline text-blue-400 shrink-0" />{' '}
                  <strong className="text-white">Add to Home Screen</strong>
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center justify-center text-xs font-bold shrink-0">
                  3
                </span>
                <span>
                  Tap <strong className="text-white">Add</strong> to launch full-screen anytime
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-blue-500 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const [showReconnected, setShowReconnected] = useState(false);
  const wasOfflineRef = useRef(false);

  useEffect(() => {
    if (!isOnline) {
      wasOfflineRef.current = true;
      setShowReconnected(false);
    } else if (wasOfflineRef.current) {
      wasOfflineRef.current = false;
      setShowReconnected(true);
      const timer = setTimeout(() => setShowReconnected(false), 2600);
      return () => clearTimeout(timer);
    }
  }, [isOnline]);

  if (isOnline && !showReconnected) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-[10040] px-4 py-2 rounded-xl border shadow-xl text-xs font-medium flex items-center gap-2 backdrop-blur-md transition-all ${
        !isOnline
          ? 'bg-amber-950/95 border-amber-500/40 text-amber-200'
          : 'bg-emerald-950/95 border-emerald-500/40 text-emerald-200'
      }`}
    >
      {!isOnline ? (
        <>
          <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>Offline mode — saved local data stays available</span>
        </>
      ) : (
        <>
          <Wifi className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>Back online</span>
        </>
      )}
    </div>
  );
};
