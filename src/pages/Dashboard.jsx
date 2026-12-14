import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  Check,
  Lock,
  BookOpen,
  Headphones,
  BarChart3,
  Trophy,
  Zap,
  ArrowDown,
  Compass,
  Plus,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { subscribeAttemptFinished } from '../lib/attemptSync';
import { useAuth } from '../context/AuthContext';
import { STAGE_GENERAL_GUIDE } from '../data/autonomyTemplates';
import SidebarShell from '../components/layout/SidebarShell';
import ModalPortal from '../components/layout/ModalPortal';
import MathRenderer from '../components/math/MathRenderer';
import {
  RouteSaber11Logo,
  RouteLecturaLogo,
  RouteCienciasLogo,
  GuiaIcon,
  RetoIcon,
  MetaIcon,
  RachaIcon,
  RutaIlustracionCompas,
  RutaIlustracionGeometria,
  RutaIlustracionGrafica,
} from '../components/brand';

const DEFAULT_MODULES = [
  {
    id: 1,
    code: 'RET-01',
    title: 'Porcentajes y descuentos',
    competency: 'Interpretación y Representación',
    description: 'Compara ofertas, calcula descuentos sucesivos y justifica decisiones.',
    route_name: 'Saber 11',
    module_group: 'Módulo 1 · Fundamentos Saber 11°',
    theme_color: '#7544df',
    passing_threshold: 80,
    is_active: true,
  },
  {
    id: 2,
    code: 'RET-02',
    title: 'Ecuaciones y equivalencia',
    competency: 'Formulación y Ejecución',
    description: 'Modela situaciones cotidianas con ecuaciones lineales y valida soluciones.',
    route_name: 'Saber 11',
    module_group: 'Módulo 1 · Fundamentos Saber 11°',
    theme_color: '#7544df',
    passing_threshold: 80,
    is_active: true,
  },
  {
    id: 3,
    code: 'RET-03',
    title: 'Funciones y relaciones',
    competency: 'Interpretación y Representación',
    description: 'Analiza tablas, tasas de cambio, gráficas y modelos lineales.',
    route_name: 'Saber 11',
    module_group: 'Módulo 1 · Fundamentos Saber 11°',
    theme_color: '#7544df',
    passing_threshold: 80,
    is_active: true,
  },
  {
    id: 4,
    code: 'RET-04',
    title: 'Áreas y perímetros',
    competency: 'Formulación y Ejecución',
    description: 'Resuelve problemas geométricos de perímetros, áreas y escalamiento en SVG.',
    route_name: 'Saber 11',
    module_group: 'Módulo 1 · Fundamentos Saber 11°',
    theme_color: '#7544df',
    passing_threshold: 80,
    is_active: true,
  },
  {
    id: 5,
    code: 'RET-05',
    title: 'Estadística y probabilidad',
    competency: 'Argumentación',
    description: 'Interpreta tablas de frecuencia, gráficas de barras, media y probabilidad.',
    route_name: 'Saber 11',
    module_group: 'Módulo 1 · Fundamentos Saber 11°',
    theme_color: '#7544df',
    passing_threshold: 80,
    is_active: true,
  },
];

const LECTURA_MODULES = [
  {
    id: 101,
    code: 'LEC-01',
    title: 'Idea principal y propósito',
    competency: 'Lectura Crítica · Nivel Literal',
    description: 'Identifica el tema central, la tesis y la intención del autor en textos continuos.',
    route_name: 'Lectura',
    module_group: 'Módulo 1 · Lectura Crítica Saber 11°',
    theme_color: '#2563eb',
    passing_threshold: 80,
    is_active: true,
  },
  {
    id: 102,
    code: 'LEC-02',
    title: 'Inferencia y relaciones implícitas',
    competency: 'Lectura Crítica · Nivel Inferencial',
    description: 'Deduce información no explícita, causas y consecuencias a partir de pistas textuales.',
    route_name: 'Lectura',
    module_group: 'Módulo 1 · Lectura Crítica Saber 11°',
    theme_color: '#2563eb',
    passing_threshold: 80,
    is_active: true,
  },
  {
    id: 103,
    code: 'LEC-03',
    title: 'Vocabulario y conectores en contexto',
    competency: 'Lectura Crítica · Cohesión Textual',
    description: 'Determina el sentido de términos y marcadores discursivos según el contexto.',
    route_name: 'Lectura',
    module_group: 'Módulo 1 · Lectura Crítica Saber 11°',
    theme_color: '#2563eb',
    passing_threshold: 80,
    is_active: true,
  },
  {
    id: 104,
    code: 'LEC-04',
    title: 'Argumentos y contraargumentos',
    competency: 'Lectura Crítica · Nivel Crítico',
    description: 'Evalúa premisas, evidencias, supuestos y postura crítica frente a un planteamiento.',
    route_name: 'Lectura',
    module_group: 'Módulo 1 · Lectura Crítica Saber 11°',
    theme_color: '#2563eb',
    passing_threshold: 80,
    is_active: true,
  },
  {
    id: 105,
    code: 'LEC-05',
    title: 'Textos discontinuos y multiformato',
    competency: 'Lectura Crítica · Síntesis Intertextual',
    description: 'Integra información de infografías, tablas, caricaturas y contrasta dos textos.',
    route_name: 'Lectura',
    module_group: 'Módulo 1 · Lectura Crítica Saber 11°',
    theme_color: '#2563eb',
    passing_threshold: 80,
    is_active: true,
  },
];

