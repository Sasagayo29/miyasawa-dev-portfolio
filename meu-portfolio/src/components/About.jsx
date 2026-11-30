import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fetchGithubRepos } from '../services/github';
import { useLanguage } from '../context/LanguageContext';

export default function About() {
  const { lang, t } = useLanguage();
  const [output, setOutput] = useState([]);

  // Limpa logs antigos do terminal ao alternar o idioma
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
          viewport={{ once: true }}
          className="text-2xl md:text-3xl text-white font-bold mb-8 flex items-center gap-3"
        >
          <span className="text-terminal-green">{'>'}</span>
          <span>git log --graph --oneline</span>
        </motion.h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Coluna 1: Git Timeline */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative border-l-2 border-gray-800 ml-3 space-y-8 py-4"
          >
            {t.about.timeline.map((item, idx) => (
              <div key={idx} className="relative pl-6 group">
                <span className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-gray-800 border-2 border-background group-hover:bg-terminal-green group-hover:shadow-[0_0_10px_rgba(46,160,67,0.8)] transition-all duration-300" />

                <h4 className="text-white font-bold text-sm md:text-base group-hover:text-terminal-green transition-colors">
                  commit: {item.role}
                </h4>
                <p className="text-terminal-yellow text-xs mt-1 mb-2 font-sans">
                  {item.company} | <span className="text-gray-500">{item.date}</span>
                </p>
                <p className="text-gray-400 text-xs md:text-sm font-sans leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </motion.div>

          {/* Coluna 2: Terminal Interativo */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-surface border border-gray-700 rounded-lg overflow-hidden shadow-2xl h-fit"
          >
            <div className="bg-[#0d1117] px-4 py-3 border-b border-gray-700 flex justify-between items-center overflow-x-auto">
              <div className="flex gap-2 min-w-[50px]">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
              </div>
              <div className="flex gap-2 ml-4">
                <button
                  onClick={() => handleCommand('focus')}
                  className="whitespace-nowrap text-[10px] md:text-xs px-2 py-1 bg-gray-800 hover:bg-gray-700 rounded text-gray-400 transition-colors"
                >
                  cat tech_radar
                </button>
                <button
                  onClick={() => handleCommand('repos')}
                  className="whitespace-nowrap text-[10px] md:text-xs px-2 py-1 bg-gray-800 hover:bg-gray-700 rounded text-gray-400 transition-colors"
                >
                  cat repos.json
                </button>
                <button
                  onClick={() => handleCommand('status')}
                  className="whitespace-nowrap text-[10px] md:text-xs px-2 py-1 bg-gray-800 hover:bg-gray-700 rounded text-gray-400 transition-colors"
                >
                  status
                </button>
                <button
                  onClick={() => handleCommand('clear')}
                  className="whitespace-nowrap text-[10px] md:text-xs px-2 py-1 bg-gray-800 hover:bg-gray-700 rounded text-gray-400 transition-colors"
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