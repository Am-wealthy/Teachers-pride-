import React, { useState } from 'react';
import { Download, ArrowRight, CheckCircle2, Share, PlusSquare, X, MonitorSmartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallLandingGateProps {
  onContinue: () => void;
  logoUrl?: string;
}

export const PWAInstallLandingGate: React.FC<PWAInstallLandingGateProps> = ({
  onContinue,
  logoUrl,
}) => {
  const {
    isInstalled,
    showIOSGuide,
    setShowIOSGuide,
    showManualInstallGuide,
    setShowManualInstallGuide,
    promptInstall,
  } = usePWAInstall();

  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadAccepted, setDownloadAccepted] = useState(false);
  const [imgError, setImgError] = useState(false);

  const resolvedLogo =
    !imgError && logoUrl && logoUrl.trim()
      ? logoUrl.trim()
      : '/assets/aistudio/Gemini_Generated_Image_f07f90297e115874_0758ee8a.jpeg';

  const handleInstallClick = async () => {
    setIsDownloading(true);
    const result = await promptInstall();
    setIsDownloading(false);
    if (result === 'accepted') {
      setDownloadAccepted(true);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-8 bg-canvas text-ink-primary overflow-y-auto antialiased">
      {/* Subtle Architectural Grid Backdrop */}
      <div className="fixed inset-0 pointer-events-none opacity-60 bg-arch-grid [mask-image:radial-gradient(ellipse_75%_70%_at_50%_50%,black_30%,transparent_100%)]" />

      {/* Centered Single-Elevation Box with Logo, Install App, and Continue to Work Onsite */}
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-[#111827] border border-white/[0.1] shadow-2xl p-6 sm:p-8 flex flex-col items-center text-center gap-6">
        {/* Website Logo */}
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-[#0B234A] border border-white/[0.14] shadow-lg shadow-blue-950/50 flex items-center justify-center shrink-0">
          <img
            src={resolvedLogo}
            alt="Teachers Pride logo"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            onError={() => {
              if (!imgError) setImgError(true);
            }}
          />
        </div>

        {/* App Title */}
        <div className="space-y-1.5">
          <h1 className="font-display font-bold text-2xl sm:text-[26px] tracking-tight text-white leading-tight">
            Teachers Pride
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed max-w-xs mx-auto">
            {downloadAccepted || isInstalled
              ? 'App download started. You can launch it from your home screen or continue below.'
              : 'Install the app on your device or continue directly on the website.'}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="w-full flex flex-col gap-3">
          <button
            type="button"
            onClick={handleInstallClick}
            disabled={isDownloading}
            className="w-full min-h-[48px] py-3 px-5 rounded-xl bg-[#2563EB] hover:bg-blue-500 active:scale-[0.99] disabled:opacity-75 text-white font-semibold text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-lg shadow-blue-950/40 whitespace-nowrap"
          >
            {downloadAccepted || isInstalled ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
                <span>{isInstalled ? 'App Installed' : 'Downloading App...'}</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 text-white shrink-0" />
                <span>{isDownloading ? 'Starting Download...' : 'Install App'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onContinue}
            className="w-full min-h-[48px] py-3 px-5 rounded-xl border border-slate-700 bg-transparent hover:bg-slate-800/70 hover:border-slate-500 active:scale-[0.99] text-slate-100 font-semibold text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer whitespace-nowrap"
          >
            <span>Continue to Work Onsite</span>
            <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" />
          </button>
        </div>
      </div>

      {/* iOS Safari Add to Home Screen Modal */}
      {showIOSGuide && (
        <div
          className="fixed inset-0 z-[10050] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          onClick={() => setShowIOSGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Install Teachers Pride on iPhone or iPad"
        >
          <div
            className="bg-[#111827] border border-white/[0.12] rounded-2xl p-6 max-w-sm w-full shadow-2xl text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png?v=2"
                  alt="Teachers Pride"
                  className="w-10 h-10 rounded-xl border border-white/10 object-cover"
                />
                <div>
                  <h2 className="font-semibold text-sm text-white">Install Teachers Pride</h2>
                  <p className="text-xs text-slate-400">iPhone & iPad Safari</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                aria-label="Close install instructions"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="text-sm text-slate-300 space-y-3">
              <li className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center justify-center text-xs font-bold shrink-0">
                  1
                </span>
                <span className="flex items-center gap-1.5 flex-wrap">
                  Tap <Share className="w-4 h-4 inline text-blue-400 shrink-0" />{' '}
                  <strong className="text-white">Share</strong> in Safari
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center justify-center text-xs font-bold shrink-0">
                  2
                </span>
                <span className="flex items-center gap-1.5 flex-wrap">
                  Tap <PlusSquare className="w-4 h-4 inline text-blue-400 shrink-0" />{' '}
                  <strong className="text-white">Add to Home Screen</strong>
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center justify-center text-xs font-bold shrink-0">
                  3
                </span>
                <span>
                  Tap <strong className="text-white">Add</strong> to finish installing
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

      {/* Fallback Browser Menu Install Guide (when browser hasn't surfaced beforeinstallprompt yet) */}
      {showManualInstallGuide && (
        <div
          className="fixed inset-0 z-[10050] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          onClick={() => setShowManualInstallGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Install Teachers Pride App"
        >
          <div
            className="bg-[#111827] border border-white/[0.12] rounded-2xl p-6 max-w-sm w-full shadow-2xl text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center shrink-0">
                  <MonitorSmartphone className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h2 className="font-semibold text-sm text-white">Install Teachers Pride</h2>
                  <p className="text-xs text-slate-400">Browser Install Option</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowManualInstallGuide(false)}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                aria-label="Close install instructions"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              Open your browser menu (<strong className="text-white">⋮</strong>) or click the install
              icon in the address bar and select{' '}
              <strong className="text-white">Install app / Add to Home screen</strong>.
            </p>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowManualInstallGuide(false);
                  onContinue();
                }}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-blue-500 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Continue to Work Onsite
              </button>
              <button
                type="button"
                onClick={() => setShowManualInstallGuide(false)}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 text-sm font-medium transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
