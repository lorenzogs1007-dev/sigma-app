import { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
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
  X,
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
  const [feedbackAnimKey, setFeedbackAnimKey] = useState(0);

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

      // Evitar preguntas duplicadas dentro del mismo módulo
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
    setFeedbackAnimKey((k) => k + 1);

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
    }, 400);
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

  const isCurrentCorrect = submitted && checkAnswerIsCorrect();

  return (
    <SidebarShell hideMobileNav>
      <main
        className={`${
          showGuide ? 'max-w-6xl' : 'max-w-3xl'
        } mx-auto px-3 sm:px-6 pt-3 pb-8 space-y-3 transition-all duration-200`}
      >
        <div className="flex items-center justify-between gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-muted hover:text-text"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Ruta</span>
          </Link>

          <div className="flex items-center gap-2 tabular-nums">
            <span
              title="Tiempo en este reto"
              className="text-xs font-bold px-2.5 py-1.5 rounded-xl bg-surface text-muted flex items-center gap-1"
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
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors ${
                showGuide
                  ? 'bg-primary text-white'
                  : 'bg-primary-soft text-primary hover:bg-primary/20'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{showGuide ? 'Cerrar Guía' : 'Guía Teórica'}</span>
            </button>

            {questions.length > 0 && !levelCompleted && (
              <span className="text-xs font-extrabold px-2.5 py-1.5 rounded-xl bg-surface">
                {currentIndex + 1}/{questions.length}
              </span>
            )}
          </div>
        </div>

        <div className={`grid grid-cols-1 ${showGuide ? 'lg:grid-cols-12' : ''} gap-5 items-start`}>
          <div className={`${showGuide ? 'lg:col-span-7' : ''} space-y-3`}>
            {moduleInfo && !levelCompleted && (
              <div className="bg-surface rounded-2xl px-4 py-2 flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-primary truncate">
                  {moduleInfo.code} · {moduleInfo.title}
                </p>
                {currentQuestion && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-th-subtle text-muted shrink-0">
                    Niv. {currentQuestion.difficulty || 1}
                  </span>
                )}
              </div>
            )}

            {loading ? (
              <div className="h-64 rounded-2xl bg-surface animate-pulse" />
            ) : levelCompleted ? (
              <div className="anim-success bg-surface rounded-3xl p-7 sm:p-9 text-center space-y-5 shadow-lg">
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
                    Has completado los {questions.length} retos de este nivel con{' '}
                    <strong className="text-text">
                      {sessionCorrect}/{sessionTotal}
                    </strong>{' '}
                    aciertos en el primer intento.
                  </p>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleRestartLevel}
                    className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-th-subtle hover:bg-primary-soft text-text font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Practicar de nuevo</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate('/')}
                    className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-primary hover:bg-primary-hover text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer transition-colors"
                  >
                    <span>Volver a la ruta</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : autonomyCard ? (
              <div className="anim-success bg-surface rounded-3xl p-6 space-y-4 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-primary text-xs font-black uppercase tracking-wider">
                    <BrainCircuit className="w-4 h-4" />
                    <span>Pausa de Reflexión · Aprendizaje Autónomo</span>
                  </span>
                  <span className="text-[11px] font-bold text-muted uppercase">
                    {autonomyCard.dimension.replace('_', ' ')}
                  </span>
                </div>

                <h2 className="text-lg sm:text-xl font-extrabold leading-snug">
                  <MathRenderer text={autonomyCard.prompt} />
                </h2>
                <p className="text-xs sm:text-sm text-muted">
                  {autonomyCard.visual?.context || 'Selecciona la opción que mejor refleje tu decisión:'}
                </p>

                <div className="grid gap-2.5 pt-1">
                  {autonomyCard.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleAnswerAutonomy(opt)}
                      className={`w-full text-left p-4 rounded-2xl transition-colors font-bold text-sm sm:text-base flex items-center justify-between cursor-pointer ${
                        autonomySelected === opt.id
                          ? 'bg-primary text-white'
                          : 'bg-bg hover:bg-primary-soft/50'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            ) : currentQuestion ? (
              <div
                key={feedbackAnimKey}
                className={`bg-surface rounded-3xl p-5 sm:p-7 shadow-sm space-y-5 ${
                  submitted ? (isCurrentCorrect ? 'anim-success' : 'anim-error') : ''
                }`}
              >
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
                  <div className="space-y-3 pt-1">
                    {currentQuestion.options.map((opt) => {
                      const isSelected = selected === opt.id;
                      const isRight = opt.id === currentQuestion.correct_option;

                      let optionStyle = 'hover:bg-th-subtle bg-bg';
                      if (submitted) {
                        if (isRight) {
                          optionStyle = 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/50';
                        } else if (isSelected && !isRight) {
                          optionStyle = 'bg-red-500/15 text-red-600 dark:text-red-300 ring-1 ring-red-500/50';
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
                          className={`w-full text-left p-4 rounded-2xl transition-all flex items-center justify-between gap-3 cursor-pointer ${optionStyle}`}
                        >
                          <div className="flex items-center gap-3.5 text-base sm:text-[1.05rem] leading-snug">
                            <span className="w-8 h-8 rounded-xl bg-surface font-black text-sm flex items-center justify-center shrink-0">
                              {opt.id}
                            </span>
                            <MathRenderer text={opt.text} />
                          </div>
                          {submitted && isRight && <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />}
                          {submitted && isSelected && !isRight && <XCircle className="w-6 h-6 text-red-500 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="pt-1 space-y-2">
                    <label className="block text-sm font-bold text-muted">
                      Escribe el valor numérico exacto (sin puntos de mil ni unidades):
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      disabled={submitted}
                      value={numericAnswer}
                      onChange={(e) => setNumericAnswer(e.target.value)}
                      placeholder="Ej: 12000"
                      className="w-full sm:max-w-xs px-4 py-3.5 rounded-2xl bg-bg focus:outline-none focus:ring-2 focus:ring-primary text-lg font-extrabold tabular-nums"
                    />
                    {submitted && (
                      <p className={`text-sm font-extrabold ${isCurrentCorrect ? 'text-emerald-500' : 'text-red-500'}`}>
                        {isCurrentCorrect
                          ? `¡Muy bien! La respuesta correcta es ${currentQuestion.correct_option}.`
                          : `La respuesta esperada era ${currentQuestion.correct_option}.`}
                      </p>
                    )}
                  </div>
                )}

                {submitted && (
                  <div
                    className={`p-4 rounded-2xl text-sm space-y-1 ${
                      isCurrentCorrect
                        ? 'bg-emerald-500/12 text-emerald-800 dark:text-emerald-200'
                        : 'bg-red-500/12 text-red-800 dark:text-red-200'
                    }`}
                  >
                    <p className="font-black flex items-center gap-1.5">
                      {isCurrentCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          <span>¡Excelente acierto! (+15 XP)</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-red-500" />
                          <span>Revisemos este procedimiento:</span>
                        </>
                      )}
                    </p>
                    {currentQuestion.explanation_latex && (
                      <div className="leading-relaxed">
                        <MathRenderer text={currentQuestion.explanation_latex} />
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-2 flex items-center justify-between gap-3">
                  {submitted && !isCurrentCorrect && (
                    <button
                      type="button"
                      onClick={handleRetrySame}
                      className="px-4 py-3 rounded-xl bg-th-subtle hover:bg-primary-soft text-primary font-extrabold text-xs sm:text-sm cursor-pointer transition-colors"
                    >
                      Reintentar ejercicio
                    </button>
                  )}

                  <div className="ml-auto">
                    {!submitted ? (
                      <button
                        type="button"
                        disabled={hasMultipleChoice ? !selected : !numericAnswer.trim()}
                        onClick={handleVerify}
                        className="px-6 py-3 rounded-xl bg-primary hover:bg-primary-hover text-white font-extrabold text-sm sm:text-base disabled:opacity-40 cursor-pointer transition-colors"
                      >
                        Comprobar
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleNextStep}
                        className={`px-6 py-3 rounded-xl text-white font-extrabold text-sm sm:text-base flex items-center gap-1.5 cursor-pointer transition-colors ${
                          isCurrentCorrect ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-primary hover:bg-primary-hover'
                        }`}
                      >
                        <span>{currentIndex + 1 >= questions.length ? 'Finalizar nivel' : 'Continuar'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center bg-surface rounded-2xl text-sm text-muted">
                Ejecuta el script <code>seed_questions_60.sql</code> en Supabase para cargar los retos de este módulo.
              </div>
            )}
          </div>

          {showGuide && (
            <aside className="fixed inset-x-0 bottom-0 z-30 max-h-[58vh] overflow-y-auto rounded-t-3xl bg-surface p-5 shadow-2xl lg:static lg:inset-auto lg:z-auto lg:col-span-5 lg:sticky lg:top-4 lg:max-h-[calc(100vh-4rem)] lg:rounded-3xl lg:shadow-sm space-y-3.5">
              <div className="flex items-start justify-between gap-2 pb-2.5">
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

              <div className="space-y-1.5">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted">
                  Pasos clave de resolución
                </p>
                <ul className="space-y-1.5 text-xs text-muted list-disc pl-4">
                  {guide.steps.map((tip, i) => (
                    <li key={i}>
                      <MathRenderer text={tip} />
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          )}
        </div>
      </main>
    </SidebarShell>
  );
}
