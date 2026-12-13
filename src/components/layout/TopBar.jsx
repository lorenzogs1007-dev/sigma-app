import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LogOut,
  ShieldCheck,
  BookOpen,
  LayoutDashboard,
  UserCircle2,
  ChevronDown,
  BarChart2,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ThemeSelector from '../ui/ThemeSelector';

export default function TopBar() {
  const { user, profile, signOut } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const isStaff = profile?.role === 'teacher' || profile?.role === 'admin';
  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Mi Cuenta';
  const displayCode = profile?.username || user?.email?.split('@')[0] || 'usuario';
  const roleLabel =
    profile?.role === 'admin'
      ? 'Administrador'
      : profile?.role === 'teacher'
      ? 'Docente'
      : 'Estudiante';

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 h-14 bg-surface/95 backdrop-blur border-b border-border px-3 sm:px-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2 font-extrabold tracking-tight text-lg">
          <span className="w-8 h-8 rounded-xl bg-[#ffd47b] text-[#221942] font-black flex items-center justify-center shadow-[2px_2px_0_#ef996e]">
            Σ
          </span>
          <span>
            SIGMA<span className="text-primary">.</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
          <Link
            to="/"
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors ${
              location.pathname === '/'
                ? 'bg-primary-soft text-primary font-semibold'
                : 'text-muted hover:text-text hover:bg-th-subtle'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Ruta de Aprendizaje
          </Link>

          <Link
            to="/cuenta"
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors ${
              location.pathname === '/cuenta'
                ? 'bg-primary-soft text-primary font-semibold'
                : 'text-muted hover:text-text hover:bg-th-subtle'
            }`}
          >
            <UserCircle2 className="w-4 h-4" />
            Mi Cuenta
          </Link>

          {isStaff && (
            <Link
              to="/admin"
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors ${
                location.pathname === '/admin'
                  ? 'bg-primary-soft text-primary font-semibold'
                  : 'text-muted hover:text-text hover:bg-th-subtle'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Panel Docente
            </Link>
          )}
        </nav>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeSelector />

        {user && (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-th-subtle hover:bg-primary-soft border border-border text-xs font-semibold transition-colors"
            >
              <span className="w-6 h-6 rounded-lg bg-primary text-white font-bold flex items-center justify-center uppercase">
                {displayName.charAt(0)}
              </span>
              <div className="hidden sm:flex flex-col text-left leading-tight">
                <span className="font-bold truncate max-w-[120px]">{displayName}</span>
                <span className="text-[10px] text-primary font-semibold tabular-nums">
                  {roleLabel} · {profile?.xp ?? 0} XP
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-muted" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-surface border border-border rounded-2xl shadow-2xl py-2 z-50 text-xs">
                <div className="px-4 py-2.5 border-b border-border">
                  <p className="font-extrabold text-sm truncate">{displayName}</p>
                  <p className="text-[11px] text-muted truncate">@{displayCode} · {roleLabel}</p>
                </div>

                <div className="py-1">
                  <Link
                    to="/cuenta"
                    onClick={() => setMenuOpen(false)}
                    className="px-4 py-2 flex items-center gap-2.5 hover:bg-th-subtle font-medium"
                  >
                    <UserCircle2 className="w-4 h-4 text-primary" />
                    <span>Mi perfil y progreso</span>
                  </Link>

                  <Link
                    to="/cuenta?tab=seguridad"
                    onClick={() => setMenuOpen(false)}
                    className="px-4 py-2 flex items-center gap-2.5 hover:bg-th-subtle font-medium"
                  >
                    <KeyRound className="w-4 h-4 text-primary" />
                    <span>Cambiar contraseña</span>
                  </Link>

                  {isStaff && (
                    <Link
                      to="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="px-4 py-2 flex items-center gap-2.5 hover:bg-th-subtle font-semibold text-primary"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span>Administración y roles</span>
                    </Link>
                  )}

                  <Link
                    to="/privacidad"
                    onClick={() => setMenuOpen(false)}
                    className="px-4 py-2 flex items-center gap-2.5 hover:bg-th-subtle font-medium"
                  >
                    <ShieldCheck className="w-4 h-4 text-muted" />
                    <span>Privacidad (Ley 1581)</span>
                  </Link>
                </div>

                <div className="pt-1 border-t border-border">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      signOut();
                    }}
                    className="w-full px-4 py-2 flex items-center gap-2.5 text-red-500 hover:bg-red-500/10 font-semibold text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Cerrar sesión</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
