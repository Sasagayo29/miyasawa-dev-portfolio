import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Mail,
  Copy,
  Check,
  Network,
  ExternalLink,
  FileDown,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const EMAIL = 'riquelmymiyasawaborges@gmail.com';

const GithubIcon = ({ size = 20, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const LinkedinIcon = ({ size = 20, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

// Fios externos conectando os 5 nós do pentágono
const OUTER_WEB_THREADS = [
  'M 200 68 Q 252 129 326 159',
  'M 326 159 Q 284 227 278 307',
  'M 278 307 Q 200 288 122 307',
  'M 122 307 Q 116 227 74 159',
  'M 74 159 Q 148 129 200 68',
];

const INNER_WEB_PATH =
  'M 200 127 Q 229 160 269 177 Q 246 215 243 259 Q 200 248 157 259 Q 154 215 131 177 Q 171 160 200 127 Z';

export default function ContactModal({ isOpen, onClose }) {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const [hoveredId, setHoveredId] = useState(null);
  const [copied, setCopied] = useState(false);

  const contacts = useMemo(
    () => [
      {
        id: 'cv',
        label: t.contactModal.nodes.cv.label,
        sub: t.contactModal.nodes.cv.sub,
        href: t.contactModal.cvPath,
        download: t.contactModal.cvFilename,
        icon: FileDown,
        x: 200,
        y: 68,
        xPct: 50,
        yPct: 17,
        accent: 'text-terminal-yellow border-terminal-yellow/40 group-hover:border-terminal-yellow',
        glow: 'rgba(250, 204, 21, 0.25)',
      },
      {
        id: 'github',
        label: t.contactModal.nodes.github.label,
        sub: t.contactModal.nodes.github.sub,
        href: 'https://github.com/Sasagayo29',
        icon: GithubIcon,
        x: 326,
        y: 159,
        xPct: 81.5,
        yPct: 39.8,
        accent: 'text-white border-gray-500/40 group-hover:border-terminal-green',
        glow: 'rgba(46, 160, 67, 0.3)',
      },
      {
        id: 'copy',
        label: t.contactModal.nodes.copy.label,
        sub: t.contactModal.nodes.copy.sub,
        action: 'copy',
        icon: Copy,
        x: 278,
        y: 307,
        xPct: 69.5,
        yPct: 76.8,
        accent: 'text-cyan-400 border-cyan-400/40 group-hover:border-cyan-400',
        glow: 'rgba(34, 211, 238, 0.25)',
      },
      {
        id: 'email',
        label: t.contactModal.nodes.email.label,
        sub: t.contactModal.nodes.email.sub,
        href: `mailto:${EMAIL}`,
        icon: Mail,
        x: 122,
        y: 307,
        xPct: 30.5,
        yPct: 76.8,
        accent: 'text-terminal-green border-terminal-green/40 group-hover:border-terminal-green',
        glow: 'rgba(46, 160, 67, 0.3)',
      },
      {
        id: 'linkedin',
        label: t.contactModal.nodes.linkedin.label,
        sub: t.contactModal.nodes.linkedin.sub,
        href: 'https://www.linkedin.com/in/riquelmy-miyasawa-borges',
        icon: LinkedinIcon,
        x: 74,
        y: 159,
        xPct: 18.5,
        yPct: 39.8,
        accent: 'text-sky-400 border-sky-400/40 group-hover:border-sky-400',
        glow: 'rgba(56, 189, 248, 0.25)',
      },
    ],
    [t]
  );

  useEffect(() => {
    if (!isOpen) {
      setExpanded(false);
      setHoveredId(null);
      return;
    }

    const timer = setTimeout(() => setExpanded(true), 140);
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback silencioso
    }
  };

  const activeNode = contacts.find((c) => c.id === hoveredId);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 font-mono">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            className="relative w-full max-w-lg bg-surface border border-gray-700 rounded-xl shadow-2xl overflow-hidden z-10"
          >
            {/* Header estilo Terminal */}
            <div className="bg-[#0d1117] px-5 py-3.5 border-b border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-gray-300">
                <Network size={16} className="text-terminal-green" />
                <span>~/network/connections.net</span>
              </div>
              <button
                onClick={onClose}
                aria-label="Close"
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Palco da Teia */}
            <div className="p-4 sm:p-6 bg-[#090d13]/90">
              <div className="relative w-full max-w-[400px] aspect-square mx-auto select-none">
                <svg
                  viewBox="0 0 400 400"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  <motion.circle
                    cx="200"
                    cy="200"
                    r="158"
                    fill="none"
                    stroke="rgba(46, 160, 67, 0.12)"
                    strokeWidth="1"
                    strokeDasharray="4 6"
                    initial={{ scale: 0.2, opacity: 0 }}
                    animate={expanded ? { scale: 1, opacity: 1 } : { scale: 0.2, opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    style={{ transformOrigin: '200px 200px' }}
                  />

                  <motion.path
                    d={INNER_WEB_PATH}
                    fill="none"
                    stroke="rgba(46, 160, 67, 0.22)"
                    strokeWidth="1"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={
                      expanded ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }
                    }
                    transition={{ duration: 0.55, delay: 0.15 }}
                  />

                  {OUTER_WEB_THREADS.map((d, i) => (
                    <motion.path
                      key={i}
                      d={d}
                      fill="none"
                      stroke="rgba(56, 189, 248, 0.18)"
                      strokeWidth="1"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={
                        expanded ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }
                      }
                      transition={{ duration: 0.45, delay: 0.22 + i * 0.05 }}
                    />
                  ))}

                  {contacts.map((node, idx) => {
                    const isHighlighted = hoveredId === node.id;
                    return (
                      <motion.line
                        key={node.id}
                        x1="200"
                        y1="200"
                        x2={node.x}
                        y2={node.y}
                        stroke={isHighlighted ? '#39d353' : 'rgba(46, 160, 67, 0.4)'}
                        strokeWidth={isHighlighted ? '2.5' : '1.5'}
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={
                          expanded ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }
                        }
                        transition={{ duration: 0.35, delay: idx * 0.05 }}
                      />
                    );
                  })}
                </svg>

                {/* Nó Central */}
                <motion.button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  whileTap={{ scale: 0.94 }}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#0d1117] border-2 border-terminal-green flex flex-col items-center justify-center shadow-[0_0_25px_rgba(46,160,67,0.35)] hover:shadow-[0_0_35px_rgba(57,211,83,0.55)] transition-shadow"
                >
                  <span className="absolute inset-0 rounded-full border border-terminal-green/40 animate-ping opacity-30 pointer-events-none" />
                  <span className="text-terminal-green font-bold text-sm sm:text-base tracking-wider">
                    RM
                  </span>
                  <span className="text-[8px] sm:text-[9px] text-gray-400 uppercase mt-0.5">
                    {expanded ? t.contactModal.online : t.contactModal.open}
                  </span>
                </motion.button>

                {/* Nós de Contato */}
                {contacts.map((node, idx) => {
                  const Icon = node.id === 'copy' && copied ? Check : node.icon;
                  const isExternal = node.href?.startsWith('http');

                  const card = (
                    <div
                      style={{
                        boxShadow: hoveredId === node.id ? `0 0 22px ${node.glow}` : 'none',
                      }}
                      className={`group flex flex-col items-center justify-center w-20 sm:w-24 py-2.5 px-1.5 rounded-xl bg-[#0d1117]/95 border backdrop-blur-md transition-all duration-200 hover:scale-105 ${node.accent}`}
                    >
                      <Icon
                        size={20}
                        className={
                          node.id === 'copy' && copied ? 'text-terminal-green mb-1' : 'mb-1'
                        }
                      />
                      <span className="text-[10px] sm:text-[11px] font-bold text-white text-center leading-tight">
                        {node.id === 'copy' && copied ? t.contactModal.copiedLabel : node.label}
                      </span>
                      {isExternal && (
                        <ExternalLink
                          size={9}
                          className="text-gray-500 group-hover:text-terminal-green mt-0.5"
                        />
                      )}
                    </div>
                  );

                  return (
                    <motion.div
                      key={node.id}
                      initial={{ left: '50%', top: '50%', x: '-50%', y: '-50%', scale: 0, opacity: 0 }}
                      animate={
                        expanded
                          ? {
                              left: `${node.xPct}%`,
                              top: `${node.yPct}%`,
                              x: '-50%',
                              y: '-50%',
                              scale: 1,
                              opacity: 1,
                            }
                          : {
                              left: '50%',
                              top: '50%',
                              x: '-50%',
                              y: '-50%',
                              scale: 0,
                              opacity: 0,
                            }
                      }
                      transition={{
                        type: 'spring',
                        stiffness: 240,
                        damping: 20,
                        delay: expanded ? 0.08 + idx * 0.06 : 0,
                      }}
                      onMouseEnter={() => setHoveredId(node.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      className="absolute z-10"
                    >
                      {node.action === 'copy' ? (
                        <button type="button" onClick={handleCopyEmail} className="cursor-pointer">
                          {card}
                        </button>
                      ) : (
                        <a
                          href={node.href}
                          download={node.download || undefined}
                          target={isExternal ? '_blank' : undefined}
                          rel={isExternal ? 'noopener noreferrer' : undefined}
                        >
                          {card}
                        </a>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Barra de status inferior */}
            <div className="bg-[#0d1117] px-5 py-3 border-t border-gray-800 flex items-center justify-between gap-3 text-[11px] text-gray-400">
              <span className="truncate">
                <span className="text-terminal-green mr-1.5">&gt;</span>
                {copied
                  ? `${EMAIL} ${t.contactModal.copiedHint}`
                  : activeNode
                  ? `${activeNode.label}: ${activeNode.sub}`
                  : t.contactModal.defaultHint}
              </span>
              <span className="text-[10px] text-gray-600 border border-gray-800 px-1.5 py-0.5 rounded shrink-0">
                ESC
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}