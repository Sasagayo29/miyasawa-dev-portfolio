import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import {
  Star,
  GitFork,
  RefreshCw,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { fetchGithubRepos } from '../services/github';
import { useLanguage } from '../context/LanguageContext';
import ProjectModal from './ProjectModal';

const ALL_FILTER = '__ALL__';

const formatUpdatedAt = (dateStr, locale) => {
  if (!dateStr) return '';
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    year: 'numeric',
  })
    .format(new Date(dateStr))
    .replace('.', '');
};

const GlowCard = ({ project, onClick, index }) => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delay: Math.min(index * 0.08, 0.3) }}
      onMouseMove={handleMouseMove}
      onClick={() => onClick(project)}
      className="relative w-[84vw] sm:w-[400px] lg:w-[440px] shrink-0 snap-start bg-surface/90 backdrop-blur-sm border border-gray-800 hover:border-terminal-green/50 rounded-xl p-6 transition-all duration-300 group cursor-pointer flex flex-col overflow-hidden"
    >
      <div
        className="pointer-events-none absolute -inset-px rounded-xl opacity-0 transition duration-300 group-hover:opacity-100 z-0"
        style={{
          background: `radial-gradient(500px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(46, 160, 67, 0.16), transparent 45%)`,
        }}
      />

      <div className="relative z-10 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-4 gap-2">
          <h3 className="text-lg sm:text-xl font-bold text-white group-hover:text-terminal-green transition-colors">
            {project.title}
          </h3>
          <span className="text-[11px] text-terminal-yellow bg-terminal-yellow/10 px-2 py-1 rounded shrink-0">
            {project.category}
          </span>
        </div>

        <p className="text-gray-400 mb-6 text-sm font-sans leading-relaxed">
          {project.description}
        </p>

        <div className="flex flex-wrap gap-2 mt-auto pt-4 border-t border-gray-800/70">
          {project.techStack?.map((tech, idx) => (
            <span
              key={idx}
              className="text-xs text-cyan-400 bg-cyan-400/10 px-2 py-1 rounded border border-cyan-400/20"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

/* ===== DESTAQUES: STICKY HORIZONTAL SCROLL-LINKED (DESKTOP) + SWIPE (MOBILE) ===== */
function FeaturedHorizontalScroll({ featured, titleCmd, lang, onSelect }) {
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);

  const [isDesktop, setIsDesktop] = useState(false);
  const [scrollRange, setScrollRange] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const updateMedia = () => setIsDesktop(mq.matches);
    updateMedia();
    mq.addEventListener('change', updateMedia);
    return () => mq.removeEventListener('change', updateMedia);
  }, []);

  useEffect(() => {
    const measure = () => {
      if (!trackRef.current || !viewportRef.current) return;
      const diff = trackRef.current.scrollWidth - viewportRef.current.clientWidth;
      setScrollRange(Math.max(0, diff));
    };

    measure();
    const observer = new ResizeObserver(measure);
    if (trackRef.current) observer.observe(trackRef.current);
    if (viewportRef.current) observer.observe(viewportRef.current);
    window.addEventListener('resize', measure);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [featured, isDesktop]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 96px', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 26,
    restDelta: 0.001,
  });

  const x = useTransform(smoothProgress, [0, 1], [0, -scrollRange]);
  const enableSticky = isDesktop && scrollRange > 0;

  return (
    <div
      ref={sectionRef}
      style={{ height: enableSticky ? `${scrollRange + 540}px` : 'auto' }}
      className="mb-16 relative"
    >
      <div className={enableSticky ? 'sticky top-24 py-4' : ''}>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <motion.h2
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="text-2xl md:text-3xl text-white font-bold flex items-center gap-3"
          >
            <span className="text-terminal-green">{'>'}</span>
            <span>{titleCmd}</span>
          </motion.h2>

          <span className="text-xs text-gray-500">
            {enableSticky
              ? lang === 'en'
                ? 'Scroll down to slide cards →'
                : 'Role para deslizar os projetos →'
              : lang === 'en'
              ? '← Swipe to explore →'
              : '← Arraste para explorar →'}
          </span>
        </div>

        {/* Janela visível da trilha horizontal */}
        <div
          ref={viewportRef}
          className={
            enableSticky
              ? 'overflow-hidden pb-2'
              : 'overflow-x-auto snap-x snap-mandatory no-scrollbar pb-4 -mx-4 px-4 sm:mx-0 sm:px-0'
          }
        >
          <motion.div
            ref={trackRef}
            style={{ x: enableSticky ? x : 0 }}
            className="flex gap-5 sm:gap-6 w-max"
          >
            {featured.map((project, idx) => (
              <GlowCard key={project.id} project={project} index={idx} onClick={onSelect} />
            ))}
          </motion.div>
        </div>

        {/* Barra de progresso Scroll-Linked dos Destaques (Desktop) */}
        {enableSticky && (
          <div className="mt-5 flex items-center gap-3">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider shrink-0">
              {lang === 'en' ? 'TRACK' : 'TRILHA'}
            </span>
            <div className="h-[3px] flex-1 bg-gray-800/80 rounded-full overflow-hidden">
              <motion.div
                style={{ scaleX: smoothProgress, transformOrigin: 'left' }}
                className="h-full bg-gradient-to-r from-terminal-green via-emerald-400 to-cyan-400"
              />
            </div>
            <span className="text-[10px] text-terminal-green shrink-0">
              {featured.length} {lang === 'en' ? 'SYSTEMS' : 'SISTEMAS'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ===== REPOSITÓRIOS GITHUB: PRATELEIRA HORIZONTAL 2 LINHAS + SCROLL-LINKED BAR ===== */
function GithubReposShelf({ repos, activeLanguage, t, lang, onSelect }) {
  const scrollRef = useRef(null);

  const { scrollXProgress } = useScroll({ container: scrollRef });
  const smoothX = useSpring(scrollXProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

  // Volta suavemente ao início quando o usuário troca o filtro de linguagem
  useEffect(() => {
    scrollRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
  }, [activeLanguage]);

  const scrollByAmount = (direction) => {
    if (!scrollRef.current) return;
    const step = Math.max(scrollRef.current.clientWidth * 0.75, 300);
    scrollRef.current.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <div className="bg-[#0a0d12]/50 border border-gray-800/80 rounded-xl p-3 sm:p-4 backdrop-blur-sm space-y-4">
      {/* Barra superior interna com barra scroll-linked + botões Liquid Glass */}
      <div className="flex items-center justify-between gap-4 px-1">
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <span className="text-[10px] text-gray-500 shrink-0">
            {lang === 'en' ? 'SCROLL' : 'ROLAGEM'}
          </span>
          <div className="h-[3px] flex-1 bg-gray-800 rounded-full overflow-hidden">
            <motion.div
              style={{ scaleX: smoothX, transformOrigin: 'left' }}
              className="h-full bg-gradient-to-r from-terminal-green to-cyan-400"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            aria-label="Scroll left"
            className="liquid-glass-pill p-1.5 rounded-full text-gray-300 hover:text-white"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label="Scroll right"
            className="liquid-glass-pill p-1.5 rounded-full text-gray-300 hover:text-white"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Trilha Horizontal em 2 linhas (ou 1 linha se o filtro tiver <= 4 repos) */}
      <div
        ref={scrollRef}
        className="overflow-x-auto snap-x snap-mandatory no-scrollbar pb-1"
      >
        <motion.div
          key={activeLanguage}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`grid ${
            repos.length > 4 ? 'grid-rows-2' : 'grid-rows-1'
          } grid-flow-col auto-cols-[260px] sm:auto-cols-[290px] gap-4`}
        >
          {repos.map((repo) => (
            <div
              key={repo.id}
              onClick={() => onSelect(repo)}
              className="snap-start h-[152px] bg-[#0f141b] border border-gray-800 rounded-lg p-4 hover:border-terminal-green/50 hover:bg-[#131a24] transition-all cursor-pointer group flex flex-col"
            >
              <div className="flex justify-between items-start gap-2 mb-2">
                <h4
                  title={repo.title}
                  className="text-sm text-white font-bold group-hover:text-terminal-green transition-colors truncate"
                >
                  {repo.title}
                </h4>
                <div className="flex items-center gap-1.5 text-[11px] text-gray-500 shrink-0">
                  {repo.stars > 0 && (
                    <span className="flex items-center gap-0.5">
                      <Star size={11} className="text-terminal-yellow" /> {repo.stars}
                    </span>
                  )}
                  {repo.forks > 0 && (
                    <span className="flex items-center gap-0.5">
                      <GitFork size={11} /> {repo.forks}
                    </span>
                  )}
                  <ArrowUpRight
                    size={13}
                    className="text-gray-600 group-hover:text-terminal-green transition-colors"
                  />
                </div>
              </div>

              {repo.description ? (
                <p className="text-gray-400 text-xs font-sans leading-relaxed line-clamp-2">
                  {repo.description}
                </p>
              ) : (
                <p className="text-gray-500/80 text-[11px] font-mono leading-relaxed">
                  <span className="text-terminal-green/70">//</span> {t.projects.noDescFallback}
                </p>
              )}

              <div className="flex items-center justify-between gap-2 mt-auto pt-3 border-t border-gray-800/60">
                <div className="flex flex-wrap gap-1.5 min-w-0 overflow-hidden">
                  {repo.techStack.slice(0, 2).map((tech, i) => (
                    <span
                      key={i}
                      className="text-[10px] text-cyan-400/90 bg-cyan-400/10 border border-cyan-400/20 px-2 py-0.5 rounded truncate"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <span className="text-[10px] text-gray-600 shrink-0">
                  {formatUpdatedAt(repo.updatedAt, t.locale)}
                </span>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

export default function Projects() {
  const { lang, t } = useLanguage();
  const [githubRepos, setGithubRepos] = useState([]);
  const [loadingRepos, setLoadingRepos] = useState(true);
  const [repoError, setRepoError] = useState(false);
  const [activeLanguage, setActiveLanguage] = useState(ALL_FILTER);
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    fetchGithubRepos()
      .then((repos) => setGithubRepos(repos))
      .catch(() => setRepoError(true))
      .finally(() => setLoadingRepos(false));
  }, []);

  const languages = useMemo(() => {
    const langs = Array.from(new Set(githubRepos.map((r) => r.category)));
    return [ALL_FILTER, ...langs];
  }, [githubRepos]);

  const filteredRepos = useMemo(() => {
    if (activeLanguage === ALL_FILTER) return githubRepos;
    return githubRepos.filter((r) => r.category === activeLanguage);
  }, [githubRepos, activeLanguage]);

  const getFilterLabel = (langKey) => {
    if (langKey === ALL_FILTER) return t.projects.allFilter;
    if (langKey === 'Outros') return t.projects.otherCategory;
    return langKey;
  };

  return (
    <section
      id="projetos"
      className="py-20 bg-transparent text-gray-300 font-mono border-t border-gray-800 relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Projetos Corporativos em Destaque: Horizontal Scroll-Linked */}
        <FeaturedHorizontalScroll
          featured={t.projects.featured}
          titleCmd={t.projects.featuredCmd}
          lang={lang}
          onSelect={setSelectedProject}
        />

        {/* Repositórios Dinâmicos do GitHub: Prateleira Horizontal */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <motion.h2
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="text-2xl md:text-3xl text-white font-bold flex items-center gap-3"
            >
              <span className="text-terminal-green">{'>'}</span>
              <span>gh repo list --live</span>
            </motion.h2>

            <span className="text-xs text-gray-500 flex items-center gap-2">
              <RefreshCw
                size={12}
                className={
                  loadingRepos ? 'animate-spin text-terminal-green' : 'text-terminal-green'
                }
              />
              {loadingRepos
                ? t.projects.syncing
                : `${filteredRepos.length} ${t.projects.of} ${githubRepos.length} ${t.projects.reposLabel}`}
            </span>
          </div>

          {/* Filtros dinâmicos em Liquid Glass */}
          {!loadingRepos && !repoError && (
            <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-800 pb-4">
              {languages.map((langKey) => (
                <button
                  key={langKey}
                  onClick={() => setActiveLanguage(langKey)}
                  className={`px-3.5 py-1.5 text-xs md:text-sm rounded-full ${
                    activeLanguage === langKey
                      ? 'liquid-glass-btn-primary text-white font-semibold'
                      : 'liquid-glass-pill text-gray-400 hover:text-white'
                  }`}
                >
                  {getFilterLabel(langKey)}
                </button>
              ))}
            </div>
          )}

          {loadingRepos ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="h-[152px] bg-[#0f141b] border border-gray-800 rounded-lg p-4 animate-pulse flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="h-4 bg-gray-800 rounded w-3/4" />
                    <div className="h-3 bg-gray-800 rounded w-full" />
                    <div className="h-3 bg-gray-800 rounded w-2/3" />
                  </div>
                  <div className="flex justify-between">
                    <div className="h-4 bg-gray-800 rounded w-14" />
                    <div className="h-4 bg-gray-800 rounded w-12" />
                  </div>
                </div>
              ))}
            </div>
          ) : repoError ? (
            <div className="p-6 bg-surface border border-red-900/50 rounded-lg text-sm text-red-400">
              {t.projects.repoError}
            </div>
          ) : (
            <GithubReposShelf
              repos={filteredRepos}
              activeLanguage={activeLanguage}
              t={t}
              lang={lang}
              onSelect={setSelectedProject}
            />
          )}
        </div>
      </div>

      <ProjectModal
        project={selectedProject}
        isOpen={!!selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}