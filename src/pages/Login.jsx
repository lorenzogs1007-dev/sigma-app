import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, User, AlertCircle, UserPlus, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import ThemeSelector from '../components/ui/ThemeSelector';
import ThemeArtSvg from '../components/ui/ThemeArtSvg';

export default function Login() {
  const { signIn, signUpStudent, sessionExpiredMsg } = useAuth();
  const { palette } = useTheme();
  const [registrationAllowed, setRegistrationAllowed] = useState(true);
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [institution, setInstitution] = useState('');
  const [grade, setGrade] = useState('11°');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const checkRegistrationFlag = async () => {
      if (!supabase) return;
      const { data } = await supabase
        .from('app_settings')
        .select('value')
        .eq('key', 'registration_enabled')
        .maybeSingle();
      if (data?.value && typeof data.value.enabled === 'boolean') {
        setRegistrationAllowed(data.value.enabled);
        if (!data.value.enabled) setIsRegister(false);
      }
    };
    checkRegistrationFlag();
  }, []);

  const artVariant = palette === 'emerald' ? 'nature' : palette === 'amber' ? 'cosmic' : 'sigma';

  const previewEmail = username.trim()
    ? (username.includes('@') ? username.trim().toLowerCase() : `${username.trim().toLowerCase()}@sigma.edu.co`)
    : 'usuario@sigma.edu.co';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || password.length < 6) {
      setError('Ingresa tu usuario institucional y una contraseña de al menos 6 caracteres.');
      return;
    }
    if (isRegister && !registrationAllowed) {
      setError('El registro público está deshabilitado por el coordinador docente.');
      return;
    }
    if (isRegister && !acceptedPrivacy) {
      setError('Debes aceptar la política de tratamiento de datos (Ley 1581).');
      return;
    }

    setLoading(true);
    try {
      if (isRegister) {
        await signUpStudent({ username, password, fullName, institution, grade });
      } else {
        await signIn(username, password);
      }
    } catch (err) {
      const msg = err?.message || 'Error de autenticación';
      if (msg.includes('Invalid login credentials')) {
        setError('Usuario o contraseña incorrectos.');
      } else if (msg.includes('User already registered')) {
        setError('Este usuario ya está registrado. Inicia sesión.');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col justify-between">
      <header className="h-14 px-4 sm:px-8 flex items-center justify-between max-w-6xl w-full mx-auto">
        <div className="flex items-center gap-2.5 font-extrabold text-lg tracking-tight">
          <span className="w-8 h-8 rounded-xl bg-[#ffd47b] text-[#221942] font-black flex items-center justify-center shadow-[2px_2px_0_#ef996e]">
            Σ
          </span>
          <span>
            SIGMA<span className="text-primary">.</span>
          </span>
        </div>
        <ThemeSelector />
      </header>

      <main className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <section className="lg:col-span-7 sigma-hero-card rounded-3xl p-6 sm:p-10 text-white relative overflow-hidden flex flex-col justify-between min-h-[340px] lg:min-h-[500px] shadow-xl">
            <ThemeArtSvg
              variant={artVariant}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-85"
            />

            <div className="relative z-10 space-y-3 max-w-md">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white/10 text-[#ffd47b] border border-white/15">
                Entrenamiento Saber 11°
              </span>
              <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[0.98]">
                Las mates
                <br />
                se entrenan.
              </h1>
              <p className="text-sm sm:text-base text-[#ede4ff] leading-relaxed max-w-[32ch]">
                Resuelve retos de datos, geometría, proporciones y razonamiento. Avanza a tu ritmo.
              </p>
            </div>

            <div className="relative w-full max-w-[360px] h-48 sm:h-56 mx-auto mt-6 select-none" aria-hidden="true">
              <div className="sigma-orbit-ring absolute inset-[6%_4%]" />
              <div className="sigma-core-badge absolute top-[18%] left-[33%] w-[34%] aspect-square grid place-items-center text-5xl sm:text-6xl font-black">
                Σ
              </div>
              <span
                style={{ '--rot': '-13deg' }}
                className="sigma-float-tile absolute top-[10%] left-[8%] px-3 py-1.5 rounded-xl bg-[#a8f0d8] text-[#221942] font-extrabold text-base sm:text-lg shadow-md"
              >
                %
              </span>
              <span
                style={{ '--rot': '10deg', animationDelay: '1.2s' }}
                className="sigma-float-tile absolute top-[58%] right-[6%] px-3 py-1.5 rounded-xl bg-[#e4caff] text-[#221942] font-extrabold text-base sm:text-lg shadow-md"
              >
                ƒ(x)
              </span>
              <span
                style={{ '--rot': '12deg', animationDelay: '2.4s' }}
                className="sigma-float-tile absolute bottom-[6%] left-[15%] px-3 py-1.5 rounded-xl bg-[#ffc9ae] text-[#221942] font-extrabold text-base sm:text-lg shadow-md"
              >
                Δ
              </span>
            </div>
          </section>

          <section className="lg:col-span-5 bg-surface border border-border rounded-3xl p-6 sm:p-9 shadow-xl flex flex-col justify-center">
            <div className="mb-6">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {isRegister ? 'Crea tu cuenta' : 'Entra a SIGMA'}
              </h2>
              <p className="text-xs text-muted mt-1">
                {isRegister
                  ? 'Registra tu usuario institucional para guardar tu progreso.'
                  : 'Ingresa con tu usuario institucional y contraseña breve.'}
              </p>
            </div>

            {(error || sessionExpiredMsg) && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error || sessionExpiredMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1.5">
                  Código de usuario o correo institucional
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="ej. juan.perez"
                    className="w-full pl-10 pr-3 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <p className="text-[11px] text-muted mt-1">
                  Se completará automáticamente como <strong>{previewEmail}</strong>
                </p>
              </div>

              {isRegister && (
                <>
                  <div>
                    <label className="block text-xs font-bold mb-1.5">Nombre completo</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nombre y apellidos"
                      className="w-full px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="col-span-2">
                      <label className="block text-xs font-bold mb-1.5">Institución</label>
                      <input
                        type="text"
                        value={institution}
                        onChange={(e) => setInstitution(e.target.value)}
                        placeholder="Nombre del colegio"
                        className="w-full px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1.5">Grado</label>
                      <select
                        value={grade}
                        onChange={(e) => setGrade(e.target.value)}
                        className="w-full px-2.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="10°">10°</option>
                        <option value="11°">11°</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold">Contraseña</label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[11px] font-semibold text-primary hover:underline flex items-center gap-1"
                  >
                    {showPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    {showPassword ? 'Ocultar' : 'Mostrar'}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full pl-10 pr-3 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              {isRegister && (
                <label className="flex items-start gap-2 text-xs text-muted pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedPrivacy}
                    onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                    className="mt-0.5 accent-primary"
                  />
                  <span>
                    Acepto la{' '}
                    <Link to="/privacidad" className="text-primary font-semibold underline">
                      Política de Privacidad (Ley 1581)
                    </Link>.
                  </span>
                </label>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all disabled:opacity-50"
              >
                {isRegister ? (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>{loading ? 'Creando cuenta...' : 'Registrarme'}</span>
                  </>
                ) : (
                  <>
                    <span>{loading ? 'Verificando...' : 'Comenzar'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-border text-center">
              {registrationAllowed ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsRegister(!isRegister);
                    setError('');
                  }}
                  className="text-xs font-bold text-primary hover:underline"
                >
                  {isRegister
                    ? '¿Ya tienes código de usuario? Inicia sesión'
                    : '¿Estudiante nuevo? Crea tu código institucional aquí'}
                </button>
              ) : (
                <p className="text-[11px] text-muted">
                  El acceso es mediante código asignado por el docente investigador.
                </p>
              )}
            </div>
          </section>
        </div>
      </main>

      <footer className="py-3 text-center text-[11px] text-muted flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-primary" />
        <span>SIGMA · Protección de datos Ley 1581 de 2012 (Habeas Data)</span>
      </footer>
    </div>
  );
}
