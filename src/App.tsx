import { useEffect, useState } from 'react';
import { BeforeAfterSection } from './components/BeforeAfterSection';
import { FaqSection } from './components/FaqSection';
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton';
import { FooterSection } from './components/FooterSection';
import { GradeStudioModal } from './components/GradeStudioModal';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PillarsSection } from './components/PillarsSection';
import { WalkthroughSection } from './components/WalkthroughSection';

export default function App() {
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioSheetId, setStudioSheetId] = useState<string | undefined>(undefined);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      setStudioOpen(true);
    }

    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.href = canonicalUrl;
    const ogUrlEl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (ogUrlEl) ogUrlEl.content = canonicalUrl;
  }, []);

  const openStudio = (sheetId?: string) => {
    setStudioSheetId(sheetId);
    setStudioOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#0A193B]">
      <Navbar />
      <main>
        <HeroSection />
        <WalkthroughSection onTryStudio={() => openStudio()} />
        <BeforeAfterSection onOpenStudio={(id) => openStudio(id)} />
        <PillarsSection />
        <FaqSection />
      </main>
      <FooterSection />
      <FloatingWhatsAppButton />
      <GradeStudioModal
        open={studioOpen}
        initialSheetId={studioSheetId}
        onClose={() => setStudioOpen(false)}
      />
    </div>
  );
}
