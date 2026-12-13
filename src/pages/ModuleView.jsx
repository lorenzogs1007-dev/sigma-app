import { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  X,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Sparkles,
  BookOpen,
  Compass,
  Clock,
  BrainCircuit,
  Trophy,
  RotateCcw,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { MODULE_GUIDES, pickRandomAutonomyQuestion } from '../data/autonomyTemplates';
import SidebarShell from '../components/layout/SidebarShell';
import MathRenderer from '../components/math/MathRenderer';
import GeometrySvg from '../components/math/GeometrySvg';
import StatsVisual from '../components/math/StatsVisual';

export default function ModuleView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const moduleId = Number(id);
  const { user, profile, refreshProfile } = useAuth();

  const [moduleInfo, setModuleInfo] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState('');
  const [numericAnswer, setNumericAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isRetry, setIsRetry] = useState(false);
  const [usedGuide, setUsedGuide] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [loading, setLoading] = useState(true);

  const [levelCompleted, setLevelCompleted] = useState(false);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(0);
  const [dockAnimKey, setDockAnimKey] = useState(0);

  const questionStartRef = useRef(Date.now());
  const [elapsedSec, setElapsedSec] = useState(0);

  const [autonomyCard, setAutonomyCard] = useState(null);
  const [autonomySelected, setAutonomySelected] = useState('');
  const [usedAutonomyIds, setUsedAutonomyIds] = useState([]);

  const guide = MODULE_GUIDES[moduleId] || MODULE_GUIDES[1];

  useEffect(() => {
    const interval = setInterval(() => {
      if (!submitted && !autonomyCard && !levelCompleted) {
        setElapsedSec(Math.floor((Date.now() - questionStartRef.current) / 1000));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [submitted, autonomyCard, levelCompleted]);

  useEffect(() => {
    const loadModule = async () => {
      setLoading(true);
      if (!supabase) return;
      const [{ data: mod }, { data: qs }] = await Promise.all([
        supabase.from('modules').select('*').eq('id', moduleId).single(),
        supabase
          .from('questions')
          .select('*')
          .eq('module_id', moduleId)
          .order('difficulty', { ascending: true })
          .order('created_at', { ascending: true }),
      ]);

      const seenPrompts = new Set();
      const uniqueQuestions = (qs || []).filter((item) => {
        const key = `${item.prompt_latex}::${item.correct_option}`;
        if (seenPrompts.has(key)) return false;
        seenPrompts.add(key);
        return true;
      });

      setModuleInfo(mod);
      setQuestions(uniqueQuestions);
      setCurrentIndex(0);
      setSelected('');
      setNumericAnswer('');
      setSubmitted(false);
      setIsRetry(false);
      setUsedGuide(false);
      setShowGuide(false);
      setLevelCompleted(false);
      setSessionCorrect(0);
      setSessionTotal(0);
      setAutonomyCard(null);
      setAutonomySelected('');
      setUsedAutonomyIds([]);
      questionStartRef.current = Date.now();
      setElapsedSec(0);
      setLoading(false);
    };

    loadModule();
  }, [moduleId]);

  const currentQuestion = questions[currentIndex];
  const hasMultipleChoice = Array.isArray(currentQuestion?.options) && currentQuestion.options.length > 0;

  // Determinar si las opciones son cortas para distribuirlas con ancho natural en fila/wrap
  const areShortOptions =
    hasMultipleChoice &&
    currentQuestion.options.every((o) => String(o.text || '').length <= 18);

  const normalizeNumeric = (val) =>
    String(val ?? '')
      .trim()
      .replace(/\./g, '')
      .replace(',', '.')
      .replace(/\s+/g, '');

  const checkAnswerIsCorrect = () => {
    if (!currentQuestion) return false;
    if (hasMultipleChoice) {
      return selected === currentQuestion.correct_option;
    }
    return normalizeNumeric(numericAnswer) === normalizeNumeric(currentQuestion.correct_option);
  };

  const handleVerify = async () => {
    if (submitted || !currentQuestion) return;
    if (hasMultipleChoice && !selected) return;
    if (!hasMultipleChoice && !numericAnswer.trim()) return;

    const spentSeconds = Math.max(1, Math.round((Date.now() - questionStartRef.current) / 1000));
    setElapsedSec(spentSeconds);
    setSubmitted(true);
    setDockAnimKey((k) => k + 1);

    const isCorrect = checkAnswerIsCorrect();
    const chosenVal = hasMultipleChoice ? selected : numericAnswer.trim();

    if (!isRetry) {
      setSessionTotal((t) => t + 1);
      if (isCorrect) setSessionCorrect((c) => c + 1);
    }

    if (supabase && user) {
      await supabase.from('student_progress').insert({
        user_id: user.id,
        module_id: moduleId,
        question_id: currentQuestion.id,
        selected_option: chosenVal,
        is_correct: isCorrect,
        attempt_kind: isRetry ? 'retry' : 'first',
        used_guide: usedGuide,
        level_number: currentQuestion.difficulty || 1,
        time_spent_seconds: spentSeconds,
      });

      if (isCorrect && profile) {
        await supabase
          .from('profiles')
          .update({ xp: (profile.xp || 0) + 15 })
          .eq('id', user.id);
        refreshProfile();
      }
    }
  };

  const handleRetrySame = () => {
    setSubmitted(false);
    setIsRetry(true);
    setSelected('');
    setNumericAnswer('');
    questionStartRef.current = Date.now();
    setElapsedSec(0);
  };

  const advanceToNextQuestion = () => {
    setSelected('');
    setNumericAnswer('');
    setSubmitted(false);
    setIsRetry(false);
    setAutonomyCard(null);
    setAutonomySelected('');
    questionStartRef.current = Date.now();
    setElapsedSec(0);

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setLevelCompleted(true);
    }
  };

  const handleNextStep = () => {
    if (currentIndex + 1 >= questions.length) {
      setLevelCompleted(true);
      return;
    }

    const shouldTriggerAutonomy = Math.random() < 0.45;
    if (shouldTriggerAutonomy) {
      const randomCp = pickRandomAutonomyQuestion(moduleId, usedAutonomyIds);
      if (randomCp) {
        setAutonomyCard(randomCp);
        setAutonomySelected('');
        return;
      }
    }
    advanceToNextQuestion();
  };

  const handleAnswerAutonomy = async (opt) => {
    setAutonomySelected(opt.id);
    if (supabase && user && autonomyCard) {
      await supabase.from('autonomy_responses').insert({
        user_id: user.id,
        module_id: moduleId,
        checkpoint_id: autonomyCard.id,
        dimension: autonomyCard.dimension,
        moment: autonomyCard.moment || 'during',
        prompt_text: autonomyCard.prompt,
        selected_option_id: opt.id,
        selected_option_label: opt.label,
      });
      setUsedAutonomyIds((prev) => [...prev, autonomyCard.id]);
    }
    setTimeout(() => {
      advanceToNextQuestion();
    }, 380);
  };

  const handleRestartLevel = () => {
    setCurrentIndex(0);
    setSelected('');
    setNumericAnswer('');
    setSubmitted(false);
    setIsRetry(false);
    setLevelCompleted(false);
    setSessionCorrect(0);
    setSessionTotal(0);
    setAutonomyCard(null);
    setUsedAutonomyIds([]);
    questionStartRef.current = Date.now();
    setElapsedSec(0);
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressPct =
    questions.length > 0
      ? Math.min(100, Math.round(((currentIndex + (submitted ? 1 : 0)) / questions.length) * 100))
      : 0;

  const isCurrentCorrect = submitted && checkAnswerIsCorrect();
  const canVerify = hasMultipleChoice ? Boolean(selected) : Boolean(numericAnswer.trim());

  return (
    <SidebarShell hideMobileNav>
      <div className="min-h-screen flex flex-col justify-between pb-36">
        <main
          className={`${
            showGuide ? 'max-w-6xl' : 'max-w-3xl'
          } w-full mx-auto px-3 sm:px-6 pt-3 space-y-3 transition-all duration-200`}
        >
          {/* Barra superior minimalista: Cerrar/Ruta + Barra de progreso + Tiempo + Guía */}
          <div className="flex items-center gap-3">
            <Link
              to="/"
              aria-label="Salir a la ruta"
              title="Volver a la ruta"
              className="p-2 rounded-xl text-muted hover:text-text hover:bg-surface transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </Link>

            {/* Barra de avance horizontal */}
            <div className="flex-1 h-3.5 bg-surface rounded-full overflow-hidden p-0.5">
              <div
                className="h-full bg-primary rounded-full transition-all duration-300"
                style={{ width: `${levelCompleted ? 100 : progressPct}%` }}
              />
            </div>

            <span
              title="Tiempo en este reto"
              className="text-xs font-extrabold px-2.5 py-1.5 rounded-xl bg-surface text-muted flex items-center gap-1 tabular-nums shrink-0"
            >
              <Clock className="w-3.5 h-3.5 text-primary" />
              {formatTimer(elapsedSec)}
            </span>

            <button
              type="button"
              onClick={() => {
                setShowGuide((prev) => !prev);
                setUsedGuide(true);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 ${
                showGuide
                  ? 'bg-primary text-white'
                  : 'bg-primary-soft text-primary hover:bg-primary/20'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{showGuide ? 'Cerrar Guía' : 'Guía'}</span>
            </button>
          </div>

          <div className={`grid grid-cols-1 ${showGuide ? 'lg:grid-cols-12' : ''} gap-5 items-start`}>
            <div className={`${showGuide ? 'lg:col-span-7' : ''} space-y-3`}>
              {/* Título del tema compacto */}
              {moduleInfo && !levelCompleted && (
                <div className="flex items-center justify-between gap-2 px-1">
                  <h1 className="text-xs sm:text-sm font-black text-muted uppercase tracking-wider truncate">
                    {currentQuestion?.topic
                      ? `${moduleInfo.title} · ${currentQuestion.topic.replace(/-/g, ' ')}`
                      : moduleInfo.title}
                  </h1>
                  {currentQuestion && (
                    <span className="text-[11px] font-bold text-muted tabular-nums shrink-0">
                      {currentIndex + 1}/{questions.length}
                    </span>
                  )}
                </div>
              )}

              {loading ? (
                <div className="h-60 rounded-2xl bg-surface animate-pulse" />
              ) : levelCompleted ? (
                <div className="anim-success bg-surface rounded-3xl p-7 sm:p-9 text-center space-y-5 shadow-sm">
                  <div className="w-20 h-20 rounded-3xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
                    <Trophy className="w-10 h-10" />
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-black uppercase tracking-wider text-emerald-500">
                      ¡Nivel Superado!
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                      {moduleInfo?.title || 'Módulo completado'}
                    </h2>
                    <p className="text-sm text-muted max-w-md mx-auto">
                      Completaste los {questions.length} retos con{' '}
                      <strong className="text-text">
                        {sessionCorrect}/{sessionTotal}
                      </strong>{' '}
                      aciertos al primer intento.
                    </p>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleRestartLevel}
                      className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-th-subtle hover:bg-primary-soft text-text font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Practicar de nuevo</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate('/')}
                      className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-primary hover:bg-primary-hover text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
                    >
                      <span>Volver a la ruta</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : autonomyCard ? (
                <div className="anim-success bg-surface rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-primary text-xs font-black uppercase tracking-wider">
                      <BrainCircuit className="w-4 h-4" />
                      <span>Aprendizaje Autónomo</span>
                    </span>
                    <span className="text-[11px] font-bold text-muted uppercase">
                      {autonomyCard.dimension.replace('_', ' ')}
                    </span>
                  </div>

                  <h2 className="text-lg sm:text-xl font-extrabold leading-snug">
                    <MathRenderer text={autonomyCard.prompt} />
                  </h2>

                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {autonomyCard.options.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleAnswerAutonomy(opt)}
                        className={`px-4 py-3 rounded-2xl transition-colors font-bold text-sm flex items-center gap-2 cursor-pointer ${
                          autonomySelected === opt.id
                            ? 'bg-primary text-white'
                            : 'bg-bg hover:bg-primary-soft/60 text-text'
                        }`}
                      >
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : currentQuestion ? (
                <div className="bg-surface rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="text-lg sm:text-xl leading-snug font-bold">
                    <MathRenderer text={currentQuestion.prompt_latex} />
                  </div>

                  {currentQuestion.visual_type === 'svg_geometry' && (
                    <GeometrySvg payload={currentQuestion.visual_payload} />
                  )}
                  {(currentQuestion.visual_type === 'svg_stats' || currentQuestion.visual_type === 'table') && (
                    <StatsVisual type={currentQuestion.visual_type} payload={currentQuestion.visual_payload} />
                  )}

                  {hasMultipleChoice ? (
                    <div
                      className={
                        areShortOptions
                          ? 'flex flex-wrap gap-2.5 pt-1'
                          : 'grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1'
                      }
                    >
                      {currentQuestion.options.map((opt) => {
                        const isSelected = selected === opt.id;
                        const isRight = opt.id === currentQuestion.correct_option;

                        let optionStyle = 'hover:bg-th-subtle bg-bg text-text';
                        if (submitted) {
                          if (isRight) {
                            optionStyle =
                              'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/50';
                          } else if (isSelected && !isRight) {
                            optionStyle =
                              'bg-red-500/15 text-red-600 dark:text-red-300 ring-1 ring-red-500/50';
                          }
                        } else if (isSelected) {
                          optionStyle = 'bg-primary-soft text-primary ring-1 ring-primary/50';
                        }

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={submitted}
                            onClick={() => setSelected(opt.id)}
                            className={`${
                              areShortOptions ? 'w-auto px-4 py-3' : 'w-full px-4 py-3.5'
                            } text-left rounded-2xl transition-all flex items-center gap-3 cursor-pointer ${optionStyle}`}
                          >
                            <span className="w-7 h-7 rounded-xl bg-surface font-black text-xs flex items-center justify-center shrink-0">
                              {opt.id}
                            </span>
                            <span className="text-sm sm:text-base font-semibold leading-snug">
                              <MathRenderer text={opt.text} />
                            </span>
                            {submitted && isRight && (
                              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 ml-1" />
                            )}
                            {submitted && isSelected && !isRight && (
                              <XCircle className="w-5 h-5 text-red-500 shrink-0 ml-1" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="pt-1 space-y-2">
                      <label className="block text-xs sm:text-sm font-bold text-muted">
                        Escribe el valor numérico exacto:
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        disabled={submitted}
                        value={numericAnswer}
                        onChange={(e) => setNumericAnswer(e.target.value)}
                        placeholder="Ej: 12000"
                        className="w-full sm:max-w-xs px-4 py-3 rounded-2xl bg-bg focus:outline-none focus:ring-2 focus:ring-primary text-lg font-extrabold tabular-nums"
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-6 text-center bg-surface rounded-2xl text-sm text-muted">
                  Ejecuta el script <code>seed_questions_60.sql</code> en Supabase para cargar los retos de este módulo.
                </div>
              )}
            </div>

            {/* Libro Teórico lateral */}
            {showGuide && (
              <aside className="fixed inset-x-0 bottom-0 z-40 max-h-[58vh] overflow-y-auto rounded-t-3xl bg-surface p-5 shadow-2xl lg:static lg:inset-auto lg:z-auto lg:col-span-5 lg:sticky lg:top-4 lg:max-h-[calc(100vh-5rem)] lg:rounded-3xl lg:shadow-sm space-y-3.5">
                <div className="flex items-start justify-between gap-2 pb-2">
                  <div className="flex items-center gap-2 text-primary font-extrabold text-xs sm:text-sm">
                    <Compass className="w-4 h-4 shrink-0" />
                    <h2>{guide.title}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowGuide(false)}
                    aria-label="Cerrar guía"
                    className="p-1 rounded-lg hover:bg-th-subtle text-muted cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed text-text">
                  <MathRenderer text={guide.concept} />
                </p>

                <div className="p-3 rounded-xl bg-bg text-center overflow-x-auto text-xs">
                  <MathRenderer text={`$$${guide.formula}$$`} />
                </div>

                <div className="p-3 rounded-xl bg-primary-soft/60 text-xs sm:text-sm leading-relaxed text-text">
                  <MathRenderer text={guide.example} />
                </div>

                <ul className="space-y-1.5 text-xs text-muted list-disc pl-4">
                  {guide.steps.map((tip, i) => (
                    <li key={i}>
                      <MathRenderer text={tip} />
                    </li>
                  ))}
                </ul>
              </aside>
            )}
          </div>
        </main>

        {/* BARRA INFERIOR FIJA ESTILO DUOLINGO: muestra estado correcto/incorrecto + explicación + CONTINUAR sin hacer scroll */}
        {!loading && !levelCompleted && !autonomyCard && currentQuestion && (
          <div
            key={dockAnimKey}
            className={`fixed bottom-0 inset-x-0 z-30 border-t transition-colors ${
              !submitted
                ? 'bg-surface border-border'
                : isCurrentCorrect
                ? 'anim-success bg-emerald-950/95 border-emerald-500/40 text-emerald-100'
                : 'anim-error bg-rose-950/95 border-rose-500/40 text-rose-100'
            }`}
          >
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {!submitted ? (
                <button
                  type="button"
                  disabled={!canVerify}
                  onClick={handleVerify}
                  className="w-full py-3.5 px-6 rounded-2xl bg-primary hover:bg-primary-hover text-white font-black text-sm uppercase tracking-wider disabled:opacity-40 cursor-pointer transition-colors"
                >
                  Comprobar
                </button>
              ) : (
                <>
                  <div className="flex items-start gap-3 min-w-0">
                    {isCurrentCorrect ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Sparkles className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p className="font-black text-sm sm:text-base">
                        {isCurrentCorrect
                          ? '¡Excelente acierto! (+15 XP)'
                          : `Solución correcta: ${currentQuestion.correct_option}`}
                      </p>
                      {currentQuestion.explanation_latex && (
                        <p className="text-xs opacity-90 line-clamp-2 mt-0.5">
                          <MathRenderer text={currentQuestion.explanation_latex} />
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    {!isCurrentCorrect && (
                      <button
                        type="button"
                        onClick={handleRetrySame}
                        className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 font-extrabold text-xs uppercase tracking-wider cursor-pointer transition-colors"
                      >
                        Reintentar
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleNextStep}
                      className={`px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors ${
                        isCurrentCorrect
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                          : 'bg-rose-500 hover:bg-rose-400 text-white'
                      }`}
                    >
                      <span>{currentIndex + 1 >= questions.length ? 'Finalizar' : 'Continuar'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </SidebarShell>
  );
}
