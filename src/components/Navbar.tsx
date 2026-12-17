import { useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';

interface NavbarProps {
  onLaunchApp: () => void;
}

const NAV_LINKS = [
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Live Demo', href: '#live-demo' },
  { label: 'Features', href: '#features' },
  { label: 'FAQ', href: '#faq' },
];

export function Navbar({ onLaunchApp }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Wordmark using Uploaded Logo */}
        <a
          href="#"
          className="flex items-center gap-2.5 min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9982C]"
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#D4AF37]/45 bg-[#0A193B] shadow-xs">
            <img
              src="/assets/aistudio/Gemini_Generated_Image_xux120xux120xux1_6409f477.jpeg"
              alt="Teachers Pride logo"
              className="h-full w-full object-cover object-center scale-[1.54]"
            />
          </span>
          <span className="truncate text-base font-extrabold tracking-[-0.03em] text-[#0A193B] sm:text-lg">
            Teachers Pride
          </span>
          <span className="hidden lg:inline-flex items-center rounded-full border border-[#DCE4F2] bg-[#F7F9FC] px-2.5 py-0.5 text-[11px] font-medium text-slate-600 whitespace-nowrap">
            by Fav Lis Noble Tech Company
          </span>
        </a>

        {/* Clean Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-xs font-semibold text-slate-600 transition-colors hover:text-[#0A193B] whitespace-nowrap"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Royal Navy Pill CTA + Mobile Drawer Trigger */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onLaunchApp}
            className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#0A193B] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-all duration-150 hover:bg-[#14357A] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9982C]"
          >
            <span>Launch App</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#E5C158]" />
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#DCE4F2] bg-white text-[#0A193B] cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E2E8F0] bg-white px-4 py-4 md:hidden">
          <div className="mb-3 inline-flex items-center rounded-full border border-[#DCE4F2] bg-[#F7F9FC] px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
            by Fav Lis Noble Tech Company
          </div>
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-[#0A193B] hover:bg-[#F7F9FC]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onLaunchApp();
              }}
              className="mt-2 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#0A193B] px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
            >
              <span>Launch App</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#E5C158]" />
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
