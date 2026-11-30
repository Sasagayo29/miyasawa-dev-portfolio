import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';

const BOOT_SEQUENCES = {
  en: [
    'BIOS Date 09/18/26 10:35:43 Ver 1.00',
    '[OK] Mounting virtual volumes...',
    '[OK] Initializing Software Engineering modules...',
    '[OK] Loading Offline-First & PWA protocols...',
    '[WARN] Caffeine level below optimal. Bypass engaged.',
    '[OK] Establishing secure connection to AddValue/Kinross cluster...',
    '[OK] Decrypting industrial portfolio...',
    'Access granted. Initializing interface...',
  ],
  pt: [
    'BIOS Date 09/18/26 10:35:43 Ver 1.00',
    '[OK] Montando volumes virtuais...',
    '[OK] Inicializando módulos de Engenharia de Software...',
    '[OK] Carregando protocolos Offline-First e PWA...',
    '[WARN] Nível de cafeína abaixo do ideal. Bypass ativado.',
    '[OK] Estabelecendo conexão segura com cluster AddValue/Kinross...',
    '[OK] Descriptografando portfólio industrial...',
    'Acesso concedido. Inicializando interface...',
  ],
};

export default function BootScreen({ onComplete }) {
  const { lang } = useLanguage();
  const lines = BOOT_SEQUENCES[lang] || BOOT_SEQUENCES.en;
  const [visibleLines, setVisibleLines] = useState(0);

  useEffect(() => {
    let finishTimer;
    const interval = setInterval(() => {
      setVisibleLines((prev) => {
        if (prev >= lines.length) {
          clearInterval(interval);
          return prev;
        }
        const next = prev + 1;
        if (next === lines.length) {
          clearInterval(interval);
          finishTimer = setTimeout(() => {
            onComplete?.();
          }, 600);
        }
        return next;
      });
    }, 260);

    return () => {
      clearInterval(interval);
      if (finishTimer) clearTimeout(finishTimer);
    };
  }, [lines.length, onComplete]);

  return (
    <div className="min-h-screen w-full bg-background text-terminal-green font-mono flex items-center justify-center px-6">
      <div className="w-full max-w-2xl text-xs sm:text-sm leading-relaxed space-y-1.5">
        {lines.slice(0, visibleLines).map((line, idx) => (
          <div key={idx}>{line}</div>
        ))}
        <div className="inline-block w-2.5 h-4 bg-terminal-green animate-pulse mt-1" />
      </div>
    </div>
  );
}