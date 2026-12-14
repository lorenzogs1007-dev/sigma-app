import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  Check,
  Lock,
  Star,
  BookOpen,
  Headphones,
  Award,
  Flame,
  BarChart3,
  FileText,
  Trophy,
  Target,
  Zap,
  ArrowDown,
  Compass,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { STAGE_GENERAL_GUIDE } from '../data/autonomyTemplates';
import SidebarShell from '../components/layout/SidebarShell';
import ModalPortal from '../components/layout/ModalPortal';
import MathRenderer from '../components/math/MathRenderer';

const DEFAULT_MODULES = [
  {
    id: 1,
    code: 'RET-01',
    title: 'Porcentajes y descuentos',
    competency: 'Interpretación y Representación',
    description: 'Compara ofertas, calcula descuentos sucesivos y justifica decisiones.',
    module_group: 'Módulo 1 · Fundamentos Saber 11°',
    theme_color: '#7544df',
    is_active: true,
  },
  {
    id: 2,
    code: 'RET-02',
    title: 'Ecuaciones y equivalencia',
    competency: 'Formulación y Ejecución',
    description: 'Modela situaciones cotidianas con ecuaciones lineales y valida soluciones.',
    module_group: 'Módulo 1 · Fundamentos Saber 11°',
    theme_color: '#7544df',
    is_active: true,
  },
  {
    id: 3,
    code: 'RET-03',
    title: 'Funciones y relaciones',
    competency: 'Interpretación y Representación',
    description: 'Analiza tablas, tasas de cambio, gráficas y modelos lineales.',
    module_group: 'Módulo 1 · Fundamentos Saber 11°',
    theme_color: '#7544df',
    is_active: true,
  },
  {
    id: 4,
    code: 'RET-04',
    title: 'Áreas y perímetros',
    competency: 'Formulación y Ejecución',
    description: 'Resuelve problemas geométricos de perímetros, áreas y escalamiento en SVG.',
    module_group: 'Módulo 1 · Fundamentos Saber 11°',
    theme_color: '#7544df',
    is_active: true,
  },
  {
    id: 5,
    code: 'RET-05',
    title: 'Estadística y probabilidad',
    competency: 'Argumentación',
    description: 'Interpreta tablas de frecuencia, gráficas de barras, media y probabilidad.',
    module_group: 'Módulo 1 · Fundamentos Saber 11°',
    theme_color: '#7544df',
    is_active: true,
  },
];

const DUO_WAVE_X = [0, 45, 70, 45, 0, -45, -70, -45];

