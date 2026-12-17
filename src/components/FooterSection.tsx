import { useState } from 'react';
import { ArrowRight, Check, Mail } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';

const GET_STARTED_URL = 'https://teachers-helper-mu.vercel.app';

export function FooterSection() {
  const { ref, isVisible } = useScrollReveal<HTMLElement>();
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopySupport = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText('support@favlisnoble.com').catch(() => {});
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 3000);
  };

  return (
    <>
      {/* Sleek Rounded Royal Navy CTA Banner with Warm Gold Ambient Glow */}
      <section ref={ref} className="bg-[#FFFFFF] pb-20 pt-4 sm:pb-24">
        <div
          className={`mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 reveal-element ${
            isVisible ? 'is-visible' : ''
          }`}
        >
          <div className="relative overflow-hidden rounded-3xl border border-[#1E3A7A]/60 bg-gradient-to-br from-[#0A193B] via-[#0E2457] to-[#091533] px-6 py-16 text-center text-white shadow-[0_28px_70px_-20px_rgba(10,25,59,0.45)] sm:px-12 sm:py-20">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(212,175,55,0.2),_transparent_62%)]"
            />

            <div className="relative mx-auto max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F3D37A]">
                Get Started Today
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-5xl">
                Ready to reclaim your evenings?
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-slate-200 sm:text-base">
                Snap your next grade sheet and let Teachers Pride handle every total, average,
                rank, and print-ready PDF broadsheet automatically.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={GET_STARTED_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#F3D37A] px-7 py-3 text-sm font-bold text-[#0A193B] shadow-md transition-all duration-150 hover:bg-[#FFFFFF] hover:-translate-y-0.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3D37A]"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Minimalist SaaS Footer */}
      <footer className="border-t border-[#E2E8F0] bg-[#F7F9FC] py-12 text-[#0A193B]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-8 border-b border-[#E2E8F0] pb-10 md:flex-row md:items-start">
            <div className="max-w-sm">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#D4AF37]/45 bg-[#0A193B] shadow-2xs">
                  <img
                    src="/assets/aistudio/Gemini_Generated_Image_xux120xux120xux1_6409f477.jpeg"
                    alt="Teachers Pride logo"
                    className="h-full w-full object-cover object-center scale-[1.54]"
                  />
                </span>
                <span className="text-base font-bold tracking-[-0.03em] text-[#0A193B]">
                  Teachers Pride
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Intelligent automated grading platform built by{' '}
                <strong className="font-semibold text-[#0A193B]">
                  Fav Lis Noble Tech Company
                </strong>
                .
              </p>
            </div>

            <div className="flex flex-wrap gap-12">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Product
                </p>
                <ul className="mt-3 space-y-2 text-sm text-slate-600">
                  <li>
                    <a href="#how-it-works" className="hover:text-[#0A193B]">
                      How It Works
                    </a>
                  </li>
                  <li>
                    <a href="#live-demo" className="hover:text-[#0A193B]">
                      Live Demo
                    </a>
                  </li>
                  <li>
                    <a href="#features" className="hover:text-[#0A193B]">
                      Features
                    </a>
                  </li>
                  <li>
                    <a href="#faq" className="hover:text-[#0A193B]">
                      FAQ
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Support
                </p>
                <div className="mt-3 space-y-2.5 text-sm text-slate-600">
                  <a
                    href="mailto:support@favlisnoble.com"
                    className="inline-flex items-center gap-1.5 font-medium text-[#0A193B] hover:text-[#14357A]"
                  >
                    <Mail className="h-4 w-4 text-[#C9982C]" />
                    <span>support@favlisnoble.com</span>
                  </a>
                  <div>
                    <button
                      type="button"
                      onClick={handleCopySupport}
                      className="inline-flex min-h-[30px] items-center gap-1 rounded-full border border-[#DCE4F2] bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3 w-3 text-[#059669]" />
                          <span>Email copied</span>
                        </>
                      ) : (
                        <span>Copy support email</span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-3 text-xs text-slate-500 sm:flex-row sm:items-center">
            <p>© 2026 Fav Lis Noble Tech Company. All rights reserved.</p>
            <p className="font-mono">Teachers Pride · Automated Grading Engine</p>
          </div>
        </div>
      </footer>
    </>
  );
}
