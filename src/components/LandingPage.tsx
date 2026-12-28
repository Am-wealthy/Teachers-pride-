import { useEffect, useState } from 'react';
import { MonitorSmartphone, PlusSquare, Share, X } from 'lucide-react';
import { Navbar } from './Navbar';
import { HeroSection } from './HeroSection';
import { WalkthroughSection } from './WalkthroughSection';
import { BeforeAfterSection } from './BeforeAfterSection';
import { PillarsSection } from './PillarsSection';
import { FaqSection } from './FaqSection';
import { FooterSection } from './FooterSection';
import { FloatingWhatsAppButton } from './FloatingWhatsAppButton';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface LandingPageProps {
  onLaunchApp: () => void;
}

export function LandingPage({ onLaunchApp }: LandingPageProps) {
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

  // Silent, non-blocking background pre-warm ping while the user reads the landing page
  useEffect(() => {
    fetch('https://teachers-helper-mu.vercel.app/health', {
      method: 'GET',
      mode: 'no-cors',
      cache: 'no-store',
    }).catch(() => {});

    fetch('/api/health', {
      method: 'GET',
      cache: 'no-store',
    }).catch(() => {});
  }, []);

  const handleDownloadApp = async () => {
    if (isInstalled) {
      onLaunchApp();
      return;
    }
    setIsDownloading(true);
    const result = await promptInstall();
    setIsDownloading(false);
    if (result === 'accepted') {
      setDownloadAccepted(true);
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-white text-[#0A193B] antialiased selection:bg-[#D4AF37]/30 selection:text-[#0A193B]">
      <Navbar onLaunchApp={onLaunchApp} />

      <main>
        <HeroSection
          onLaunchApp={onLaunchApp}
          onDownloadApp={handleDownloadApp}
          isAppInstalled={isInstalled || downloadAccepted}
          isDownloading={isDownloading}
        />
        <WalkthroughSection onTryStudio={onLaunchApp} />
        <BeforeAfterSection onOpenStudio={() => onLaunchApp()} />
        <PillarsSection />
        <FaqSection />
      </main>

      <FooterSection onLaunchApp={onLaunchApp} />
      <FloatingWhatsAppButton />

      {/* iOS Safari Add to Home Screen Modal */}
      {showIOSGuide && (
        <div
          className="fixed inset-0 z-[10050] flex items-end justify-center bg-[#0A193B]/60 p-4 backdrop-blur-sm sm:items-center"
          onClick={() => setShowIOSGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Install Teachers Pride on iPhone or iPad"
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#DCE4F2] bg-white p-6 text-[#0A193B] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/aistudio/Gemini_Generated_Image_f07f90297e115874_0758ee8a.jpeg"
                  alt="Teachers Pride"
                  className="h-10 w-10 rounded-xl border border-[#DCE4F2] object-cover"
                />
                <div>
                  <h2 className="text-sm font-bold text-[#0A193B]">Install Teachers Pride</h2>
                  <p className="text-xs text-slate-500">iPhone &amp; iPad Safari</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] text-slate-600 hover:bg-[#F7F9FC]"
                aria-label="Close install instructions"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ol className="space-y-3 text-sm text-slate-700">
              <li className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0A193B] text-xs font-bold text-[#F3D37A]">
                  1
                </span>
                <span className="flex flex-wrap items-center gap-1.5">
                  Tap <Share className="inline h-4 w-4 text-[#14357A]" />{' '}
                  <strong className="text-[#0A193B]">Share</strong> in Safari
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0A193B] text-xs font-bold text-[#F3D37A]">
                  2
                </span>
                <span className="flex flex-wrap items-center gap-1.5">
                  Tap <PlusSquare className="inline h-4 w-4 text-[#14357A]" />{' '}
                  <strong className="text-[#0A193B]">Add to Home Screen</strong>
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0A193B] text-xs font-bold text-[#F3D37A]">
                  3
                </span>
                <span>
                  Tap <strong className="text-[#0A193B]">Add</strong> to finish installing
                </span>
              </li>
            </ol>

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowIOSGuide(false);
                  onLaunchApp();
                }}
                className="min-h-[44px] w-full cursor-pointer rounded-full bg-[#0A193B] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#14357A]"
              >
                Open App Now
              </button>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="min-h-[40px] w-full cursor-pointer rounded-full border border-[#DCE4F2] px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-[#F7F9FC]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Browser Install Guide Modal (fallback when beforeinstallprompt is not yet fired) */}
      {showManualInstallGuide && (
        <div
          className="fixed inset-0 z-[10050] flex items-end justify-center bg-[#0A193B]/60 p-4 backdrop-blur-sm sm:items-center"
          onClick={() => setShowManualInstallGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Install Teachers Pride App"
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#DCE4F2] bg-white p-6 text-[#0A193B] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0A193B] text-[#F3D37A]">
                  <MonitorSmartphone className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#0A193B]">Install Teachers Pride</h2>
                  <p className="text-xs text-slate-500">Add to your device</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowManualInstallGuide(false)}
                className="flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-full border border-[#E2E8F0] text-slate-600 hover:bg-[#F7F9FC]"
                aria-label="Close install instructions"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">
              Open your browser menu (<strong className="text-[#0A193B]">⋮</strong>) or click the
              install icon in your address bar and select{' '}
              <strong className="text-[#0A193B]">Install app / Add to Home screen</strong>.
            </p>

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowManualInstallGuide(false);
                  onLaunchApp();
                }}
                className="min-h-[44px] w-full cursor-pointer rounded-full bg-[#0A193B] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#14357A]"
              >
                Open App Now
              </button>
              <button
                type="button"
                onClick={() => setShowManualInstallGuide(false)}
                className="min-h-[40px] w-full cursor-pointer rounded-full border border-[#DCE4F2] px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-[#F7F9FC]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
