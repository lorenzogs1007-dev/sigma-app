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
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { SigmaLogo } from '../brand';

export default function SidebarShell({ children }) {
  const { pathname } = useLocation();
  const { profile, signOut } = useAuth();
  const { mode, toggleMode } = useTheme();
  const isStaff = profile?.role === 'teacher' || profile?.role === 'admin';

  const navItems = [
    { to: '/', label: 'Aprender', Icon: Compass, color: 'text-primary' },
    { to: '/ligas', label: 'Ligas', Icon: Trophy, color: 'text-amber-500' },
    { to: '/desafios', label: 'Desafíos', Icon: Target, color: 'text-rose-500' },
    { to: '/perfil', label: 'Perfil', Icon: User, color: 'text-sky-500' },
    ...(isStaff ? [{ to: '/admin', label: 'Docente', Icon: LayoutGrid, color: 'text-emerald-500' }] : []),
    { to: '/mas', label: 'Más', Icon: MoreHorizontal, color: 'text-indigo-500' },
  ];

  const isActive = (to) => (to === '/' ? pathname === '/' : pathname.startsWith(to));

  return (
    <div className="min-h-screen bg-bg text-text flex">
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
            {navItems.map(({ to, label, Icon, color }) => {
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

      <div className="flex-1 min-w-0">{children}</div>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 h-[4.5rem] bg-surface border-t border-border px-2 flex items-center justify-around">
        {navItems.slice(0, 5).map(({ to, label, Icon, color }) => {
          const active = isActive(to);
          return (
            <Link
              key={to}
              to={to}
              aria-label={label}
              onClick={(e) => e.stopPropagation()}
              className={`p-3 rounded-2xl transition-colors ${
                active ? 'bg-primary text-white shadow-md' : 'text-muted hover:text-text'
              }`}
            >
              <Icon className={`w-6 h-6 ${active ? 'text-white' : color}`} />
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