const ROUTES_LIST = [
  {
    id: 'saber11',
    shortName: 'Saber 11',
    color: '#7544df',
    available: true,
    Logo: RouteSaber11Logo,
  },
  {
    id: 'lectura',
    shortName: 'Lectura',
    color: '#2563eb',
    available: true,
    Logo: RouteLecturaLogo,
  },
  {
    id: 'ciencias',
    shortName: 'Ciencias',
    color: '#0d9488',
    available: false,
    Logo: RouteCienciasLogo,
  },
];

const DUO_WAVE_X = [0, 45, 70, 45, 0, -45, -70, -45];

export default function Dashboard() {
  const { user, profile } = useAuth();
  const mobileRouteRef = useRef(null);
  const nodeRefs = useRef({});

  const cacheKey = user ? `sigma_dashboard_cache_${user.id}` : null;
  const initialCache = (() => {
    if (!cacheKey) return null;
    try {
      const raw = sessionStorage.getItem(cacheKey);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  })();

  const [modules, setModules] = useState(initialCache?.modules || DEFAULT_MODULES);
  const [questionCountsByMod, setQuestionCountsByMod] = useState(initialCache?.qCounts || {});
  const [progressStats, setProgressStats] = useState(initialCache?.stats || {});
  const [passedFromAttempts, setPassedFromAttempts] = useState(initialCache?.passedMap || {});
  const [passingThreshold, setPassingThreshold] = useState(initialCache?.passingThreshold || 80);
  const [selectedRouteId, setSelectedRouteId] = useState(() => {
    try {
      return sessionStorage.getItem('sigma_selected_route') || 'saber11';
    } catch (_) {
      return 'saber11';
    }
  });
  const [routePopoverOpen, setRoutePopoverOpen] = useState(false);
  const [routeToast, setRouteToast] = useState('');
  const [openBubbleId, setOpenBubbleId] = useState(null);
  const [openStatTooltip, setOpenStatTooltip] = useState(null);
  const [isGeneralGuideOpen, setIsGeneralGuideOpen] = useState(false);
  const [loading, setLoading] = useState(!initialCache);

  const [activeHeaderModule, setActiveHeaderModule] = useState({
    name: 'Módulo 1 · Fundamentos Saber 11°',
    color: '#7544df',
  });

  const isStaff = profile?.role === 'teacher' || profile?.role === 'admin';

  const triggerRouteNotice = (msg) => {
    setRouteToast(msg);
    setTimeout(() => {
      setRouteToast((prev) => (prev === msg ? '' : prev));
    }, 2400);
  };

  const handleSelectRoute = (rt) => {
    if (rt.available) {
      setSelectedRouteId(rt.id);
      try {
        sessionStorage.setItem('sigma_selected_route', rt.id);
      } catch (_) {}
      setRoutePopoverOpen(false);
      setOpenBubbleId(null);
      triggerRouteNotice(`Ruta ${rt.shortName} activa`);
    } else {
      setRoutePopoverOpen(false);
      triggerRouteNotice(`${rt.shortName} disponible próximamente`);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      if (!supabase || !user) {
        setLoading(false);
        return;
      }
      const [{ data: mods }, { data: prog }, { data: thresholdSetting }, { data: attempts }, { data: qs }] =
        await Promise.all([
          supabase.from('modules').select('*').order('order_index'),
          supabase
            .from('student_progress')
            .select('module_id, is_correct, attempt_kind')
            .eq('user_id', user.id),
          supabase.from('app_settings').select('value').eq('key', 'passing_threshold').maybeSingle(),
          supabase
            .from('challenge_attempts')
            .select('module_id, passed, score_pct, total_count, correct_count')
            .eq('user_id', user.id),
          supabase.from('questions').select('id, module_id'),
        ]);

      if (thresholdSetting?.value?.percent) {
        setPassingThreshold(Number(thresholdSetting.value.percent));
      }

      const qCounts = {};
      (qs || []).forEach((q) => {
        qCounts[q.module_id] = (qCounts[q.module_id] || 0) + 1;
      });
      setQuestionCountsByMod(qCounts);

      const rawMods = mods && mods.length > 0 ? mods : DEFAULT_MODULES;
      const visibleMods = isStaff ? rawMods : rawMods.filter((m) => m.is_active !== false);
      const finalMods = visibleMods.length > 0 ? visibleMods : DEFAULT_MODULES;
      setModules(finalMods);

      // No sobreescribir activeHeaderModule aquí para respetar la ruta y el módulo visible

      const passedMap = {};
      (attempts || []).forEach((att) => {
        const modObj = rawMods.find((m) => m.id === att.module_id);
        const reqPct =
          Number(modObj?.passing_threshold) || Number(thresholdSetting?.value?.percent) || 80;
        const totalQuestionsInChallenge = qCounts[att.module_id] || Number(att.total_count) || 0;
        if (totalQuestionsInChallenge > 0) {
          const realPctOverChallenge =
            (Number(att.correct_count || 0) / totalQuestionsInChallenge) * 100;
          if (realPctOverChallenge >= reqPct) {
            passedMap[att.module_id] = true;
          }
        }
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

      if (cacheKey) {
        try {
          sessionStorage.setItem(
            cacheKey,
            JSON.stringify({
              modules: finalMods,
              qCounts,
              stats,
              passedMap,
              passingThreshold: thresholdSetting?.value?.percent
                ? Number(thresholdSetting.value.percent)
                : 80,
            })
          );
        } catch (_) {}
      }
    };

    loadData();
    const unsubscribe = subscribeAttemptFinished(() => {
      loadData();
    });
    return () => unsubscribe();
  }, [user, isStaff]);

  const totalAnswered = Object.values(progressStats).reduce((acc, s) => acc + s.total, 0);
  const totalCorrect = Object.values(progressStats).reduce((acc, s) => acc + s.correct, 0);
  const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const isNodePassed = (mod) => {
    if (passedFromAttempts[mod.id]) return true;
    const reqPct = Number(mod.passing_threshold) || passingThreshold;
    const totalInChallenge = questionCountsByMod[mod.id] || 0;
    const st = progressStats[mod.id];
    if (!st || totalInChallenge === 0) return false;
    const numer = st.firstTotal > 0 ? st.firstCorrect : st.correct;
    const pctOverTotalChallenge = (numer / totalInChallenge) * 100;
    return pctOverTotalChallenge >= reqPct;
  };

  const routeModules =
    selectedRouteId === 'lectura'
      ? (() => {
          const dbLectura = modules.filter(
            (m) => (m.route_name || '').toLowerCase() === 'lectura' || Number(m.id) >= 101
          );
          return dbLectura.length > 0 ? dbLectura : LECTURA_MODULES;
        })()
      : modules.filter((m) => (m.route_name || 'Saber 11').toLowerCase() !== 'lectura');

  const baseRouteModules = routeModules.length > 0 ? routeModules : DEFAULT_MODULES;

  const logicalNodes = baseRouteModules.map((mod, idx) => {
    const isInactive = mod.is_active === false;
    const reqPct = Number(mod.passing_threshold) || passingThreshold;
    const totalInChallenge = questionCountsByMod[mod.id] || 0;
    const st = progressStats[mod.id] || { total: 0, correct: 0, firstTotal: 0, firstCorrect: 0 };
    const numer = st.firstTotal > 0 ? st.firstCorrect : st.correct;
    const challengePct =
      totalInChallenge > 0 ? Math.min(100, Math.round((numer / totalInChallenge) * 100)) : 0;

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
      totalInChallenge,
      numer,
      offsetX: DUO_WAVE_X[idx % DUO_WAVE_X.length],
      stats: st,
      challengePct,
      status,
    };
  });

  const ascendingNodes = [...logicalNodes].reverse();
  const currentLiveNode =
    logicalNodes.find((n) => n.status === 'live') ||
    logicalNodes.find((n) => n.status !== 'inactive') ||
    logicalNodes[0];

  const currentRoute = ROUTES_LIST.find((r) => r.id === selectedRouteId) || ROUTES_LIST[0];
  useEffect(() => {
    const refNode = currentLiveNode || baseRouteModules[0];
    if (refNode) {
      const groupName =
        refNode.module_group ||
        (selectedRouteId === 'lectura'
          ? 'Módulo 1 · Lectura Crítica Saber 11°'
          : `Módulo ${Math.floor(((refNode.retoNumber || 1) - 1) / 5) + 1} · Fundamentos Saber 11°`);
      const groupColor =
        refNode.theme_color ||
        (selectedRouteId === 'lectura'
          ? '#2563eb'
          : ((refNode.retoNumber || 1) > 5 ? '#0d9488' : '#7544df'));
      setActiveHeaderModule({ name: groupName, color: groupColor });
    }
  }, [selectedRouteId, currentLiveNode?.id, currentLiveNode?.module_group, currentLiveNode?.theme_color]);
  const CurrentRouteLogo = currentRoute.Logo;
  const currentRetoNum = currentLiveNode?.retoNumber || 1;

  const updateVisibleModuleOnScroll = () => {
    const anchorY = 180;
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

    const targetNode = bestNode || currentLiveNode || logicalNodes[0];
    if (targetNode) {
      const expectedGroup =
        selectedRouteId === 'lectura'
          ? (targetNode.module_group || 'Módulo 1 · Lectura Crítica Saber 11°')
          : (targetNode.module_group || `Módulo ${Math.floor((targetNode.retoNumber - 1) / 5) + 1} · Fundamentos Saber 11°`);
      const expectedColor =
        selectedRouteId === 'lectura'
          ? (targetNode.theme_color || '#2563eb')
          : (targetNode.theme_color || (targetNode.retoNumber > 5 ? '#0d9488' : '#7544df'));

      setActiveHeaderModule((prev) =>
        prev.name === expectedGroup && prev.color === expectedColor
          ? prev
          : { name: expectedGroup, color: expectedColor }
      );
    }
  };

  useEffect(() => {
    window.addEventListener('scroll', updateVisibleModuleOnScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateVisibleModuleOnScroll);
  });

  const scrollToBottomStart = () => {
    focusCurrentChallenge(true);
  };

  const focusCurrentChallenge = (smooth = false) => {
    const targetId = currentLiveNode?.id;
    const el = targetId ? nodeRefs.current[targetId] : null;
    if (el) {
      el.scrollIntoView({
        behavior: smooth ? 'smooth' : 'auto',
        block: 'center',
        inline: 'nearest',
      });
    } else {
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto',
      });
    }
    setTimeout(updateVisibleModuleOnScroll, smooth ? 350 : 120);
  };

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => {
        focusCurrentChallenge(false);
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [loading, currentLiveNode?.id, selectedRouteId]);

  const activeNodes = logicalNodes.filter((n) => n.status !== 'inactive');
  const completedCount = activeNodes.filter((n) => n.status === 'completed').length;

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
      Icon: MetaIcon,
    },
    {
      id: 'streak',
      value: totalAnswered,
      label: 'Constancia / Ítems',
      detail: 'Total de ejercicios practicados en los retos.',
      color: 'text-orange-500',
      Icon: RachaIcon,
    },
    {
      id: 'rank',
      value: `${completedCount}/${activeNodes.length}`,
      label: 'Retos superados',
      detail: 'Retos aprobados cumpliendo el porcentaje sobre el total de preguntas.',
      color: 'text-primary',
      Icon: RetoIcon,
    },
  ];

  return (
    <SidebarShell>
      <div
        ref={mobileRouteRef}
        className="min-h-[calc(100dvh-4.5rem)] md:min-h-screen w-full overflow-x-clip max-w-5xl mx-auto px-3 sm:px-6 pt-0 pb-24 md:pb-16"
        onClick={() => {
          setOpenBubbleId(null);
          setOpenStatTooltip(null);
          setRoutePopoverOpen(false);
        }}
      >
        {routeToast && (
          <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-xl bg-surface text-sm font-bold shadow-xl sigma-pop-in">
            {routeToast}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <section className="lg:col-span-7 space-y-3">
            {/* BLOQUE SUPERIOR FIJO CON FONDO SÓLIDO DEL MISMO TONO DE LA RUTA */}
            <div className="sticky top-0 md:top-2 z-30 bg-bg pt-2 pb-2.5 space-y-2.5">
              {/* Fila superior en móvil y tableta: logo de ruta a la izquierda con número de reto + métricas a la derecha */}
              <div
                className="relative lg:hidden flex items-center justify-between px-2.5 h-[58px] tabular-nums"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setRoutePopoverOpen((o) => !o)}
                  title={`${currentRoute.shortName} · Reto ${currentRetoNum}`}
                  aria-label={`Ruta actual: ${currentRoute.shortName}, Reto ${currentRetoNum}`}
                  className="inline-flex items-center gap-2 cursor-pointer transition-transform active:scale-95"
                >
                  <CurrentRouteLogo size={36} />
                  <span className="text-[16px] font-bold leading-6 text-text">
                    {currentRetoNum}
                  </span>
                </button>

                <div className="flex items-center gap-4 text-[16px] font-bold leading-6">
                  <span className="inline-flex items-center gap-1.5 text-amber-500">
                    <Zap className="w-[25px] h-[25px]" />
                    <span>{profile?.xp ?? 0}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-emerald-500">
                    <MetaIcon size={25} />
                    <span>{accuracy}%</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sky-400">
                    <RetoIcon size={25} />
                    <span>{completedCount}/{activeNodes.length}</span>
                  </span>
                </div>

                {/* Bocadillo flotante de rutas alineado a la izquierda bajo el logo */}
                {routePopoverOpen && (
                  <div className="sigma-pop-in absolute left-2 top-[56px] z-50 bg-surface rounded-2xl p-3.5 shadow-2xl flex items-center gap-3.5">
                    <span className="absolute -top-1.5 left-4 w-3.5 h-3.5 bg-surface rotate-45" />
                    {ROUTES_LIST.map((rt) => {
                      const isSel = rt.id === selectedRouteId;
                      const RtLogo = rt.Logo;
                      return (
                        <button
                          key={rt.id}
                          type="button"
                          onClick={() => handleSelectRoute(rt)}
                          className={`flex flex-col items-center gap-1.5 px-2 py-1 rounded-xl transition-opacity cursor-pointer ${
                            isSel ? 'opacity-100' : 'opacity-75 hover:opacity-100'
                          }`}
                        >
                          <RtLogo size={42} />
                          <span className="text-[13px] font-bold whitespace-nowrap">
                            {rt.shortName}
                          </span>
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => {
                        setRoutePopoverOpen(false);
                        triggerRouteNotice('Próximamente podrás crear nuevas rutas');
                      }}
                      className="flex flex-col items-center gap-1.5 px-2 py-1 rounded-xl opacity-75 hover:opacity-100 cursor-pointer"
                    >
                      <span className="w-[42px] h-[42px] rounded-2xl bg-bg flex items-center justify-center">
                        <Plus className="w-6 h-6" />
                      </span>
                      <span className="text-[13px] font-bold text-muted">Rutas</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Banner del Módulo activo */}
              <div
                style={{ backgroundColor: activeHeaderModule.color }}
                className="rounded-2xl text-white p-4 sm:px-5 sm:py-4 shadow-lg flex items-center justify-between gap-3 transition-colors duration-300"
              >
                <h1 className="text-[17px] sm:text-lg font-black tracking-tight truncate">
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
                    <GuiaIcon size={18} />
                    <span>Guía</span>
                  </button>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col items-center py-8 space-y-10 animate-pulse select-none" aria-busy="true">
                <div className="w-48 h-3.5 rounded-full bg-primary/20 border border-primary/25" />
                {[0, 45, 70, 45, 0].map((offset, i) => (
                  <div
                    key={i}
                    style={{ transform: `translateX(${offset}px)` }}
                    className="flex flex-col items-center gap-2.5"
                  >
                    <div className="w-[4.85rem] h-[4.85rem] rounded-full bg-primary/25 border-2 border-primary/35" />
                    <div className="w-14 h-3 rounded-full bg-primary/20" />
                  </div>
                ))}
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
                      ? RetoIcon
                      : node.retoNumber % 3 === 0
                      ? BookOpen
                      : node.retoNumber % 2 === 0
                      ? Headphones
                      : Lock;

                  // Ilustración didáctica decorativa en hitos clave de la ruta (p.ej. Reto 8, Reto 5, Reto 2)
                  const showIllustration =
                    node.retoNumber === 8 || node.retoNumber === 5 || node.retoNumber === 2;

                  return (
                    <div key={node.id} className="w-full flex flex-col items-center relative">
                      {isNewModuleBoundary && (
                        <div className="w-full flex items-center gap-3 px-2 mb-8">
                          <div className="h-px flex-1 bg-border" />
                          <span
                            style={{ color: node.themeColor }}
                            className="text-xs font-black uppercase tracking-wider text-center"
                          >
                            {node.moduleGroup}
                          </span>
                          <div className="h-px flex-1 bg-border" />
                        </div>
                      )}

                      {/* Ilustración didáctica SVG en los flancos de la ruta (visible en sm+ sin ocupar ancho en móvil estrecho) */}
                      {showIllustration && (
                        <div
                          className={`hidden sm:block pointer-events-none absolute top-1/2 -translate-y-1/2 opacity-85 ${
                            node.offsetX > 0 ? 'left-3' : 'right-3'
                          }`}
                        >
                          {node.retoNumber === 8 ? (
                            <RutaIlustracionGeometria width={128} />
                          ) : node.retoNumber === 5 ? (
                            <RutaIlustracionGrafica width={128} />
                          ) : (
                            <RutaIlustracionCompas width={128} />
                          )}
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
                            className="sigma-float-badge absolute -top-11 left-1/2 px-3.5 py-1.5 rounded-xl bg-surface font-black text-xs uppercase tracking-wider shadow-md whitespace-nowrap z-20 cursor-pointer"
                          >
                            EMPEZAR
                            <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-surface rotate-45" />
                          </button>
                        )}

                        <div className="relative flex items-center justify-center">
                          {isCurrent && (
                            <svg className="w-[6.2rem] h-[6.2rem] -rotate-90 pointer-events-none" viewBox="0 0 100 100">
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
                                strokeDashoffset={276 - (276 * Math.min(node.challengePct || 20, 100)) / 100}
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
                            className={`${isCurrent ? 'absolute' : ''} w-[4.75rem] h-[4.75rem] rounded-full flex items-center justify-center transition-transform cursor-pointer ${btnStyle} ${
                              isOpen ? 'scale-105' : 'hover:scale-105'
                            }`}
                          >
                            <NodeIcon
                              size={30}
                              className={`w-7 h-7 ${
                                node.status === 'live' ? 'fill-current' : 'stroke-[2.4]'
                              }`}
                            />
                          </button>
                        </div>

                        <span className="mt-2 text-[13px] font-extrabold text-muted">
                          Reto {node.retoNumber} {node.status === 'inactive' ? '(En preparación)' : ''}
                        </span>

                        {/* Bocadillo de 295px centrado en el eje de la ruta con triángulo apuntando directo al botón del reto */}
                        {isOpen && (
                          <div
                            style={{
                              left: '50%',
                              transform: `translateX(calc(-50% - ${node.offsetX}px))`,
                              backgroundColor: node.themeColor,
                            }}
                            className={`absolute ${
                              openDownward ? 'top-[calc(100%+14px)]' : 'bottom-[calc(100%+16px)]'
                            } z-50 w-[295px] max-w-[calc(100vw-2rem)] text-white rounded-2xl p-4 shadow-2xl text-left transition-opacity duration-150`}
                          >
                            {/* Puntero triangular que señala el centro exacto del botón */}
                            <span
                              style={{
                                left: `calc(50% + ${node.offsetX}px)`,
                                backgroundColor: node.themeColor,
                              }}
                              className={`absolute ${
                                openDownward ? '-top-2' : '-bottom-2'
                              } -translate-x-1/2 w-4 h-4 rotate-45 pointer-events-none`}
                            />

                            <div className="relative z-10">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/15">
                                  Reto {node.retoNumber} · {node.totalInChallenge} preguntas
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setOpenBubbleId(null)}
                                  aria-label="Cerrar detalle"
                                  className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>

                              <h3 className="font-black text-base mt-1.5 leading-snug">
                                {node.title}
                              </h3>
                              <p className="text-xs text-white/90 mt-1 leading-relaxed">
                                {node.description}
                              </p>

                              <div className="mt-3 pt-2.5 border-t border-white/20 flex items-center justify-between text-xs font-bold tabular-nums">
                                <span>
                                  Avance: {node.numer}/{node.totalInChallenge || 12} ({node.challengePct}%)
                                </span>
                                <span>Meta: {node.reqPct}%</span>
                              </div>

                              <div className="mt-3">
                                {node.status === 'inactive' ? (
                                  <div className="w-full py-2.5 px-3 rounded-xl bg-black/25 text-white/95 text-xs font-bold text-center">
                                    Reto inactivo · Cargando preguntas
                                  </div>
                                ) : node.status === 'locked' ? (
                                  <div className="w-full py-2.5 px-3 rounded-xl bg-black/25 text-white/95 text-xs font-bold text-center">
                                    Alcanza {node.reqPct}% en el Reto {node.retoNumber - 1}
                                  </div>
                                ) : (
                                  <Link
                                    to={`/modulo/${node.id}`} state={{ routeId: selectedRouteId, moduleInfo: node }}
                                    style={{ color: node.themeColor }}
                                    className="w-full py-3 px-4 rounded-xl bg-white hover:bg-white/95 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md"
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
                      className="w-full py-2.5 px-2 rounded-2xl bg-surface hover:bg-th-subtle flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <IconComp size={24} className={`w-6 h-6 ${stat.color} shrink-0`} />
                      <span className="text-sm sm:text-base font-black">{stat.value}</span>
                    </button>

                    <div
                      className={`${
                        isTipOpen ? 'block' : 'hidden group-hover:block'
                      } absolute right-0 top-[calc(100%+8px)] w-56 p-3 rounded-2xl bg-surface shadow-xl z-40 text-left`}
                    >
                      <p className="text-xs font-extrabold text-text">{stat.label}</p>
                      <p className="text-[11px] text-muted mt-0.5 leading-snug">{stat.detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-surface rounded-2xl p-4 sm:p-5 space-y-3">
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
                className="block w-full py-2.5 px-4 rounded-xl bg-bg hover:bg-th-subtle text-center text-xs font-extrabold text-primary uppercase tracking-wider transition-colors"
              >
                Ver tabla de posiciones
              </Link>
            </div>

            <div className="bg-surface rounded-2xl p-4 sm:p-5 space-y-4">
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

            {/* MIS RUTAS MINIMALISTA CON LOS LOGOS DE IDENTIDAD SIGMA */}
            <div className="bg-surface rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black uppercase tracking-wider text-muted">
                  MIS RUTAS
                </span>
                <button
                  type="button"
                  onClick={() => triggerRouteNotice('Próximamente podrás agregar nuevas rutas')}
                  className="text-xs font-extrabold text-primary inline-flex items-center gap-1 hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Rutas</span>
                </button>
              </div>

              <div className="flex items-center gap-4 pt-1">
                {ROUTES_LIST.map((rt) => {
                  const isSel = rt.id === selectedRouteId;
                  const RtLogo = rt.Logo;
                  return (
                    <button
                      key={rt.id}
                      type="button"
                      onClick={() => handleSelectRoute(rt)}
                      className={`flex flex-col items-center gap-1.5 py-1 px-2 rounded-xl transition-opacity cursor-pointer ${
                        isSel ? 'opacity-100' : 'opacity-65 hover:opacity-100'
                      }`}
                    >
                      <RtLogo size={42} />
                      <span className="text-xs font-extrabold">{rt.shortName}</span>
                    </button>
                  );
                })}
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
            <div key={sec.code} className="p-4 rounded-2xl bg-bg space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-primary-soft text-primary font-black text-[10px]">
                  {sec.code}
                </span>
                <h3 className="font-extrabold text-sm">{sec.title}</h3>
              </div>
              <p className="text-muted leading-relaxed">
                <MathRenderer text={sec.theory} />
              </p>
              <div className="p-2.5 rounded-xl bg-surface text-center overflow-x-auto">
                <MathRenderer text={`$$${sec.formula}$$`} />
              </div>
            </div>
          ))}
        </div>
      </ModalPortal>
    </SidebarShell>
  );
}
