import { useEffect, useState } from 'react';
import { Menu, Volume2, VolumeX, X } from 'lucide-react';

interface NavbarProps {
  isMuted: boolean;
  onToggleMute: () => void;
}

const NAV_LINKS = [
  { href: '#countdown', label: 'Countdown' },
  { href: '#sky', label: 'Sky' },
  { href: '#letter', label: 'Letter' },
  { href: '#promise', label: 'Promise' },
];

export function Navbar({ isMuted, onToggleMute }: NavbarProps) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(scrollTop > 32);
      setScrollProgress(docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
        scrolled || mobileOpen
          ? 'bg-[#05070e]/85 backdrop-blur-md border-b border-[#e6c88a]/15'
          : 'bg-transparent'
      }`}
    >
      {/* Subtle scroll progress bar */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-transparent overflow-hidden"
      >
        <div
          className="h-full bg-gradient-to-r from-[#e5a4b2] via-[#e6c88a] to-[#f6efe2] transition-[width] duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#countdown"
          className="font-serif text-lg sm:text-xl font-medium tracking-wide text-[#f6efe2] hover:text-[#e6c88a] transition-colors whitespace-nowrap shrink-0"
        >
          Shunaaa Pakhiiii
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-[13px] text-[#c9bfb0]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 hover:text-[#f6efe2] transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 after:bg-[#e6c88a] hover:after:w-full after:transition-all after:duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Music toggle + mobile menu trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute background music' : 'Mute background music'}
            className="min-h-[40px] px-3.5 rounded-full border border-[#e6c88a]/25 bg-[#0c1224]/70 hover:border-[#e6c88a]/55 text-[#f6efe2] text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88a]"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-[#c9bfb0]" />
                <span>Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#e6c88a]" />
                <span>Sound</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full border border-[#e6c88a]/20 text-[#f6efe2] hover:border-[#e6c88a]/50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88a]"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="md:hidden border-t border-[#e6c88a]/12 bg-[#060914]/95 backdrop-blur-lg px-5 py-3 flex flex-col"
        >
          {[
            { href: '#countdown', label: 'Countdown' },
            { href: '#sky', label: 'Heart in the Sky' },
            { href: '#message', label: 'Ek Chhoti Si Baat' },
            { href: '#apology', label: 'Dil Se Sorry' },
            { href: '#letter', label: 'My Letter' },
            { href: '#promise', label: 'My Promise' },
            { href: '#finale', label: 'New Year Finale' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="min-h-[44px] flex items-center text-sm text-[#e8dfd2] hover:text-[#e6c88a] border-b border-white/5 last:border-b-0 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
