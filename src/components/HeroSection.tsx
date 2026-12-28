import { ArrowRight, CheckCircle2, Download, Sparkles } from 'lucide-react';
import { SpreadCardSlideshow } from './SpreadCardSlideshow';

interface HeroSectionProps {
  onLaunchApp: () => void;
  onDownloadApp: () => void;
  isAppInstalled?: boolean;
  isDownloading?: boolean;
}

export function HeroSection({
  onLaunchApp,
  onDownloadApp,
  isAppInstalled = false,
  isDownloading = false,
}: HeroSectionProps) {
  return (
    <section className="relative overflow-x-clip border-b border-[#E2E8F0] bg-[#FFFFFF] pb-16 pt-12 sm:pb-24 sm:pt-20">
      {/* Subtle architectural grid & Royal Navy / Warm Gold ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#eef2f8_1px,transparent_1px),linear-gradient(to_bottom,#eef2f8_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,#000_55%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-0 h-96 w-96 rounded-full bg-[radial-gradient(circle,_rgba(212,175,55,0.14),_transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 -left-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,_rgba(20,53,122,0.09),_transparent_70%)]"
      />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left: Copy & High-Contrast CTAs */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#F7F9FC] px-3.5 py-1.5 text-xs font-semibold text-[#0A193B] shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-[#C9982C]" />
            <span>AI-Powered Grading Engine</span>
          </div>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] text-[#0A193B] sm:text-5xl lg:text-[3.35rem]">
            Hours of manual grading, finished in the time it takes to snap a photo.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Teachers Pride transforms handwritten or printed grade sheets into accurately
            calculated First Term, Second Term, Third Term, and Annual PDF reports—so you can
            reclaim your evenings.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={onLaunchApp}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#0A193B] px-7 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_-10px_rgba(10,25,59,0.45)] transition-all duration-150 hover:bg-[#14357A] hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9982C]"
            >
              <span>Get Started Free</span>
              <ArrowRight className="h-4 w-4 text-[#E5C158]" />
            </button>

            <button
              type="button"
              onClick={onDownloadApp}
              disabled={isDownloading}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#DCE4F2] bg-white px-6 py-3 text-sm font-semibold text-[#0A193B] transition-colors hover:border-[#C9982C]/60 hover:bg-[#F7F9FC] disabled:opacity-70 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9982C]"
            >
              {isAppInstalled ? (
                <CheckCircle2 className="h-4 w-4 text-[#059669]" />
              ) : (
                <Download className="h-4 w-4 text-[#14357A]" />
              )}
              <span>
                {isAppInstalled
                  ? 'App Installed'
                  : isDownloading
                    ? 'Starting Install...'
                    : 'Download the App'}
              </span>
            </button>
          </div>

          {/* Precision Metrics Strip */}
          <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#E2E8F0] pt-6">
            <div>
              <p className="font-mono text-lg font-bold tracking-tight text-[#0A193B] sm:text-xl tabular-nums">
                0 Errors
              </p>
              <p className="mt-0.5 text-xs text-slate-500">Verified arithmetic</p>
            </div>
            <div>
              <p className="font-mono text-lg font-bold tracking-tight text-[#14357A] sm:text-xl tabular-nums">
                &lt; 15s
              </p>
              <p className="mt-0.5 text-xs text-slate-500">Snap to broadsheet</p>
            </div>
            <div>
              <p className="font-mono text-lg font-bold tracking-tight text-[#B5851C] sm:text-xl tabular-nums">
                All Terms
              </p>
              <p className="mt-0.5 text-xs text-slate-500">1st, 2nd, 3rd &amp; Annual</p>
            </div>
          </div>
        </div>

        {/* Right: Frameless Spread-Out Card Slideshow */}
        <div className="lg:col-span-6">
          <SpreadCardSlideshow />
        </div>
      </div>
    </section>
  );
}
