import { useEffect, useState } from 'react';
import { Target, Zap, CheckCircle2, Flame } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import SidebarShell from '../components/layout/SidebarShell';
import { getCachedViewData, setCachedViewData } from '../lib/viewCache';
import { getDataEpoch, subscribeAttemptFinished } from '../lib/attemptSync';

export default function Quests() {
  const { user, profile } = useAuth();
  const cacheKey = user ? `sigma_quests_${user.id}` : null;
  const cached = cacheKey ? getCachedViewData(cacheKey) : null;

  const [stats, setStats] = useState(cached?.stats || { total: 0, correct: 0 });

  useEffect(() => {
    const loadStats = async (force = false) => {
      if (!supabase || !user) return;
      const currentEpoch = `${getDataEpoch()}_${profile?.xp ?? 0}`;
      const existing = cacheKey ? getCachedViewData(cacheKey) : null;
      if (!force && existing && existing.epoch === currentEpoch) {
        setStats(existing.stats || { total: 0, correct: 0 });
        return;
      }

      const { data } = await supabase
        .from('student_progress')
        .select('is_correct')
        .eq('user_id', user.id);
      const rows = data || [];
      const nextStats = {
        total: rows.length,
        correct: rows.filter((r) => r.is_correct).length,
      };
      setStats(nextStats);
      if (cacheKey) {
        setCachedViewData(cacheKey, { epoch: currentEpoch, stats: nextStats });
      }
    };

    loadStats(false);
    const unsub = subscribeAttemptFinished(() => loadStats(true));
    return () => unsub();
  }, [user, profile?.xp]);

  const xp = profile?.xp ?? 0;

  const quests = [
    {
      id: 'q1',
      title: 'Gana 30 XP hoy',
      desc: 'Resuelve al menos 2 ítems correctamente en cualquier módulo.',
      current: Math.min(xp, 30),
      goal: 30,
      Icon: Zap,
      color: 'text-amber-500 bg-amber-500/15',
    },
    {
      id: 'q2',
      title: 'Completa 5 retos de entrenamiento',
      desc: 'Practica ejercicios de álgebra, geometría o estadística.',
      current: Math.min(stats.total, 5),
      goal: 5,
      Icon: Target,
      color: 'text-primary bg-primary-soft',
    },
    {
      id: 'q3',
      title: 'Consigue 3 respuestas exactas',
      desc: 'Demuestra dominio en las competencias Saber 11°.',
      current: Math.min(stats.correct, 3),
      goal: 3,
      Icon: Flame,
      color: 'text-emerald-500 bg-emerald-500/15',
    },
  ];

  return (
    <SidebarShell>
      <div className="h-[calc(100dvh-4.5rem)] md:h-auto overflow-y-auto md:overflow-visible max-w-3xl mx-auto px-3 sm:px-6 pt-5 pb-10 space-y-5">
        <div className="bg-surface rounded-2xl p-5">
          <h1 className="text-xl font-black">Desafíos Diarios</h1>
          <p className="text-xs text-muted mt-1">
            Cumple tus metas diarias de entrenamiento matemático.
          </p>
        </div>

        <div className="space-y-3 tabular-nums">
          {quests.map((q) => {
            const IconComp = q.Icon;
            const pct = Math.round((q.current / q.goal) * 100);
            const done = q.current >= q.goal;

            return (
              <div
                key={q.id}
                className="bg-surface rounded-2xl p-4 sm:p-5 flex items-center gap-4"
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${q.color}`}>
                  <IconComp className="w-6 h-6" />
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-extrabold">{q.title}</h2>
                    {done && <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />}
                  </div>
                  <p className="text-xs text-muted">{q.desc}</p>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2.5 bg-th-subtle rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all rounded-full"
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      />
                    </div>
                    <span className="text-xs font-extrabold text-muted">
                      {q.current}/{q.goal}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SidebarShell>
  );
}
