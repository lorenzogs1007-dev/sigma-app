import { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  X,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  BookOpen,
  Compass,
  Clock,
  BrainCircuit,
  Trophy,
  RotateCcw,
  AlertTriangle,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { MODULE_GUIDES, pickRandomAutonomyQuestion } from '../data/autonomyTemplates';
import { playSuccessSound, playErrorSound, playLevelCompleteSound } from '../lib/soundEffects';
import SidebarShell from '../components/layout/SidebarShell';
import MathRenderer from '../components/math/MathRenderer';
import CustomVisualRenderer from '../components/math/CustomVisualRenderer';

export default function ModuleView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const moduleId = Number(id);
  const { user, profile, refreshProfile } = useAuth();

  const [moduleInfo, setModuleInfo] = useState(null);
  const [allVariantsByGroup, setAllVariantsByGroup] = useState({});
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState('');
  const [numericAnswer, setNumericAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isRetry, setIsRetry] = useState(false);
  const [usedGuide, setUsedGuide] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [loading, setLoading] = useState(true);

  const [passingThreshold, setPassingThreshold] = useState(80);
  const [levelCompleted, setLevelCompleted] = useState(false);
  const [sessionCorrectFirstTry, setSessionCorrectFirstTry] = useState(0);
  const [sessionTotalUnique, setSessionTotalUnique] = useState(0);
  const [dockAnimKey, setDockAnimKey] = useState(0);

  // Registro detallado del intento actual (se guarda al completar o al salir tras responder >= 1 ítem)
  const attemptAnswersRef = useRef([]);
  const attemptSavedRef = useRef(false);
  const attemptNumberRef = useRef(1);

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

  const buildSessionDeck = (rawQuestions) => {
    const groups = {};
    (rawQuestions || []).forEach((q) => {
      const grpKey = q.variant_group && q.variant_group.trim() ? q.variant_group.trim() : q.id;
      if (!groups[grpKey]) groups[grpKey] = [];
      groups[grpKey].push(q);
    });

    const selectedDeck = Object.values(groups)
      .map((variants) => variants[Math.floor(Math.random() * variants.length)])
      .sort((a, b) => (a.difficulty || 1) - (b.difficulty || 1));

    return { groups, selectedDeck };
  };

  useEffect(() => {
    const loadModule = async () => {
      setLoading(true);
      if (!supabase) return;
      const [{ data: mod }, { data: qs }, { data: thresholdSetting }, { data: prevAttempts }] =
        await Promise.all([
          supabase.from('modules').select('*').eq('id', moduleId).single(),
          supabase
            .from('questions')
            .select('*')
            .eq('module_id', moduleId)
            .order('difficulty', { ascending: true })
            .order('created_at', { ascending: true }),
          supabase.from('app_settings').select('value').eq('key', 'passing_threshold').maybeSingle(),
          user
            ? supabase
                .from('challenge_attempts')
                .select('id')
                .eq('user_id', user.id)
                .eq('module_id', moduleId)
            : Promise.resolve({ data: [] }),
        ]);

      if (thresholdSetting?.value?.percent) {
        setPassingThreshold(Number(thresholdSetting.value.percent));
      }

      attemptNumberRef.current = (prevAttempts?.length || 0) + 1;
      attemptAnswersRef.current = [];
      attemptSavedRef.current = false;

      const { groups, selectedDeck } = buildSessionDeck(qs || []);

      setModuleInfo(mod);
      setAllVariantsByGroup(groups);
      setQuestions(selectedDeck);
      setCurrentIndex(0);
      setSelected('');
      setNumericAnswer('');
      setSubmitted(false);
      setIsRetry(false);
      setUsedGuide(false);
      setShowGuide(false);
      setLevelCompleted(false);
      setSessionCorrectFirstTry(0);
      setSessionTotalUnique(0);
      setAutonomyCard(null);
      setAutonomySelected('');
      setUsedAutonomyIds([]);
      questionStartRef.current = Date.now();
      setElapsedSec(0);
      setLoading(false);
    };

    loadModule();
  }, [moduleId, user]);

  const currentQuestion = questions[currentIndex];
  const hasMultipleChoice = Array.isArray(currentQuestion?.options) && currentQuestion.options.length > 0;
  const hasVisualResource =
    Boolean(currentQuestion?.visual_type) && currentQuestion.visual_type !== 'none';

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

  const persistAttemptSnapshot = async (statusLabel = 'completed') => {
    if (!supabase || !user || attemptSavedRef.current) return;
    const details = attemptAnswersRef.current;
    if (!details || details.length === 0) return;

    attemptSavedRef.current = true;
    const firstDetails = details.filter((d) => !d.isRetry);
    const totalCount = firstDetails.length > 0 ? firstDetails.length : details.length;
    const correctCount =
      firstDetails.length > 0
        ? firstDetails.filter((d) => d.isCorrect).length
        : details.filter((d) => d.isCorrect).length;
    const scorePct = totalCount > 0 ? Number(((correctCount / totalCount) * 100).toFixed(1)) : 0;
    const passed = scorePct >= passingThreshold;

    await supabase.from('challenge_attempts').insert({
      user_id: user.id,
      module_id: moduleId,
      attempt_number: attemptNumberRef.current,
      status: statusLabel,
      correct_count: correctCount,
      total_count: totalCount,
      score_pct: scorePct,
      passed,
      answers_detail: details,
    });
  };

  const handleExitToRoute = async () => {
    // Si el estudiante respondió al menos 1 pregunta y se sale antes de terminar, guardar el intento como 'exited'
    if (attemptAnswersRef.current.length > 0 && !attemptSavedRef.current) {
      await persistAttemptSnapshot('exited');
    }
    navigate('/');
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
    const chosenOptionObj = hasMultipleChoice
      ? currentQuestion.options.find((o) => o.id === selected)
      : null;

    attemptAnswersRef.current.push({
      questionId: currentQuestion.id,
      variantGroup: currentQuestion.variant_group || '',
      variantLabel: currentQuestion.variant_label || 'A',
      prompt: currentQuestion.prompt_latex,
      selectedOption: chosenVal,
      selectedText: chosenOptionObj ? `${chosenVal}: ${chosenOptionObj.text}` : chosenVal,
      correctOption: currentQuestion.correct_option,
      isCorrect,
      isRetry,
      timeSpentSeconds: spentSeconds,
    });

    if (soundEnabled) {
      if (isCorrect) playSuccessSound();
      else playErrorSound();
    }

    if (!isRetry) {
      setSessionTotalUnique((t) => t + 1);
      if (isCorrect) setSessionCorrectFirstTry((c) => c + 1);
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
    const grpKey = currentQuestion?.variant_group;
    if (grpKey && allVariantsByGroup[grpKey]?.length > 1) {
      const alternates = allVariantsByGroup[grpKey].filter((v) => v.id !== currentQuestion.id);
      if (alternates.length > 0) {
        const nextVar = alternates[Math.floor(Math.random() * alternates.length)];
        setQuestions((prev) => prev.map((item, i) => (i === currentIndex ? nextVar : item)));
      }
    }

    setSubmitted(false);
    setIsRetry(true);
    setSelected('');
    setNumericAnswer('');
    questionStartRef.current = Date.now();
    setElapsedSec(0);
  };

  const finishChallenge = async () => {
    setLevelCompleted(true);
    if (soundEnabled) playLevelCompleteSound();
    await persistAttemptSnapshot('completed');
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
      finishChallenge();
    }
  };

  const handleNextStep = () => {
    if (currentIndex + 1 >= questions.length) {
      finishChallenge();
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
    attemptNumberRef.current += 1;
    attemptAnswersRef.current = [];
    attemptSavedRef.current = false;

    const allQs = Object.values(allVariantsByGroup).flat();
    const { selectedDeck } = buildSessionDeck(allQs);
    setQuestions(selectedDeck);
    setCurrentIndex(0);
    setSelected('');
    setNumericAnswer('');
    setSubmitted(false);
    setIsRetry(false);
    setLevelCompleted(false);
    setSessionCorrectFirstTry(0);
    setSessionTotalUnique(0);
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

  const achievedPct =
    sessionTotalUnique > 0 ? Math.round((sessionCorrectFirstTry / sessionTotalUnique) * 100) : 0;
  const passedRequirement = achievedPct >= passingThreshold;

  return (
    <SidebarShell hideMobileNav>
      <div className="h-[100dvh] overflow-y-auto flex flex-col justify-between pb-28">
        <main
          className={`${
            showGuide ? 'max-w-6xl' : 'max-w-3xl'
          } w-full flex-1 flex flex-col mx-auto px-3 sm:px-6 pt-3 transition-all duration-200`}
        >
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleExitToRoute}
              aria-label="Salir a la ruta"
              title="Guardar avance y volver a la ruta"
              className="p-2 rounded-xl text-muted hover:text-text hover:bg-surface transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex-1 h-3.5 bg-surface rounded-full overflow-hidden p-0.5">
              <div
                className="h-full bg-primary rounded-full transition-all duration-300"
                style={{ width: `${levelCompleted ? 100 : progressPct}%` }}
              />
            </div>

            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              title={soundEnabled ? 'Silenciar efectos' : 'Activar sonidos'}
              aria-label={soundEnabled ? 'Silenciar efectos' : 'Activar sonidos'}
              className="p-2 rounded-xl bg-surface text-muted hover:text-primary transition-colors cursor-pointer shrink-0"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-primary" /> : <VolumeX className="w-4 h-4" />}
            </button>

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

          <div
            className={`flex-1 flex flex-col ${
              showGuide ? 'lg:grid lg:grid-cols-12' : ''
            } gap-5 pt-2`}
          >
            <div className={`${showGuide ? 'lg:col-span-7' : ''} flex-1 flex flex-col`}>
              {moduleInfo && !levelCompleted && (
                <div className="flex items-center justify-between gap-2 px-1 pb-2 shrink-0">
                  <h1 className="text-xs font-black text-muted uppercase tracking-wider truncate">
                    {moduleInfo.title}
                    {currentQuestion?.variant_group
                      ? ` · ${currentQuestion.variant_group} (${currentQuestion.variant_label || 'A'})`
                      : ''}
                  </h1>
                  {currentQuestion && (
                    <span className="text-[11px] font-bold text-muted tabular-nums shrink-0">
                      {currentIndex + 1}/{questions.length}
                    </span>
                  )}
                </div>
              )}

              {loading ? (
                <div className="flex-1 rounded-2xl bg-surface animate-pulse" />
              ) : levelCompleted ? (
                <div className="my-auto anim-success bg-surface rounded-3xl p-7 sm:p-9 text-center space-y-5 shadow-sm">
                  <div
                    className={`w-20 h-20 rounded-3xl flex items-center justify-center mx-auto ${
                      passedRequirement
                        ? 'bg-emerald-500/15 text-emerald-500'
                        : 'bg-amber-500/15 text-amber-500'
                    }`}
                  >
                    {passedRequirement ? (
                      <Trophy className="w-10 h-10" />
                    ) : (
                      <AlertTriangle className="w-10 h-10" />
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <span
                      className={`text-xs font-black uppercase tracking-wider ${
                        passedRequirement ? 'text-emerald-500' : 'text-amber-500'
                      }`}
                    >
                      {passedRequirement
                        ? `¡Reto Superado! (${achievedPct}% sin repetición · Intento #${attemptNumberRef.current} guardado)`
                        : `Meta requerida para avanzar: ${passingThreshold}% sin repetición (Intento #${attemptNumberRef.current} guardado)`}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                      {moduleInfo?.title || 'Reto finalizado'}
                    </h2>
                    <p className="text-sm text-muted max-w-md mx-auto">
                      Obtuviste{' '}
                      <strong className="text-text">
                        {sessionCorrectFirstTry}/{sessionTotalUnique} ({achievedPct}%)
                      </strong>{' '}
                      aciertos al primer intento (requisito por reto: {passingThreshold}%).
                    </p>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleRestartLevel}
                      className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-th-subtle hover:bg-primary-soft text-text font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Nuevo intento con otras variantes</span>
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
                <div className="my-auto anim-success bg-surface rounded-3xl p-5 sm:p-6 space-y-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-primary text-xs font-black uppercase tracking-wider">
                      <BrainCircuit className="w-4 h-4" />
                      <span>Aprendizaje Autónomo</span>
                    </span>
                    <span className="text-[11px] font-bold text-muted uppercase">
                      {autonomyCard.dimension.replace('_', ' ')}
                    </span>
                  </div>

                  <h2 className="text-lg sm:text-xl font-extrabold leading-snug text-center">
                    <MathRenderer text={autonomyCard.prompt} />
                  </h2>

                  <div className="flex flex-wrap justify-center gap-2.5 pt-2">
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
                <div className="flex-1 flex flex-col justify-between gap-3">
                  <div className="flex-1 flex flex-col justify-center gap-3 my-auto">
                    <div className="bg-surface rounded-3xl p-5 sm:p-6 shadow-sm flex items-center justify-center">
                      <div className="text-lg sm:text-xl leading-snug font-bold text-center max-w-2xl">
                        <MathRenderer text={currentQuestion.prompt_latex} />
                      </div>
                    </div>

                    {hasVisualResource && (
                      <div className="bg-surface rounded-3xl p-3 sm:p-4 shadow-sm flex flex-col items-center justify-center">
                        <div className="w-full">
                          <CustomVisualRenderer
                            type={currentQuestion.visual_type}
                            payload={currentQuestion.visual_payload}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-auto pt-1 shrink-0">
                    {hasMultipleChoice ? (
                      <div
                        className={
                          areShortOptions
                            ? 'flex flex-wrap justify-center gap-2.5'
                            : 'grid grid-cols-1 sm:grid-cols-2 gap-2.5'
                        }
                      >
                        {currentQuestion.options.map((opt) => {
                          const isSelected = selected === opt.id;
                          const isRight = opt.id === currentQuestion.correct_option;

                          let optionStyle = 'bg-surface hover:bg-th-subtle text-text shadow-xs';
                          if (submitted) {
                            if (isRight) {
                              optionStyle =
                                'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500';
                            } else if (isSelected && !isRight) {
                              optionStyle =
                                'bg-rose-500/20 text-rose-700 dark:text-rose-300 ring-1 ring-rose-500';
                            }
                          } else if (isSelected) {
                            optionStyle = 'bg-primary-soft text-primary ring-1 ring-primary';
                          }

                          return (
                            <button
                              key={opt.id}
                              type="button"
                              disabled={submitted}
                              onClick={() => setSelected(opt.id)}
                              className={`${
                                areShortOptions ? 'w-auto px-4 py-3' : 'w-full px-4 py-3'
                              } text-left rounded-2xl transition-all flex items-center gap-3 cursor-pointer ${optionStyle}`}
                            >
                              <span className="w-7 h-7 rounded-xl bg-bg font-black text-xs flex items-center justify-center shrink-0">
                                {opt.id}
                              </span>
                              <span className="text-sm sm:text-base font-semibold leading-snug">
                                <MathRenderer text={opt.text} />
                              </span>
                              {submitted && isRight && (
                                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 ml-1" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="bg-surface rounded-2xl p-4 flex flex-col items-center space-y-2">
                        <label className="text-xs font-bold text-muted text-center">
                          Escribe el valor numérico exacto:
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          disabled={submitted}
                          value={numericAnswer}
                          onChange={(e) => setNumericAnswer(e.target.value)}
                          placeholder="Ej: 12000"
                          className="w-full max-w-xs px-4 py-2.5 rounded-xl bg-bg focus:outline-none focus:ring-2 focus:ring-primary text-lg font-extrabold text-center tabular-nums"
                        />
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="my-auto p-6 text-center bg-surface rounded-2xl text-sm text-muted">
                  Este reto aún no tiene preguntas cargadas en Supabase.
                </div>
              )}
            </div>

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

        {!loading && !levelCompleted && !autonomyCard && currentQuestion && (
          <div
            key={dockAnimKey}
            className={`fixed bottom-0 inset-x-0 z-30 border-t transition-colors ${
              !submitted
                ? 'bg-surface border-border'
                : isCurrentCorrect
                ? 'anim-success bg-emerald-600 border-emerald-500 text-white'
                : 'anim-error bg-rose-600 border-rose-500 text-white'
            }`}
          >
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3 space-y-2">
              {!submitted ? (
                <button
                  type="button"
                  disabled={!canVerify}
                  onClick={handleVerify}
                  className="w-full py-3.5 px-6 rounded-2xl bg-primary hover:bg-primary-hover text-white font-black text-sm uppercase tracking-wider disabled:opacity-40 cursor-pointer transition-colors"
                >
                  Comprobar
                </button>
              ) : isCurrentCorrect ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2 className="w-6 h-6 text-white shrink-0" />
                    <div className="min-w-0">
                      <p className="font-black text-sm sm:text-base">¡Excelente! (+15 XP)</p>
                      {currentQuestion.explanation_latex && (
                        <p className="text-xs text-white/90 line-clamp-1">
                          <MathRenderer text={currentQuestion.explanation_latex} />
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="w-full sm:w-auto py-3 px-6 rounded-2xl bg-white text-emerald-700 hover:bg-emerald-50 font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm cursor-pointer shrink-0"
                  >
                    <span>
                      {currentIndex + 1 >= questions.length
                        ? 'Excelente · Finalizar'
                        : 'Excelente · Continuar'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <Sparkles className="w-6 h-6 text-white shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="font-black text-sm">
                        Solución correcta: {currentQuestion.correct_option}
                      </p>
                      {currentQuestion.explanation_latex && (
                        <p className="text-xs text-white/95 line-clamp-2 mt-0.5">
                          <MathRenderer text={currentQuestion.explanation_latex} />
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 w-full sm:w-auto shrink-0">
                    <button
                      type="button"
                      onClick={handleRetrySame}
                      className="py-3 px-4 rounded-2xl bg-black/25 hover:bg-black/35 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reintentar</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="py-3 px-4 rounded-2xl bg-white text-rose-700 hover:bg-rose-50 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      <span>{currentIndex + 1 >= questions.length ? 'Finalizar' : 'Continuar'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </SidebarShell>
  );
}
