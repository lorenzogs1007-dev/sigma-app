import { useEffect, useState } from 'react';
import { Trophy, Medal } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import SidebarShell from '../components/layout/SidebarShell';
import { getCachedViewData, setCachedViewData } from '../lib/viewCache';
import { getDataEpoch, subscribeAttemptFinished } from '../lib/attemptSync';

export default function Leagues() {
  const { user, profile } = useAuth();
  const cacheKey = user ? `sigma_leagues_${user.id}` : null;
  const cached = cacheKey ? getCachedViewData(cacheKey) : null;

  const [topThree, setTopThree] = useState(cached?.topThree || []);
  const [myRankRow, setMyRankRow] = useState(cached?.myRankRow || null);
  const [loading, setLoading] = useState(!cached);

  useEffect(() => {
    const loadRanking = async (force = false) => {
      if (!supabase || !user) {
        setLoading(false);
        return;
      }

      const currentEpoch = `${getDataEpoch()}_${profile?.xp ?? 0}`;
      const existing = cacheKey ? getCachedViewData(cacheKey) : null;
      if (!force && existing && existing.epoch === currentEpoch) {
        setTopThree(existing.topThree || []);
        setMyRankRow(existing.myRankRow || null);
        setLoading(false);
        return;
      }

      if (!existing) {
        setLoading(true);
      }

      const { data: rpcData, error: rpcError } = await supabase.rpc('get_leaderboard_summary');

      if (!rpcError && Array.isArray(rpcData) && rpcData.length > 0) {
        const sorted = [...rpcData].sort((a, b) => Number(a.rank_pos) - Number(b.rank_pos));
        const nextTop = sorted.slice(0, 3);
        const mine = sorted.find((r) => r.id === user?.id || r.is_me) || null;
        setTopThree(nextTop);
        setMyRankRow(mine);
        setLoading(false);
        if (cacheKey) {
          setCachedViewData(cacheKey, { epoch: currentEpoch, topThree: nextTop, myRankRow: mine });
        }
        return;
      }

      const { data } = await supabase
        .from('profiles')
        .select('id, full_name, institution, grade, xp')
        .order('xp', { ascending: false })
        .limit(50);

      const rows = data || [];
      const ranked = rows.map((r, idx) => ({ ...r, rank_pos: idx + 1 }));
      const nextTop = ranked.slice(0, 3);
      setTopThree(nextTop);

      let mine = null;
      const found = ranked.find((r) => r.id === user.id);
      if (found) {
        mine = found;
      } else {
        mine = {
          id: user.id,
          full_name: profile?.full_name || 'Mi Cuenta',
          institution: profile?.institution || '',
          grade: profile?.grade || '11°',
          xp: profile?.xp ?? 0,
          rank_pos: ranked.length + 1,
        };
      }
      setMyRankRow(mine);
      setLoading(false);

      if (cacheKey) {
        setCachedViewData(cacheKey, { epoch: currentEpoch, topThree: nextTop, myRankRow: mine });
      }
    };

    loadRanking(false);
    const unsub = subscribeAttemptFinished(() => loadRanking(true));
    return () => unsub();
  }, [user, profile?.xp]);

  const displayedRows = [...topThree];
  if (myRankRow && !displayedRows.some((r) => r.id === myRankRow.id)) {
    displayedRows.push({ ...myRankRow, isSeparatorAfter: false });
  }

  return (
    <SidebarShell>
      <div className="h-[calc(100dvh-4.5rem)] md:h-auto overflow-y-auto md:overflow-visible max-w-3xl mx-auto px-3 sm:px-6 pt-5 pb-10 space-y-5">
        <div className="bg-surface rounded-2xl p-5 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
            <Trophy className="w-8 h-8" />
          </div>
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-500">
              División Saber 11°
            </span>
            <h1 className="text-xl font-black">Clasificación General</h1>
            <p className="text-xs text-muted">
              Consulta los 3 primeros lugares y tu posición actual en la tabla.
            </p>
          </div>
        </div>

        <div className="bg-surface rounded-2xl overflow-hidden">
          {loading ? (
            <div className="p-4 space-y-3 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 rounded-xl bg-bg" />
              ))}
            </div>
          ) : displayedRows.length === 0 ? (
            <div className="p-8 text-center text-xs text-muted">Aún no hay puntajes registrados.</div>
          ) : (
            <div className="divide-y divide-border tabular-nums">
              {topThree.map((row, idx) => {
                const isMe = row.id === user?.id;
                return (
                  <div
                    key={row.id}
                    className={`px-4 py-3.5 flex items-center justify-between gap-3 ${
                      isMe ? 'bg-primary-soft/60' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 text-center font-black text-sm text-muted">
                        <Medal
                          className={`w-5 h-5 mx-auto ${
                            idx === 0
                              ? 'text-amber-400'
                              : idx === 1
                              ? 'text-slate-400'
                              : 'text-amber-700'
                          }`}
                        />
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

              {myRankRow && !topThree.some((r) => r.id === myRankRow.id) && (
                <>
                  <div className="px-4 py-1.5 bg-bg text-center text-[11px] font-bold text-muted">
                    Tu posición en la clasificación
                  </div>
                  <div className="px-4 py-3.5 flex items-center justify-between gap-3 bg-primary-soft/60">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 text-center font-black text-xs px-1.5 py-0.5 rounded-lg bg-primary text-white">
                        #{myRankRow.rank_pos}
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-primary text-white font-bold flex items-center justify-center uppercase shrink-0">
                        {(myRankRow.full_name || 'T').charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-extrabold truncate">
                          {myRankRow.full_name} <span className="text-primary">(Tú)</span>
                        </p>
                        <p className="text-[11px] text-muted truncate">
                          {myRankRow.institution} · {myRankRow.grade}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs sm:text-sm font-black text-primary shrink-0">
                      {myRankRow.xp} XP
                    </span>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </SidebarShell>
  );
}
