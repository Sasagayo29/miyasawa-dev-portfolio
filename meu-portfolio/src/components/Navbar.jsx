import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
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
    <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 pt-3 font-mono pointer-events-none">
      <nav
        className={`pointer-events-auto max-w-7xl mx-auto rounded-2xl transition-all duration-300 ${
          scrolled || mobileOpen
            ? 'liquid-glass-dock'
            : 'bg-[#0d1117]/35 backdrop-blur-md border border-white/10'
        }`}
      >
        <div className="px-4 sm:px-5 h-14 sm:h-16 flex items-center justify-between gap-3">
          {/* Logo */}
          <button
            onClick={() => scrollTo('inicio')}
            className="flex gap-2 items-center text-gray-300 hover:text-white text-sm transition-colors shrink-0"
          >
            <span className="text-terminal-green font-bold">RM</span>
            <span>~/portfolio</span>
          </button>

          {/* Menu Desktop em cápsula Liquid Glass */}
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
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLang}
              title="Switch language / Alterar idioma"
              className="liquid-glass-pill flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-full"
            >
              <Globe size={13} className="text-terminal-green" />
              <span className={lang === 'en' ? 'text-white font-bold' : 'text-gray-400'}>EN</span>
              <span className="text-gray-600">/</span>
              <span className={lang === 'pt' ? 'text-white font-bold' : 'text-gray-400'}>PT</span>
            </button>

            <button
              onClick={triggerCommandPalette}
              className="liquid-glass-pill flex items-center gap-2 px-3 py-1.5 text-xs text-gray-300 hover:text-white rounded-full"
            >
              <Search size={14} />
              <span className="hidden sm:inline">{t.nav.search}</span>
              <span className="bg-white/10 border border-white/10 px-1.5 py-0.5 rounded-full text-[10px]">
                Ctrl K
              </span>
            </button>

            <button
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={t.nav.openMenu}
              className="lg:hidden liquid-glass-pill p-2 text-gray-300 hover:text-white rounded-full"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Drawer Mobile Liquid Glass */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-white/10 px-3 py-3 grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => scrollTo(item.id)}
                  className={`text-left px-3.5 py-2.5 text-xs rounded-xl transition-all ${
                    isActive
                      ? 'liquid-glass-btn-primary text-white font-semibold'
                      : 'liquid-glass-pill text-gray-300 hover:text-white'
                  }`}
                >
                  <span className="text-terminal-green mr-1.5">&gt;</span>
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </nav>
    </header>
  );
}