import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Menu, X, Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar({ onOpenContact }) {
  const { lang, toggleLang, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('inicio');

  const navItems = [
    { id: 'inicio', label: t.nav.inicio },
    { id: 'sobre', label: t.nav.sobre },
    { id: 'skills', label: t.nav.skills },
    { id: 'stats', label: t.nav.stats },
    { id: 'projetos', label: t.nav.projetos },
    { id: 'contato', label: t.nav.contato },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);

      const sections = ['inicio', 'sobre', 'skills', 'stats', 'projetos'];
      const scrollPos = window.scrollY + 180;
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el && el.offsetTop <= scrollPos) {
          setActiveId(sections[i]);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id) => {
    setMobileOpen(false);
    if (id === 'contato' && onOpenContact) {
      onOpenContact();
      return;
    }
    setActiveId(id);
    const element = document.getElementById(id);
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  };

  const triggerCommandPalette = () => {
    setMobileOpen(false);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
  };

  return (
    <>
      {/* Backdrop sutil quando o menu mobile estiver aberto */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[3px] lg:hidden"
          />
        )}
      </AnimatePresence>

      <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 pt-3 font-mono pointer-events-none">
        <nav
          className={`pointer-events-auto max-w-7xl mx-auto rounded-2xl transition-all duration-300 ${
            scrolled || mobileOpen
              ? 'liquid-glass-dock'
              : 'bg-[#0d1117]/65 backdrop-blur-md border border-white/10'
          }`}
        >
          <div className="px-3.5 sm:px-5 h-14 sm:h-16 flex items-center justify-between gap-2">
            {/* Logo */}
            <button
              onClick={() => scrollTo('inicio')}
              className="flex gap-1.5 sm:gap-2 items-center text-gray-300 hover:text-white text-xs sm:text-sm transition-colors shrink-0"
            >
              <span className="text-terminal-green font-bold">RM</span>
              <span>~/portfolio</span>
            </button>

            {/* Menu Desktop */}
            <div className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-white/[0.03] border border-white/[0.08]">
              {navItems.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => scrollTo(item.id)}
                    className={`relative px-3.5 py-1.5 text-xs rounded-full transition-colors ${
                      isActive ? 'text-white font-semibold' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-liquid-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-full liquid-glass-btn-primary -z-10"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Ações à direita */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleLang}
                title="Switch language / Alterar idioma"
                className="liquid-glass-pill flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs rounded-full"
              >
                <Globe size={13} className="text-terminal-green shrink-0" />
                <span className={lang === 'en' ? 'text-white font-bold' : 'text-gray-400'}>EN</span>
                <span className="text-gray-600">/</span>
                <span className={lang === 'pt' ? 'text-white font-bold' : 'text-gray-400'}>PT</span>
              </button>

              <button
                onClick={triggerCommandPalette}
                aria-label={t.nav.search}
                className="liquid-glass-pill flex items-center gap-2 p-2 sm:px-3 sm:py-1.5 text-xs text-gray-300 hover:text-white rounded-full"
              >
                <Search size={14} />
                <span className="hidden sm:inline">{t.nav.search}</span>
                <span className="hidden md:inline bg-white/10 border border-white/10 px-1.5 py-0.5 rounded-full text-[10px]">
                  Ctrl K
                </span>
              </button>

              <button
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label={t.nav.openMenu}
                className="lg:hidden liquid-glass-pill p-2 text-gray-200 hover:text-white rounded-full"
              >
                {mobileOpen ? <X size={17} /> : <Menu size={17} />}
              </button>
            </div>
          </div>

          {/* Drawer Mobile sem transparência vazando e sem blur aninhado */}
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22 }}
                className="lg:hidden overflow-hidden border-t border-white/10 bg-[#090d14]/95 rounded-b-2xl"
              >
                <div className="p-3 grid grid-cols-2 gap-2">
                  {navItems.map((item) => {
                    const isActive = activeId === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => scrollTo(item.id)}
                        className={`text-left px-3.5 py-2.5 text-xs rounded-xl border transition-all flex items-center gap-1.5 ${
                          isActive
                            ? 'bg-terminal-green/20 border-terminal-green/55 text-white font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                            : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/10 text-gray-300 hover:text-white'
                        }`}
                      >
                        <span className="text-terminal-green">&gt;</span>
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </header>
    </>
  );
}