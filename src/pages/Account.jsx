import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  UserCircle2,
  KeyRound,
  Save,
  CheckCircle2,
  AlertCircle,
  Award,
  BarChart2,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import SidebarShell from '../components/layout/SidebarShell';
import { getCachedViewData, setCachedViewData } from '../lib/viewCache';
import { getDataEpoch, subscribeAttemptFinished } from '../lib/attemptSync';

export default function Account() {
  const { user, profile, refreshProfile, updatePassword, signOut } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') === 'seguridad' ? 'seguridad' : 'perfil';

  const [fullName, setFullName] = useState('');
  const [institution, setInstitution] = useState('');
  const [grade, setGrade] = useState('11°');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPwd, setSavingPwd] = useState(false);
  const [pwdMsg, setPwdMsg] = useState({ type: '', text: '' });

  const cacheKey = user ? `sigma_account_history_${user.id}` : null;
  const cachedHistory = cacheKey ? getCachedViewData(cacheKey) : null;
  const [history, setHistory] = useState(cachedHistory?.history || []);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setInstitution(profile.institution || '');
      setGrade(profile.grade || '11°');
    }
  }, [profile]);

  useEffect(() => {
    const loadHistory = async (force = false) => {
      if (!supabase || !user) return;
      const currentEpoch = `${getDataEpoch()}_${profile?.xp ?? 0}`;
      const existing = cacheKey ? getCachedViewData(cacheKey) : null;
      if (!force && existing && existing.epoch === currentEpoch) {
        setHistory(existing.history || []);
        return;
      }

      const { data } = await supabase
        .from('student_progress')
        .select('id, module_id, selected_option, is_correct, answered_at')
        .eq('user_id', user.id)
        .order('answered_at', { ascending: false })
        .limit(15);
      const nextHistory = data || [];
      setHistory(nextHistory);
      if (cacheKey) {
        setCachedViewData(cacheKey, { epoch: currentEpoch, history: nextHistory });
      }
    };
    loadHistory(false);
    const unsub = subscribeAttemptFinished(() => loadHistory(true));
    return () => unsub();
  }, [user, profile?.xp]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!supabase || !user) return;
    setSavingProfile(true);
    setProfileMsg({ type: '', text: '' });

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim(),
        institution: institution.trim(),
        grade,
      })
      .eq('id', user.id);

    setSavingProfile(false);
    if (error) {
      setProfileMsg({ type: 'error', text: error.message });
    } else {
      await refreshProfile();
      setProfileMsg({ type: 'ok', text: 'Datos de tu cuenta actualizados correctamente.' });
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdMsg({ type: '', text: '' });
    if (newPassword.length < 6) {
      setPwdMsg({ type: 'error', text: 'La nueva contraseña debe tener al menos 6 caracteres.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdMsg({ type: 'error', text: 'Las contraseñas no coinciden.' });
      return;
    }

    setSavingPwd(true);
    try {
      await updatePassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      setPwdMsg({ type: 'ok', text: 'Contraseña actualizada exitosamente.' });
    } catch (err) {
      setPwdMsg({ type: 'error', text: err?.message || 'Error al actualizar contraseña.' });
    } finally {
      setSavingPwd(false);
    }
  };

  const roleBadge =
    profile?.role === 'admin'
      ? 'Administrador'
      : profile?.role === 'teacher'
      ? 'Docente'
      : 'Estudiante';

  return (
    <SidebarShell>
      <main className="max-w-4xl mx-auto px-3 sm:px-6 pt-5 pb-10 space-y-5">
        <div className="bg-surface border border-border rounded-3xl overflow-hidden shadow-xs">
          <div className="h-24 bg-gradient-to-r from-[#221942] via-[#4c2e85] to-primary relative flex items-center justify-center">
            <span className="text-4xl font-black text-[#ffd47b] select-none">Σ</span>
            <span className="absolute top-3 right-3 text-[11px] font-extrabold px-3 py-1 rounded-full bg-black/25 text-white backdrop-blur-xs">
              Rol: {roleBadge}
            </span>
          </div>

          <div className="relative z-10 px-5 pb-5 pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="-mt-10 w-16 h-16 rounded-2xl bg-primary border-4 border-surface text-white font-black text-2xl flex items-center justify-center uppercase shadow-md shrink-0">
                {(profile?.full_name || user?.email || 'S').charAt(0)}
              </div>
              <div>
                <h1 className="text-lg font-extrabold leading-tight text-text">
                  {profile?.full_name || 'Usuario SIGMA'}
                </h1>
                <p className="text-xs text-muted">{profile?.email || user?.email}</p>
                <p className="text-[11px] text-primary font-semibold mt-0.5">
                  {profile?.institution || 'Institución Educativa'} · Grado {profile?.grade || '11°'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 tabular-nums">
              <div className="px-3.5 py-2 rounded-xl bg-th-subtle border border-border text-center">
                <p className="text-[10px] text-muted uppercase font-bold">Puntaje XP</p>
                <p className="text-base font-black text-primary flex items-center justify-center gap-1">
                  <Award className="w-4 h-4" />
                  {profile?.xp ?? 0}
                </p>
              </div>
              <div className="px-3.5 py-2 rounded-xl bg-th-subtle border border-border text-center">
                <p className="text-[10px] text-muted uppercase font-bold">Actividad</p>
                <p className="text-base font-black flex items-center justify-center gap-1">
                  <BarChart2 className="w-4 h-4 text-emerald-500" />
                  {history.length} ítems
                </p>
              </div>
              <button
                type="button"
                onClick={signOut}
                className="px-3.5 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-500 text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Cerrar sesión</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-2 border-b border-border pb-2">
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
              activeTab === 'perfil'
                ? 'bg-primary text-white'
                : 'bg-surface border border-border text-muted hover:text-text'
            }`}
          >
            <UserCircle2 className="w-4 h-4" />
            Datos del Perfil
          </button>

          <button
            type="button"
            onClick={() => setSearchParams({ tab: 'seguridad' })}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
              activeTab === 'seguridad'
                ? 'bg-primary text-white'
                : 'bg-surface border border-border text-muted hover:text-text'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            Seguridad y Contraseña
          </button>
        </div>

        {activeTab === 'perfil' ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <form
              onSubmit={handleSaveProfile}
              className="md:col-span-7 bg-surface border border-border rounded-2xl p-5 space-y-3.5 text-xs"
            >
              <h2 className="text-sm font-extrabold">Información Académica</h2>

              {profileMsg.text && (
                <div
                  className={`p-2.5 rounded-xl flex items-center gap-2 font-semibold ${
                    profileMsg.type === 'ok'
                      ? 'bg-emerald-500/10 text-emerald-600'
                      : 'bg-red-500/10 text-red-500'
                  }`}
                >
                  {profileMsg.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  <span>{profileMsg.text}</span>
                </div>
              )}

              <div>
                <label className="block font-bold mb-1">Nombre completo</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="col-span-2">
                  <label className="block font-bold mb-1">Institución educativa</label>
                  <input
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Grado</label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-bg border border-border text-sm"
                  >
                    <option value="10°">10°</option>
                    <option value="11°">11°</option>
                    <option value="Docente">Docente</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                {savingProfile ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </form>

            <div className="md:col-span-5 bg-surface border border-border rounded-2xl p-5 space-y-3 text-xs">
              <h2 className="text-sm font-extrabold">Últimas respuestas registradas</h2>
              {history.length === 0 ? (
                <p className="text-muted py-4">Aún no has resuelto ítems evaluables en la base de datos.</p>
              ) : (
                <ul className="divide-y divide-border tabular-nums">
                  {history.map((item) => (
                    <li key={item.id} className="py-2 flex items-center justify-between">
                      <span>Módulo {item.module_id} · Opción {item.selected_option}</span>
                      <span
                        className={`font-bold px-2 py-0.5 rounded ${
                          item.is_correct
                            ? 'bg-emerald-500/10 text-emerald-600'
                            : 'bg-red-500/10 text-red-500'
                        }`}
                      >
                        {item.is_correct ? 'Correcta' : 'Incorrecta'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleChangePassword}
            className="max-w-md bg-surface border border-border rounded-2xl p-5 space-y-3.5 text-xs"
          >
            <h2 className="text-sm font-extrabold">Actualizar Contraseña</h2>
            <p className="text-muted">
              Puedes usar una contraseña breve de mínimo 6 caracteres.
            </p>

            {pwdMsg.text && (
              <div
                className={`p-2.5 rounded-xl flex items-center gap-2 font-semibold ${
                  pwdMsg.type === 'ok'
                    ? 'bg-emerald-500/10 text-emerald-600'
                    : 'bg-red-500/10 text-red-500'
                }`}
              >
                {pwdMsg.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                <span>{pwdMsg.text}</span>
              </div>
            )}

            <div>
              <label className="block font-bold mb-1">Nueva contraseña</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm"
              />
            </div>

            <div>
              <label className="block font-bold mb-1">Confirmar nueva contraseña</label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repite la contraseña"
                className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={savingPwd}
              className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold flex items-center gap-1.5"
            >
              <KeyRound className="w-4 h-4" />
              {savingPwd ? 'Actualizando...' : 'Cambiar contraseña'}
            </button>

            <div className="pt-3 border-t border-border flex items-center gap-2 text-[11px] text-muted">
              <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
              <span>Cierre automático activo tras 30 minutos de inactividad (Ley 1581).</span>
            </div>
          </form>
        )}
      </main>
    </SidebarShell>
  );
}
