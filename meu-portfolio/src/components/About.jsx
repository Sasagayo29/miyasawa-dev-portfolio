import React, { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { fetchGithubRepos } from '../services/github';
import { useLanguage } from '../context/LanguageContext';

export default function About() {
  const { lang, t } = useLanguage();
  const [output, setOutput] = useState([]);
  const timelineRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 65%'],
  });

  const lineScaleY = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 24,
    restDelta: 0.001,
  });

  useEffect(() => {
    setOutput([]);
  }, [lang]);

  const handleCommand = async (cmd) => {
    if (cmd === 'focus') {
      setOutput((prev) => [
        ...prev,
        {
          command: '> cat tech_radar.md',
          result: t.about.focusResult,
        },
      ]);
    } else if (cmd === 'status') {
      setOutput((prev) => [
        ...prev,
        {
          command: '> systemctl status core-services',
          result: t.about.statusResult,
        },
      ]);
    } else if (cmd === 'repos') {
      try {
        const repos = await fetchGithubRepos();
        const topRepos = repos.slice(0, 5).map((r) => ({
          name: r.title,
          lang: r.category === 'Outros' ? t.projects.otherCategory : r.category,
          stars: r.stars,
          desc: r.description || t.about.reposFallbackDesc,
        }));
        setOutput((prev) => [
          ...prev,
          {
            command: '> cat repos.json --live',
            result: JSON.stringify(topRepos, null, 2),
          },
        ]);
      } catch {
        setOutput((prev) => [
          ...prev,
          {
            command: '> cat repos.json --live',
            result: t.about.reposError,
          },
        ]);
      }
    } else if (cmd === 'clear') {
      setOutput([]);
    }
  };

  return (
    <section
      id="sobre"
      className="py-20 bg-transparent text-gray-300 font-mono border-t border-gray-800 relative z-10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          className="text-2xl md:text-3xl text-white font-bold mb-8 flex items-center gap-3"
        >
          <span className="text-terminal-green">{'>'}</span>
          <span>git log --graph --oneline</span>
        </motion.h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Coluna 1: Git Timeline com linha Scroll-Linked */}
          <div ref={timelineRef} className="relative ml-3 space-y-8 py-4">
            <span className="absolute left-0 top-4 bottom-4 w-[2px] bg-gray-800" />
            <motion.span
              style={{ scaleY: lineScaleY, transformOrigin: 'top' }}
              className="absolute left-0 top-4 bottom-4 w-[2px] bg-gradient-to-b from-terminal-green via-emerald-400 to-cyan-400 shadow-[0_0_12px_rgba(46,160,67,0.75)]"
            />

            {t.about.timeline.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                className="relative pl-7 group"
              >
                <span className="absolute -left-[7px] top-1.5 w-4 h-4 rounded-full bg-[#0d1117] border-2 border-terminal-green group-hover:bg-terminal-green group-hover:shadow-[0_0_12px_rgba(46,160,67,0.9)] transition-all duration-300" />

                <h4 className="text-white font-bold text-sm md:text-base group-hover:text-terminal-green transition-colors">
                  commit: {item.role}
                </h4>
                <p className="text-terminal-yellow text-xs mt-1 mb-2 font-sans">
                  {item.company} | <span className="text-gray-500">{item.date}</span>
                </p>
                <p className="text-gray-400 text-xs md:text-sm font-sans leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Coluna 2: Terminal Interativo */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="bg-surface border border-gray-700 rounded-lg overflow-hidden shadow-2xl h-fit lg:sticky lg:top-28"
          >
            {/* Header responsivo: 2 linhas no mobile (sem corte nem scrollbar), 1 linha no desktop */}
            <div className="bg-[#0d1117] px-4 py-3 border-b border-gray-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                  <div className="w-3 h-3 rounded-full bg-green-500/80" />
                </div>
                <span className="sm:hidden text-[10px] text-gray-500">bash — shell</span>
              </div>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                <button
                  onClick={() => handleCommand('focus')}
                  className="liquid-glass-pill text-center text-[11px] md:text-xs px-3 py-1.5 sm:py-1 rounded-full text-gray-300 hover:text-white"
                >
                  cat tech_radar
                </button>
                <button
                  onClick={() => handleCommand('repos')}
                  className="liquid-glass-pill text-center text-[11px] md:text-xs px-3 py-1.5 sm:py-1 rounded-full text-gray-300 hover:text-white"
                >
                  cat repos.json
                </button>
                <button
                  onClick={() => handleCommand('status')}
                  className="liquid-glass-pill text-center text-[11px] md:text-xs px-3 py-1.5 sm:py-1 rounded-full text-gray-300 hover:text-white"
                >
                  status
                </button>
                <button
                  onClick={() => handleCommand('clear')}
                  className="liquid-glass-pill text-center text-[11px] md:text-xs px-3 py-1.5 sm:py-1 rounded-full text-gray-300 hover:text-white"
                >
                  clear
                </button>
              </div>
            </div>

            <div className="p-4 md:p-6 font-mono text-sm leading-relaxed min-h-[250px] max-h-[400px] overflow-y-auto">
              <p className="text-gray-400 mb-4">{t.about.terminalIntro}</p>

              {output.map((out, idx) => (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  key={idx}
                  className="mt-4 border-t border-gray-800 pt-4"
                >
                  <div className="text-terminal-green mb-1">{out.command}</div>
                  <div className="text-gray-300 whitespace-pre-wrap font-mono text-xs md:text-sm">
                    {out.result}
                  </div>
                </motion.div>
              ))}
              <div className="animate-pulse w-2 h-4 bg-terminal-green inline-block mt-4" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}