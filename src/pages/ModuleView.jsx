import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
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

  // Cronómetro real de tiempo invertido por ítem
  const questionStartRef = useRef(Date.now());
  const [elapsedSec, setElapsedSec] = useState(0);

  // Paso aleatorio de Aprendizaje Autónomo intercalado entre retos
  const [autonomyCard, setAutonomyCard] = useState(null);
  const [autonomySelected, setAutonomySelected] = useState('');
  const [usedAutonomyIds, setUsedAutonomyIds] = useState([]);

  const guide = MODULE_GUIDES[moduleId] || MODULE_GUIDES[1];

  useEffect(() => {
    const interval = setInterval(() => {
      if (!submitted && !autonomyCard) {
        setElapsedSec(Math.floor((Date.now() - questionStartRef.current) / 1000));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [submitted, autonomyCard]);

  useEffect(() => {
    const loadModule = async () => {
      setLoading(true);
      if (!supabase) return;
      const [{ data: mod }, { data: qs }] = await Promise.all([
        supabase.from('modules').select('*').eq('id', moduleId).single(),
        supabase.from('questions').select('*').eq('module_id', moduleId).order('difficulty').order('created_at'),
      ]);

      setModuleInfo(mod);
      setQuestions(qs || []);
      setCurrentIndex(0);
      setSelected('');
      setNumericAnswer('');
      setSubmitted(false);
      setIsRetry(false);
      setUsedGuide(false);
      setShowGuide(false);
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

    const isCorrect = checkAnswerIsCorrect();
    const chosenVal = hasMultipleChoice ? selected : numericAnswer.trim();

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
    setCurrentIndex((prev) => (prev + 1 < questions.length ? prev + 1 : 0));
  };

  const handleNextStep = () => {
    const shouldTriggerAutonomy = Math.random() < 0.5;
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
    }, 450);
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const isCurrentCorrect = submitted && checkAnswerIsCorrect();

  return (
    <SidebarShell>
      <main
        className={`${
          showGuide ? 'max-w-6xl' : 'max-w-3xl'
        } mx-auto px-3 sm:px-6 pt-5 pb-12 space-y-4 transition-all duration-200`}
      >
        {/* Barra superior del reto con cronómetro y botón Guía Teórica */}
        <div className="flex items-center justify-between gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-muted hover:text-text"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver a mi ruta
          </Link>

          <div className="flex items-center gap-2 tabular-nums">
            <span
              title="Tiempo invertido en este reto"
              className="text-xs font-bold px-2.5 py-1.5 rounded-xl bg-surface border border-border text-muted flex items-center gap-1"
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
              className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors ${
                showGuide
                  ? 'bg-primary text-white border-primary'
                  : 'bg-primary-soft text-primary border-primary/25 hover:bg-primary/15'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{showGuide ? 'Cerrar Libro Guía' : 'Guía Teórica'}</span>
            </button>

            {questions.length > 0 && (
              <span className="text-xs font-bold px-2.5 py-1.5 rounded-xl bg-surface border border-border">
                {currentIndex + 1} / {questions.length}
              </span>
            )}
          </div>
        </div>

        {/* Vista dividida: Reto a la izquierda + Libro Teórico lateral a la derecha (sin desplazar la pregunta hacia abajo) */}
        <div className={`grid grid-cols-1 ${showGuide ? 'lg:grid-cols-12' : ''} gap-5 items-start`}>
          {/* COLUMNA PRINCIPAL DEL RETO */}
          <div className={`${showGuide ? 'lg:col-span-7' : ''} space-y-4`}>
            {moduleInfo && (
              <div className="bg-surface border border-border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-black text-primary uppercase tracking-wider">
                    {moduleInfo.code} · {currentQuestion?.competency || moduleInfo.competency}
                  </span>
                  <h1 className="text-base sm:text-lg font-black mt-0.5">{moduleInfo.title}</h1>
                </div>
                {currentQuestion && (
                  <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-th-subtle text-muted self-start sm:self-center">
                    Nivel {currentQuestion.difficulty === 3 ? '3 · Justificar' : currentQuestion.difficulty === 2 ? '2 · Aplicar' : '1 · Reconocer'}
                  </span>
                )}
              </div>
            )}

            {loading ? (
              <div className="h-64 rounded-2xl bg-surface border border-border animate-pulse" />
            ) : autonomyCard ? (
              <div className="bg-surface border border-primary/35 rounded-3xl p-6 space-y-4 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-primary text-xs font-black uppercase tracking-wider">
                    <BrainCircuit className="w-4 h-4" />
                    <span>Pausa de Reflexión · Aprendizaje Autónomo</span>
                  </span>
                  <span className="text-[11px] font-bold text-muted uppercase">
                    {autonomyCard.dimension.replace('_', ' ')}
                  </span>
                </div>

                <h2 className="text-base sm:text-lg font-extrabold">{autonomyCard.prompt}</h2>
                <p className="text-xs text-muted">
                  {autonomyCard.visual?.context || 'Selecciona la opción que mejor refleje tu decisión:'}
                </p>

                <div className="grid gap-2.5 pt-1">
                  {autonomyCard.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleAnswerAutonomy(opt)}
                      className={`w-full text-left p-3.5 rounded-2xl border transition-colors font-bold text-xs sm:text-sm flex items-center justify-between ${
                        autonomySelected === opt.id
                          ? 'border-primary bg-primary text-white'
                          : 'border-border hover:border-primary/50 bg-bg hover:bg-primary-soft/40'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            ) : currentQuestion ? (
              <div className="bg-surface border border-border rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
                <div className="text-sm sm:text-base leading-relaxed font-semibold">
                  <MathRenderer text={currentQuestion.prompt_latex} />
                </div>

                {currentQuestion.visual_type === 'svg_geometry' && (
                  <GeometrySvg payload={currentQuestion.visual_payload} />
                )}
                {(currentQuestion.visual_type === 'svg_stats' || currentQuestion.visual_type === 'table') && (
                  <StatsVisual type={currentQuestion.visual_type} payload={currentQuestion.visual_payload} />
                )}

                {hasMultipleChoice ? (
                  <div className="space-y-2.5 pt-2">
                    {currentQuestion.options.map((opt) => {
                      const isSelected = selected === opt.id;
                      const isRight = opt.id === currentQuestion.correct_option;

                      let borderStyle = 'border-border hover:border-primary/50 bg-bg';
                      if (submitted) {
                        if (isRight) borderStyle = 'border-emerald-500/70 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
                        else if (isSelected && !isRight) borderStyle = 'border-red-500/70 bg-red-500/10 text-red-600';
                      } else if (isSelected) {
                        borderStyle = 'border-primary/70 bg-primary-soft';
                      }

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={submitted}
                          onClick={() => setSelected(opt.id)}
                          className={`w-full text-left p-3.5 rounded-2xl border transition-colors flex items-center justify-between gap-3 ${borderStyle}`}
                        >
                          <div className="flex items-center gap-3 text-sm">
                            <span className="w-7 h-7 rounded-xl bg-surface border border-border font-extrabold text-xs flex items-center justify-center shrink-0">
                              {opt.id}
                            </span>
                            <MathRenderer text={opt.text} />
                          </div>
                          {submitted && isRight && <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />}
                          {submitted && isSelected && !isRight && <XCircle className="w-5 h-5 text-red-500 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="pt-2 space-y-2">
                    <label className="block text-xs font-bold text-muted">
                      Escribe el valor numérico exacto (sin puntos de mil ni unidades):
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      disabled={submitted}
                      value={numericAnswer}
                      onChange={(e) => setNumericAnswer(e.target.value)}
                      placeholder="Ej: 12000"
                      className="w-full sm:max-w-xs px-4 py-3 rounded-2xl bg-bg border border-border focus:border-primary focus:outline-none text-base font-extrabold tabular-nums"
                    />
                    {submitted && (
                      <p className={`text-xs font-extrabold ${isCurrentCorrect ? 'text-emerald-500' : 'text-red-500'}`}>
                        {isCurrentCorrect
                          ? `¡Exacto! La respuesta es ${currentQuestion.correct_option}.`
                          : `Respuesta esperada: ${currentQuestion.correct_option}.`}
                      </p>
                    )}
                  </div>
                )}

                {submitted && currentQuestion.explanation_latex && (
                  <div className="p-4 rounded-2xl bg-th-subtle border border-border text-xs sm:text-sm space-y-1">
                    <p className="font-extrabold text-primary flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      Orientación y justificación:
                    </p>
                    <MathRenderer text={currentQuestion.explanation_latex} />
                  </div>
                )}

                <div className="pt-3 flex items-center justify-between gap-3">
                  {submitted && !isCurrentCorrect && (
                    <button
                      type="button"
                      onClick={handleRetrySame}
                      className="px-4 py-2.5 rounded-xl border border-primary/50 text-primary font-extrabold text-xs hover:bg-primary-soft transition-colors"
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
                        className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-extrabold text-sm disabled:opacity-40 transition-colors"
                      >
                        Comprobar respuesta
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-extrabold text-sm flex items-center gap-1.5 transition-colors"
                      >
                        <span>Continuar</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center bg-surface border border-border rounded-2xl text-sm text-muted">
                Ejecuta el script <code>seed_questions_60.sql</code> en Supabase para cargar los retos de este módulo.
              </div>
            )}
          </div>

          {/* PANEL LATERAL TIPO LIBRO ABIERTO (Sticky en escritorio, Drawer fijo inferior en móvil) */}
          {showGuide && (
            <aside className="fixed inset-x-0 bottom-16 z-30 max-h-[52vh] overflow-y-auto rounded-t-3xl border-t border-border bg-surface p-5 shadow-2xl lg:static lg:inset-auto lg:z-auto lg:col-span-5 lg:sticky lg:top-4 lg:max-h-[calc(100vh-5rem)] lg:rounded-3xl lg:border lg:shadow-sm space-y-3.5">
              <div className="flex items-start justify-between gap-2 border-b border-border pb-2.5">
                <div className="flex items-center gap-2 text-primary font-extrabold text-xs sm:text-sm">
                  <Compass className="w-4 h-4 shrink-0" />
                  <h2>{guide.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Cerrar guía"
                  className="p-1 rounded-lg hover:bg-th-subtle text-muted"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs leading-relaxed text-text">
                <MathRenderer text={guide.concept} />
              </p>

              <div className="p-3 rounded-xl bg-bg border border-border text-center overflow-x-auto text-xs">
                <MathRenderer text={`$$${guide.formula}$$`} />
              </div>

              <div className="p-3 rounded-xl bg-primary-soft/60 text-xs leading-relaxed text-text">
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
