import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Plus, LayoutDashboard, UserCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function MobileNav({ onQuickAction }) {
  const { profile } = useAuth();
  const location = useLocation();
  const isStaff = profile?.role === 'teacher' || profile?.role === 'admin';

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-surface border-t border-border px-4 flex items-center justify-around">
      <Link
        to="/"
        className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
          location.pathname === '/' ? 'text-primary' : 'text-muted'
        }`}
      >
        <BookOpen className="w-5 h-5" />
        <span>Módulos</span>
      </Link>

      <button
        type="button"
        onClick={onQuickAction}
        title="Continuar entrenamiento"
        className="-mt-6 w-12 h-12 rounded-full bg-primary text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform"
      >
        <Plus className="w-6 h-6" />
      </button>

      {isStaff ? (
        <Link
          to="/admin"
          className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
            location.pathname === '/admin' ? 'text-primary' : 'text-muted'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span>Docente</span>
        </Link>
      ) : (
        <Link
          to="/cuenta"
          className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
            location.pathname === '/cuenta' ? 'text-primary' : 'text-muted'
          }`}
        >
          <UserCircle2 className="w-5 h-5" />
          <span>Mi Cuenta</span>
        </Link>
      )}
    </nav>
  );
}