export default function Dashboard() {
  const { user, profile } = useAuth();
  const mobileRouteRef = useRef(null);
  const nodeRefs = useRef({});

  const [modules, setModules] = useState(DEFAULT_MODULES);
  const [progressStats, setProgressStats] = useState({});
  const [passedFromAttempts, setPassedFromAttempts] = useState({});
  const [passingThreshold, setPassingThreshold] = useState(80);
  const [openBubbleId, setOpenBubbleId] = useState(null);
  const [openStatTooltip, setOpenStatTooltip] = useState(null);
  const [isGeneralGuideOpen, setIsGeneralGuideOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Módulo activo según la posición de scroll en la ruta
  const [activeHeaderModule, setActiveHeaderModule] = useState({
    name: 'Módulo 1 · Fundamentos Saber 11°',
    color: '#7544df',
  });

  const isStaff = profile?.role === 'teacher' || profile?.role === 'admin';

  useEffect(() => {
    const loadData = async () => {
      if (!supabase || !user) {
        setLoading(false);
        return;
      }
      const [{ data: mods }, { data: prog }, { data: thresholdSetting }, { data: attempts }] =
        await Promise.all([
          supabase.from('modules').select('*').order('order_index'),
          supabase
            .from('student_progress')
            .select('module_id, is_correct, attempt_kind')
            .eq('user_id', user.id),
          supabase.from('app_settings').select('value').eq('key', 'passing_threshold').maybeSingle(),
          supabase
            .from('challenge_attempts')
            .select('module_id, passed, score_pct')
            .eq('user_id', user.id),
        ]);

      if (thresholdSetting?.value?.percent) {
        setPassingThreshold(Number(thresholdSetting.value.percent));
      }

      const rawMods = mods && mods.length > 0 ? mods : DEFAULT_MODULES;
      const visibleMods = isStaff ? rawMods : rawMods.filter((m) => m.is_active !== false);
      const finalMods = visibleMods.length > 0 ? visibleMods : DEFAULT_MODULES;
      setModules(finalMods);

      if (finalMods[0]) {
        setActiveHeaderModule({
          name: finalMods[0].module_group || 'Módulo 1 · Fundamentos Saber 11°',
          color: finalMods[0].theme_color || '#7544df',
        });
      }

      const passedMap = {};
      (attempts || []).forEach((att) => {
        if (att.passed) passedMap[att.module_id] = true;
      });
      setPassedFromAttempts(passedMap);

      const stats = {};
      (prog || []).forEach((row) => {
        if (!stats[row.module_id]) {
          stats[row.module_id] = { total: 0, correct: 0, firstTotal: 0, firstCorrect: 0 };
        }
        stats[row.module_id].total += 1;
        if (row.is_correct) stats[row.module_id].correct += 1;

        const kind = row.attempt_kind || 'first';
        if (kind === 'first') {
          stats[row.module_id].firstTotal += 1;
          if (row.is_correct) stats[row.module_id].firstCorrect += 1;
        }
      });
      setProgressStats(stats);
      setLoading(false);
    };

    loadData();
  }, [user, isStaff]);

  const totalAnswered = Object.values(progressStats).reduce((acc, s) => acc + s.total, 0);
  const totalCorrect = Object.values(progressStats).reduce((acc, s) => acc + s.correct, 0);
  const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const isNodePassed = (mod) => {
    if (passedFromAttempts[mod.id]) return true;
    const reqPct = Number(mod.passing_threshold) || passingThreshold;
    const st = progressStats[mod.id];
    if (!st) return false;
    const denom = st.firstTotal > 0 ? st.firstTotal : st.total;
    const numer = st.firstTotal > 0 ? st.firstCorrect : st.correct;
    if (denom === 0) return false;
    return Math.round((numer / denom) * 100) >= reqPct;
  };

  // Numeración incremental continua: Reto 1, Reto 2, ..., Reto N sin importar el módulo
  const logicalNodes = modules.map((mod, idx) => {
    const isInactive = mod.is_active === false;
    const reqPct = Number(mod.passing_threshold) || passingThreshold;
    const st = progressStats[mod.id] || { total: 0, correct: 0, firstTotal: 0, firstCorrect: 0 };
    const denom = st.firstTotal > 0 ? st.firstTotal : st.total;
    const numer = st.firstTotal > 0 ? st.firstCorrect : st.correct;
    const firstAcc = denom > 0 ? Math.round((numer / denom) * 100) : 0;

    const isCompleted = !isInactive && isNodePassed(mod);
    const prevMod = idx > 0 ? modules[idx - 1] : null;
    const prevCompleted = !prevMod || isNodePassed(prevMod);

    const status = isInactive
      ? 'inactive'
      : isCompleted
      ? 'completed'
      : prevCompleted || isStaff
      ? 'live'
      : 'locked';

    return {
      ...mod,
      retoNumber: idx + 1,
      moduleGroup: mod.module_group || `Módulo ${Math.floor(idx / 5) + 1}`,
      themeColor: mod.theme_color || (idx >= 5 ? '#0d9488' : '#7544df'),
      reqPct,
      offsetX: DUO_WAVE_X[idx % DUO_WAVE_X.length],
      stats: st,
      firstAcc,
      status,
    };
  });

  const ascendingNodes = [...logicalNodes].reverse();
  const currentLiveNode =
    logicalNodes.find((n) => n.status === 'live') ||
    logicalNodes.find((n) => n.status !== 'inactive') ||
    logicalNodes[0];

  // Detectar al hacer scroll qué módulo está en la parte superior visible para actualizar el color y nombre de la cabecera
  const updateVisibleModuleOnScroll = () => {
    const anchorY = 170;
    let bestNode = null;
    let bestDist = Infinity;

    ascendingNodes.forEach((node) => {
      const el = nodeRefs.current[node.id];
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const dist = Math.abs(rect.top - anchorY);
      if (rect.top <= window.innerHeight * 0.72 && dist < bestDist) {
        bestDist = dist;
        bestNode = node;
      }
    });

    if (bestNode) {
      setActiveHeaderModule((prev) =>
        prev.name === bestNode.moduleGroup && prev.color === bestNode.themeColor
          ? prev
          : { name: bestNode.moduleGroup, color: bestNode.themeColor }
      );
    }
  };

  useEffect(() => {
    window.addEventListener('scroll', updateVisibleModuleOnScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateVisibleModuleOnScroll);
  });

  const scrollToBottomStart = () => {
    if (window.innerWidth < 768 && mobileRouteRef.current) {
      mobileRouteRef.current.scrollTop = mobileRouteRef.current.scrollHeight;
    } else {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    }
    setTimeout(updateVisibleModuleOnScroll, 350);
  };

  useEffect(() => {
    if (!loading) {
      if (window.innerWidth < 768 && mobileRouteRef.current) {
        mobileRouteRef.current.scrollTop = mobileRouteRef.current.scrollHeight;
      } else {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
      }
      setTimeout(updateVisibleModuleOnScroll, 200);
    }
  }, [loading]);

  const activeNodes = logicalNodes.filter((n) => n.status !== 'inactive');

  const topStats = [
    {
      id: 'xp',
      value: profile?.xp ?? 0,
      label: 'Puntos XP acumulados',
      detail: 'Ganas +15 XP por cada ítem resuelto correctamente.',
      color: 'text-amber-500',
      Icon: Zap,
    },
    {
      id: 'acc',
      value: `${accuracy}%`,
      label: 'Precisión global',
      detail: `${totalCorrect} aciertos de ${totalAnswered} intentos registrados.`,
      color: 'text-emerald-500',
      Icon: Target,
    },
    {
      id: 'streak',
      value: totalAnswered,
      label: 'Ítems resueltos',
      detail: 'Total de ejercicios practicados en los retos.',
      color: 'text-orange-500',
      Icon: Flame,
    },
    {
      id: 'rank',
      value: `${activeNodes.filter((n) => n.status === 'completed').length}/${activeNodes.length}`,
      label: 'Retos superados',
      detail: 'Retos completados cumpliendo la meta sin repetición.',
      color: 'text-primary',
      Icon: Award,
    },
  ];

  return (
    <SidebarShell>
      <div
        ref={mobileRouteRef}
        onScroll={updateVisibleModuleOnScroll}
        className="h-[calc(100dvh-4.5rem)] md:h-auto overflow-y-auto md:overflow-visible max-w-5xl mx-auto px-3 sm:px-6 pt-3 pb-10 md:pb-16"
        onClick={() => {
          setOpenBubbleId(null);
          setOpenStatTooltip(null);
        }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <section className="lg:col-span-7 space-y-6">
            {/* CABECERA FIJA: muestra ÚNICAMENTE el nombre del Módulo en grande y cambia de color con el scroll */}
            <div
              style={{ backgroundColor: activeHeaderModule.color }}
              className="sticky top-0 md:top-3 z-30 rounded-2xl text-white p-4 sm:px-5 sm:py-4 shadow-lg flex items-center justify-between gap-3 transition-colors duration-300"
            >
              <h1 className="text-base sm:text-lg font-black tracking-tight truncate">
                {activeHeaderModule.name}
              </h1>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    scrollToBottomStart();
                  }}
                  title="Bajar al Reto 1 (inicio)"
                  className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsGeneralGuideOpen(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-extrabold uppercase tracking-wide flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>Guía</span>
                </button>
              </div>
            </div>

            {loading ? (
              <div className="py-24 text-center text-xs font-semibold text-muted">
                Cargando ruta de retos...
              </div>
            ) : (
              <div className="relative flex flex-col items-center py-6 space-y-11 select-none">
                {ascendingNodes.map((node, ascIdx) => {
                  const isOpen = openBubbleId === node.id;
                  const isCurrent = node.id === currentLiveNode?.id;
                  const openDownward = ascIdx <= 1;

                  const prevAscNode = ascIdx > 0 ? ascendingNodes[ascIdx - 1] : null;
                  const isNewModuleBoundary =
                    !prevAscNode || prevAscNode.moduleGroup !== node.moduleGroup;

                  const btnStyle =
                    node.status === 'inactive'
                      ? 'bg-zinc-600/35 text-zinc-400 opacity-60 grayscale'
                      : node.status === 'completed'
                      ? 'duo-btn-completed text-white'
                      : node.status === 'live'
                      ? 'text-white shadow-lg'
                      : 'duo-btn-locked text-muted';

                  const NodeIcon =
                    node.status === 'inactive'
                      ? Lock
                      : node.status === 'completed'
                      ? Check
                      : node.status === 'live'
                      ? Star
                      : node.retoNumber % 3 === 0
                      ? BookOpen
                      : node.retoNumber % 2 === 0
                      ? Headphones
                      : Lock;

                  return (
                    <div key={node.id} className="w-full flex flex-col items-center">
                      {/* Separador visual entre agrupaciones de Módulo */}
                      {isNewModuleBoundary && (
                        <div className="w-full flex items-center gap-3 px-2 mb-8">
                          <div className="h-px flex-1 bg-border" />
                          <span
                            style={{ color: node.themeColor }}
                            className="text-[11px] font-black uppercase tracking-wider text-center"
                          >
                            {node.moduleGroup}
                          </span>
                          <div className="h-px flex-1 bg-border" />
                        </div>
                      )}

                      <div
                        ref={(el) => {
                          nodeRefs.current[node.id] = el;
                        }}
                        style={{ transform: `translateX(${node.offsetX}px)` }}
                        onClick={(e) => e.stopPropagation()}
                        className={`relative flex flex-col items-center ${isOpen ? 'z-40' : 'z-10'}`}
                      >
                        {isCurrent && !isOpen && (
                          <button
                            type="button"
                            onClick={() => setOpenBubbleId(node.id)}
                            style={{ color: node.themeColor }}
                            className="duo-start-tag absolute -top-11 left-1/2 px-3.5 py-1.5 rounded-xl bg-surface border border-border font-black text-[11px] uppercase tracking-wider shadow-md whitespace-nowrap z-20 cursor-pointer"
                          >
                            EMPEZAR
                            <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-surface border-r border-b border-border rotate-45" />
                          </button>
                        )}

                        <div className="relative flex items-center justify-center">
                          {isCurrent && (
                            <svg className="w-[5.8rem] h-[5.8rem] -rotate-90 pointer-events-none" viewBox="0 0 100 100">
                              <circle
                                cx="50"
                                cy="50"
                                r="44"
                                fill="none"
                                stroke="var(--border-color)"
                                strokeWidth="6"
                              />
                              <circle
                                cx="50"
                                cy="50"
                                r="44"
                                fill="none"
                                stroke={node.themeColor}
                                strokeWidth="6"
                                strokeDasharray="276"
                                strokeDashoffset={276 - (276 * Math.min(node.firstAcc || 25, 100)) / 100}
                                strokeLinecap="round"
                              />
                            </svg>
                          )}

                          <button
                            type="button"
                            onClick={() => setOpenBubbleId(isOpen ? null : node.id)}
                            aria-expanded={isOpen}
                            aria-label={`Reto ${node.retoNumber}: ${node.title}`}
                            style={
                              node.status === 'live'
                                ? {
                                    backgroundColor: node.themeColor,
                                    boxShadow: `0 6px 0 color-mix(in srgb, ${node.themeColor} 72%, #000)`,
                                  }
                                : undefined
                            }
                            className={`${isCurrent ? 'absolute' : ''} w-[4.4rem] h-[4.4rem] rounded-full flex items-center justify-center transition-transform cursor-pointer ${btnStyle} ${
                              isOpen ? 'scale-105' : 'hover:scale-105'
                            }`}
                          >
                            <NodeIcon
                              className={`w-7 h-7 ${
                                node.status === 'live' ? 'fill-current' : 'stroke-[2.4]'
                              }`}
                            />
                          </button>
                        </div>

                        <span className="mt-2 text-[11px] font-extrabold text-muted">
                          Reto {node.retoNumber} {node.status === 'inactive' ? '(En preparación)' : ''}
                        </span>

                        {isOpen && (
                          <div
                            style={{
                              transform: `translateX(calc(-50% - ${node.offsetX}px))`,
                              backgroundColor: node.themeColor,
                            }}
                            className={`duo-speech-bubble absolute ${
                              openDownward ? 'top-[calc(100%+12px)]' : 'bottom-[calc(100%+14px)]'
                            } left-1/2 z-50 w-72 sm:w-80 text-white rounded-2xl p-4 shadow-2xl text-left`}
                          >
                            <span
                              style={{
                                left: `calc(50% + ${node.offsetX}px)`,
                                backgroundColor: node.themeColor,
                              }}
                              className={`absolute ${
                                openDownward ? '-top-2' : '-bottom-2'
                              } -translate-x-1/2 w-4 h-4 rotate-45`}
                            />

                            <div className="relative z-10">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/15">
                                  Reto {node.retoNumber} · {node.code}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setOpenBubbleId(null)}
                                  className="p-0.5 rounded hover:bg-white/15 cursor-pointer"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>

                              <h3 className="font-black text-base mt-1.5 leading-snug">
                                {node.title}
                              </h3>
                              <p className="text-xs text-white/85 mt-1 leading-relaxed">
                                {node.description}
                              </p>

                              <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-xs font-bold tabular-nums">
                                <span>
                                  Sin repetición: {node.firstAcc}% ({node.stats.correct}/{node.stats.total})
                                </span>
                                <span>Meta: {node.reqPct}%</span>
                              </div>

                              <div className="mt-3">
                                {node.status === 'inactive' ? (
                                  <div className="w-full py-2.5 px-3 rounded-xl bg-black/25 text-white/90 text-xs font-bold text-center">
                                    Reto inactivo · Cargando preguntas
                                  </div>
                                ) : node.status === 'locked' ? (
                                  <div className="w-full py-2.5 px-3 rounded-xl bg-black/25 text-white/90 text-xs font-bold text-center">
                                    Alcanza {node.reqPct}% en el Reto {node.retoNumber - 1}
                                  </div>
                                ) : (
                                  <Link
                                    to={`/modulo/${node.id}`}
                                    style={{ color: node.themeColor }}
                                    className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-white/95 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md"
                                  >
                                    <Play className="w-3.5 h-3.5 fill-current" />
                                    <span>
                                      {node.status === 'completed'
                                        ? 'Repasar (+15 XP)'
                                        : 'Empezar (+15 XP)'}
                                    </span>
                                  </Link>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex items-center gap-3 px-2 pt-2">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs font-extrabold text-primary uppercase tracking-wider">
                Inicio de la Ruta · Reto 1
              </span>
              <div className="h-px flex-1 bg-border" />
            </div>
          </section>

          <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-4 space-y-4 tabular-nums">
            <div className="grid grid-cols-4 gap-2">
              {topStats.map((stat) => {
                const IconComp = stat.Icon;
                const isTipOpen = openStatTooltip === stat.id;

                return (
                  <div
                    key={stat.id}
                    className="relative group"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenStatTooltip(isTipOpen ? null : stat.id);
                    }}
                  >
                    <button
                      type="button"
                      aria-label={`${stat.label}: ${stat.value}`}
                      className="w-full py-2.5 px-2 rounded-2xl bg-surface hover:bg-th-subtle border border-border flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <IconComp className={`w-6 h-6 ${stat.color} shrink-0`} />
                      <span className="text-sm sm:text-base font-black">{stat.value}</span>
                    </button>

                    <div
                      className={`${
                        isTipOpen ? 'block' : 'hidden group-hover:block'
                      } absolute right-0 top-[calc(100%+8px)] w-56 p-3 rounded-2xl bg-surface border border-border shadow-xl z-40 text-left`}
                    >
                      <p className="text-xs font-extrabold text-text">{stat.label}</p>
                      <p className="text-[11px] text-muted mt-0.5 leading-snug">{stat.detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-surface border border-border rounded-2xl p-4 sm:p-5 space-y-3">
              <span className="text-[11px] font-black uppercase tracking-wider text-muted">
                LIGAS ACADÉMICAS
              </span>

              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold">División Saber 11°</h2>
                  <p className="text-xs text-muted mt-0.5 leading-relaxed">
                    Suma puntos XP resolviendo retos de álgebra, geometría y estadística.
                  </p>
                </div>
              </div>

              <Link
                to="/ligas"
                className="block w-full py-2.5 px-4 rounded-xl border border-border hover:bg-th-subtle text-center text-xs font-extrabold text-primary uppercase tracking-wider transition-colors"
              >
                Ver tabla de posiciones
              </Link>
            </div>

            <div className="bg-surface border border-border rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold">Desafíos del día</h2>
                <Link to="/desafios" className="text-xs font-extrabold text-primary uppercase hover:underline">
                  Ver todos
                </Link>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5" />
                </div>
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>Gana 30 XP hoy</span>
                    <span className="text-muted">{Math.min(profile?.xp ?? 0, 30)} / 30</span>
                  </div>
                  <div className="w-full h-3 bg-th-subtle rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 transition-all rounded-full"
                      style={{ width: `${Math.min(((profile?.xp ?? 0) / 30) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>Resuelve 3 retos seguidos</span>
                    <span className="text-muted">{Math.min(totalAnswered, 3)} / 3</span>
                  </div>
                  <div className="w-full h-3 bg-th-subtle rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all rounded-full"
                      style={{ width: `${Math.min((totalAnswered / 3) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <ModalPortal isOpen={isGeneralGuideOpen} onClose={() => setIsGeneralGuideOpen(false)}>
        <div className="px-5 py-4 bg-th-subtle border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-primary" />
            <div>
              <h2 className="font-extrabold text-sm">{STAGE_GENERAL_GUIDE.title}</h2>
              <p className="text-[11px] text-muted">{STAGE_GENERAL_GUIDE.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsGeneralGuideOpen(false)}
            className="p-1.5 rounded-xl hover:bg-surface"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          {STAGE_GENERAL_GUIDE.sections.map((sec) => (
            <div key={sec.code} className="p-4 rounded-2xl bg-bg border border-border space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-primary-soft text-primary font-black text-[10px]">
                  {sec.code}
                </span>
                <h3 className="font-extrabold text-sm">{sec.title}</h3>
              </div>
              <p className="text-muted leading-relaxed">
                <MathRenderer text={sec.theory} />
              </p>
              <div className="p-2.5 rounded-xl bg-surface border border-border text-center overflow-x-auto">
                <MathRenderer text={`$$${sec.formula}$$`} />
              </div>
            </div>
          ))}
        </div>
      </ModalPortal>
    </SidebarShell>
  );
}
