import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Compass,
  Trophy,
  Target,
  UserCircle2,
  LayoutDashboard,
  MoreHorizontal,
  LogOut,
  ShieldCheck,
  Palette,
  Sun,
  Moon,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import ModalPortal from './ModalPortal';

const PALETTES = [
  { id: 'indigo', label: 'Índigo SIGMA', dot: '#7544df' },
  { id: 'emerald', label: 'Esmeralda', dot: '#059669' },
  { id: 'amber', label: 'Ámbar', dot: '#d97706' },
];

export default function SidebarShell({ children }) {
  const { user, profile, signOut } = useAuth();
  const { mode, palette, setPalette, toggleMode } = useTheme();
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);

  const isStaff = profile?.role === 'teacher' || profile?.role === 'admin';
  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Estudiante';

  const navItems = [
    { id: 'learn', to: '/', label: 'Aprender', Icon: Compass, accent: 'text-amber-500' },
    { id: 'leagues', to: '/ligas', label: 'Ligas', Icon: Trophy, accent: 'text-yellow-500' },
    { id: 'quests', to: '/desafios', label: 'Desafíos', Icon: Target, accent: 'text-rose-500' },
    { id: 'profile', to: '/cuenta', label: 'Perfil', Icon: UserCircle2, accent: 'text-sky-500' },
    ...(isStaff
      ? [{ id: 'admin', to: '/admin', label: 'Docente', Icon: LayoutDashboard, accent: 'text-emerald-500' }]
      : []),
  ];

  const isActive = (pathStr) => {
    if (pathStr === '/') return location.pathname === '/' || location.pathname.startsWith('/modulo');
    return location.pathname.startsWith(pathStr);
  };

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col md:flex-row">
      {/* SIDEBAR IZQUIERDA SIN BORDE LATERAL Y CON FONDO UNIFICADO */}
      <aside className="hidden md:flex md:w-20 xl:w-60 shrink-0 flex-col justify-between bg-bg sticky top-0 h-screen px-2.5 xl:px-4 py-5 z-40">
        <div className="space-y-6">
          <Link
            to="/"
            className="flex items-center justify-center xl:justify-start gap-3 px-2 py-1 font-black text-xl tracking-tight"
          >
            <span className="w-9 h-9 rounded-xl bg-[#ffd47b] text-[#221942] font-black flex items-center justify-center shadow-[2px_2px_0_#ef996e] shrink-0">
              Σ
            </span>
            <span className="hidden xl:inline">
              SIGMA<span className="text-primary">.</span>
            </span>
          </Link>

          <nav className="space-y-1.5" aria-label="Navegación principal">
            {navItems.map((item) => {
              const active = isActive(item.to);
              const IconComp = item.Icon;
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  title={item.label}
                  className={`flex items-center justify-center xl:justify-start gap-3.5 px-3 py-2.5 rounded-2xl text-xs font-extrabold uppercase tracking-wider transition-colors border ${
                    active
                      ? 'bg-primary-soft text-primary border-primary/30'
                      : 'border-transparent text-muted hover:bg-surface/60 hover:text-text'
                  }`}
                >
                  <IconComp className={`w-5 h-5 shrink-0 ${active ? 'text-primary' : item.accent}`} />
                  <span className="hidden xl:inline truncate">{item.label}</span>
                </Link>
              );
            })}

            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              title="Temas y privacidad"
              className="w-full flex items-center justify-center xl:justify-start gap-3.5 px-3 py-2.5 rounded-2xl text-xs font-extrabold uppercase tracking-wider border border-transparent text-muted hover:bg-surface/60 hover:text-text transition-colors"
            >
              <MoreHorizontal className="w-5 h-5 shrink-0 text-purple-500" />
              <span className="hidden xl:inline">Más</span>
            </button>
          </nav>
        </div>

        {/* Pie del Sidebar: Modo claro/oscuro + Botón Cerrar Sesión directo */}
        <div className="space-y-2 pt-3">
          <button
            type="button"
            onClick={toggleMode}
            title={mode === 'light' ? 'Modo oscuro' : 'Modo claro'}
            className="w-full flex items-center justify-center xl:justify-start gap-3 px-3 py-2.5 rounded-xl bg-surface/70 hover:bg-surface text-xs font-bold transition-colors cursor-pointer"
          >
            {mode === 'light' ? (
              <Moon className="w-4 h-4 text-primary shrink-0" />
            ) : (
              <Sun className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <span className="hidden xl:inline">
              {mode === 'light' ? 'Modo Oscuro' : 'Modo Claro'}
            </span>
          </button>

          <button
            type="button"
            onClick={signOut}
            title="Cerrar sesión"
            className="w-full flex items-center justify-center xl:justify-start gap-3 px-3 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-extrabold transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span className="hidden xl:inline">Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <div className="flex-1 min-w-0 bg-bg pb-16 md:pb-0">{children}</div>

      {/* BARRA INFERIOR MÓVIL: incluye icono directo de Cerrar Sesión al final */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-surface border-t border-border px-1.5 flex items-center justify-around"
        aria-label="Navegación móvil"
      >
        {navItems.map((item) => {
          const active = isActive(item.to);
          const IconComp = item.Icon;
          return (
            <Link
              key={item.id}
              to={item.to}
              aria-label={item.label}
              className={`p-2 rounded-2xl border transition-colors ${
                active
                  ? 'bg-primary-soft border-primary/30 text-primary'
                  : 'border-transparent text-muted'
              }`}
            >
              <IconComp className={`w-5 h-5 ${active ? 'text-primary' : item.accent}`} />
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          aria-label="Más opciones"
          className="p-2 rounded-2xl border border-transparent text-muted"
        >
          <MoreHorizontal className="w-5 h-5 text-purple-500" />
        </button>

        <button
          type="button"
          onClick={signOut}
          aria-label="Cerrar sesión"
          title="Cerrar sesión"
          className="p-2 rounded-2xl border border-transparent text-red-500 hover:bg-red-500/10"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </nav>

      {/* MODAL PORTAL PARA "MÁS" */}
      <ModalPortal isOpen={moreOpen} onClose={() => setMoreOpen(false)}>
        <div className="px-5 py-4 bg-th-subtle border-b border-border flex items-center justify-between">
          <div>
            <p className="font-extrabold text-sm">{displayName}</p>
            <p className="text-[11px] text-muted">{profile?.email || user?.email}</p>
          </div>
          <button
            type="button"
            onClick={() => setMoreOpen(false)}
            className="p-1.5 rounded-xl hover:bg-surface"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="space-y-2">
            <p className="font-extrabold uppercase tracking-wider text-muted flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-primary" />
              Paleta de color
            </p>
            <div className="grid grid-cols-3 gap-2">
              {PALETTES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPalette(p.id)}
                  className={`p-2.5 rounded-xl border font-bold flex items-center gap-2 transition-colors ${
                    palette === p.id
                      ? 'border-primary/50 bg-primary-soft text-primary'
                      : 'border-border bg-bg text-text'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0"
                    style={{ backgroundColor: p.dot }}
                  />
                  <span className="truncate">{p.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-bg border border-border">
            <span className="font-bold">Apariencia de pantalla</span>
            <button
              type="button"
              onClick={toggleMode}
              className="px-3 py-1.5 rounded-lg bg-surface border border-border font-bold flex items-center gap-1.5"
            >
              {mode === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
              <span>{mode === 'light' ? 'Oscuro' : 'Claro'}</span>
            </button>
          </div>

          <Link
            to="/privacidad"
            onClick={() => setMoreOpen(false)}
            className="w-full p-3 rounded-xl bg-bg border border-border hover:border-primary/40 font-bold flex items-center gap-2.5"
          >
            <ShieldCheck className="w-4 h-4 text-primary" />
            <span>Política de Privacidad (Ley 1581 / Habeas Data)</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              setMoreOpen(false);
              signOut();
            }}
            className="w-full p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-500 font-extrabold flex items-center justify-center gap-2 hover:bg-red-500/15"
          >
            <LogOut className="w-4 h-4" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </ModalPortal>
    </div>
  );
}
