import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Compass,
  Trophy,
  Target,
  User,
  LayoutGrid,
  MoreHorizontal,
  Moon,
  Sun,
  LogOut,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { SigmaLogo } from '../brand';

export default function SidebarShell({ children }) {
  const { pathname } = useLocation();
  const { profile, signOut } = useAuth();
  const { mode, toggleMode } = useTheme();
  const [moreOpen, setMoreOpen] = useState(false);

  const isStaff = profile?.role === 'teacher' || profile?.role === 'admin';

  const desktopNavItems = [
    { to: '/', label: 'Aprender', Icon: Compass, color: 'text-primary' },
    { to: '/ligas', label: 'Ligas', Icon: Trophy, color: 'text-amber-500' },
    { to: '/desafios', label: 'Desafíos', Icon: Target, color: 'text-rose-500' },
    { to: '/perfil', label: 'Perfil', Icon: User, color: 'text-sky-500' },
    ...(isStaff ? [{ to: '/admin', label: 'Docente', Icon: LayoutGrid, color: 'text-emerald-500' }] : []),
  ];

  // En vista móvil, el botón de la Ruta ("Aprender") va en el CENTRO
  const mobileMainItems = [
    { to: '/ligas', label: 'Ligas', Icon: Trophy, color: 'text-amber-500' },
    { to: '/desafios', label: 'Desafíos', Icon: Target, color: 'text-rose-500' },
    { to: '/', label: 'Ruta', Icon: Compass, color: 'text-primary', isCenter: true },
    { to: '/perfil', label: 'Perfil', Icon: User, color: 'text-sky-500' },
  ];

  const isActive = (to) => {
    if (to === '/') return pathname === '/';
    if (to === '/perfil') return pathname.startsWith('/perfil') || pathname.startsWith('/cuenta');
    return pathname.startsWith(to);
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-bg text-text flex">
      <aside className="hidden md:flex md:flex-col md:w-20 xl:w-60 shrink-0 border-r border-border bg-bg sticky top-0 h-screen py-5 px-3 xl:px-4 justify-between">
        <div className="space-y-6">
          <Link
            to="/"
            className="flex items-center justify-center xl:justify-start gap-2.5 px-2 py-1"
          >
            <SigmaLogo size={38} />
            <span className="hidden xl:inline text-xl font-black tracking-tight">
              SIGMA<span className="text-primary">.</span>
            </span>
          </Link>

          <nav className="space-y-1.5">
            {desktopNavItems.map(({ to, label, Icon, color }) => {
              const active = isActive(to);
              return (
                <Link
                  key={to}
                  to={to}
                  title={label}
                  className={`flex items-center justify-center xl:justify-start gap-3.5 px-3 py-3 rounded-2xl text-xs font-extrabold uppercase tracking-wider transition-colors ${
                    active
                      ? 'bg-primary-soft text-primary'
                      : 'text-muted hover:bg-surface hover:text-text'
                  }`}
                >
                  <Icon className={`w-6 h-6 shrink-0 ${active ? 'text-primary' : color}`} />
                  <span className="hidden xl:inline">{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-1.5 pt-4 border-t border-border">
          <button
            type="button"
            onClick={toggleMode}
            title={mode === 'light' ? 'Modo Oscuro' : 'Modo Claro'}
            className="w-full flex items-center justify-center xl:justify-start gap-3 px-3 py-2.5 rounded-2xl text-xs font-bold text-muted hover:bg-surface hover:text-text transition-colors cursor-pointer"
          >
            {mode === 'light' ? (
              <Moon className="w-5 h-5 text-primary shrink-0" />
            ) : (
              <Sun className="w-5 h-5 text-amber-400 shrink-0" />
            )}
            <span className="hidden xl:inline">
              {mode === 'light' ? 'Modo Oscuro' : 'Modo Claro'}
            </span>
          </button>

          <button
            type="button"
            onClick={signOut}
            title="Cerrar sesión"
            className="w-full flex items-center justify-center xl:justify-start gap-3 px-3 py-2.5 rounded-2xl text-xs font-bold text-red-500 bg-red-500/10 hover:bg-red-500/15 transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span className="hidden xl:inline">Cerrar sesión</span>
          </button>
        </div>
      </aside>

      <div key={pathname} className="flex-1 min-w-0 sigma-view-enter">
        {children}
      </div>

      {/* Menú desplegable "Más (...)" en vista móvil */}
      {moreOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/40 flex items-end justify-end p-3 pb-20"
          onClick={() => setMoreOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-60 bg-surface rounded-2xl p-2 shadow-2xl space-y-1 sigma-pop-in"
          >
            <div className="flex items-center justify-between px-3 py-1.5">
              <span className="text-[11px] font-black uppercase tracking-wider text-muted">
                Opciones
              </span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="p-1 rounded-lg text-muted hover:text-text cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isStaff && (
              <Link
                to="/admin"
                onClick={() => setMoreOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-extrabold hover:bg-bg transition-colors"
              >
                <LayoutGrid className="w-5 h-5 text-emerald-500" />
                <span>Panel Docente</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => {
                toggleMode();
                setMoreOpen(false);
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold hover:bg-bg transition-colors cursor-pointer text-left"
            >
              {mode === 'light' ? (
                <Moon className="w-5 h-5 text-primary" />
              ) : (
                <Sun className="w-5 h-5 text-amber-400" />
              )}
              <span>{mode === 'light' ? 'Modo Oscuro' : 'Modo Claro'}</span>
            </button>

            <Link
              to="/privacidad"
              onClick={() => setMoreOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold hover:bg-bg transition-colors"
            >
              <ShieldCheck className="w-5 h-5 text-sky-500" />
              <span>Privacidad</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setMoreOpen(false);
                signOut();
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-extrabold text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer text-left"
            >
              <LogOut className="w-5 h-5" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>
      )}

      {/* Barra inferior móvil: Ligas, Desafíos, Ruta (CENTRO), Perfil y Más (...) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 h-[4.5rem] bg-surface border-t border-border px-2 flex items-center justify-around">
        {mobileMainItems.map(({ to, label, Icon, color }) => {
          const active = isActive(to);
          return (
            <Link
              key={to}
              to={to}
              aria-label={label}
              onClick={() => setMoreOpen(false)}
              className={`p-3 rounded-2xl transition-colors ${
                active ? 'bg-primary text-white shadow-md' : 'text-muted hover:text-text'
              }`}
            >
              <Icon className={`w-6 h-6 ${active ? 'text-white' : color}`} />
            </Link>
          );
        })}

        <button
          type="button"
          aria-label="Más opciones"
          onClick={() => setMoreOpen((o) => !o)}
          className={`p-3 rounded-2xl transition-colors cursor-pointer ${
            moreOpen || pathname.startsWith('/admin')
              ? 'bg-primary text-white shadow-md'
              : 'text-indigo-500 hover:text-text'
          }`}
        >
          <MoreHorizontal
            className={`w-6 h-6 ${
              moreOpen || pathname.startsWith('/admin') ? 'text-white' : 'text-indigo-500'
            }`}
          />
        </button>
      </nav>
    </div>
  );
}
