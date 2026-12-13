import { useEffect, useState } from 'react';
import { Trophy, Medal } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import SidebarShell from '../components/layout/SidebarShell';

export default function Leagues() {
  const { user } = useAuth();
  const [ranking, setRanking] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadRanking = async () => {
      if (!supabase) {
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from('profiles')
        .select('id, full_name, institution, grade, xp')
        .order('xp', { ascending: false })
        .limit(30);
      setRanking(data || []);
      setLoading(false);
    };
    loadRanking();
  }, []);

  return (
    <SidebarShell>
      <main className="max-w-3xl mx-auto px-3 sm:px-6 pt-5 pb-10 space-y-5">
        <div className="bg-surface border border-border rounded-2xl p-5 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
            <Trophy className="w-8 h-8" />
          </div>
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-500">
              División Saber 11°
            </span>
            <h1 className="text-xl font-black">Clasificación General</h1>
            <p className="text-xs text-muted">
              Compite sanamente acumulando XP en los módulos de matemáticas.
            </p>
          </div>
        </div>

        <div className="bg-surface border border-border rounded-2xl overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-xs text-muted">Cargando posiciones...</div>
          ) : ranking.length === 0 ? (
            <div className="p-8 text-center text-xs text-muted">Aún no hay puntajes registrados.</div>
          ) : (
            <div className="divide-y divide-border tabular-nums">
              {ranking.map((row, idx) => {
                const isMe = row.id === user?.id;
                return (
                  <div
                    key={row.id}
                    className={`px-4 py-3 flex items-center justify-between gap-3 ${
                      isMe ? 'bg-primary-soft/60' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 text-center font-black text-sm text-muted">
                        {idx < 3 ? (
                          <Medal
                            className={`w-5 h-5 mx-auto ${
                              idx === 0
                                ? 'text-amber-400'
                                : idx === 1
                                ? 'text-slate-400'
                                : 'text-amber-700'
                            }`}
                          />
                        ) : (
                          idx + 1
                        )}
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-primary text-white font-bold flex items-center justify-center uppercase shrink-0">
                        {(row.full_name || 'E').charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-extrabold truncate">
                          {row.full_name} {isMe && <span className="text-primary">(Tú)</span>}
                        </p>
                        <p className="text-[11px] text-muted truncate">
                          {row.institution} · {row.grade}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs sm:text-sm font-black text-primary shrink-0">
                      {row.xp} XP
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </SidebarShell>
  );
}
