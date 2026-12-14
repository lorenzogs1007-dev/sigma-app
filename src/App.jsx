import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ModuleView from './pages/ModuleView';
import AdminPanel from './pages/AdminPanel';
import Account from './pages/Account';
import Leagues from './pages/Leagues';
import Quests from './pages/Quests';
import Privacidad from './pages/Privacidad';
import { SigmaLogo } from './components/brand';

function BootSkeletonOverlay() {
  return (
    <div
      aria-busy="true"
      aria-label="Cargando SIGMA"
      className="fixed inset-0 z-[100] bg-bg text-text flex"
    >
      {/* Sidebar esqueleto de alto contraste en escritorio/tableta */}
      <div className="hidden md:flex md:flex-col md:w-20 xl:w-60 shrink-0 border-r border-border bg-surface/60 p-5 space-y-6 animate-pulse">
        <div className="flex items-center gap-2.5 px-2">
          <SigmaLogo size={38} />
          <div className="hidden xl:block h-5 w-24 rounded-lg bg-primary/20" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-11 rounded-2xl bg-primary/15 border border-primary/15" />
          ))}
        </div>
      </div>

      {/* Área principal esqueleto de alto contraste */}
      <div className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 pt-4 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-7 animate-pulse">
        <div className="lg:col-span-7 space-y-5">
          <div className="flex lg:hidden items-center justify-between h-12 px-1">
            <div className="w-10 h-10 rounded-xl bg-primary/25 border border-primary/30" />
            <div className="flex items-center gap-3">
              <div className="w-14 h-7 rounded-xl bg-amber-500/20 border border-amber-500/25" />
              <div className="w-14 h-7 rounded-xl bg-emerald-500/20 border border-emerald-500/25" />
              <div className="w-14 h-7 rounded-xl bg-sky-500/20 border border-sky-500/25" />
            </div>
          </div>

          <div className="h-16 rounded-2xl bg-primary/25 border border-primary/30" />

          <div className="flex flex-col items-center py-6 space-y-10">
            {[0, 45, 70, 45, 0].map((offset, idx) => (
              <div
                key={idx}
                style={{ transform: `translateX(${offset}px)` }}
                className="flex flex-col items-center gap-2.5"
              >
                <div className="w-[4.7rem] h-[4.7rem] rounded-full bg-primary/25 border-2 border-primary/35 shadow-sm" />
                <div className="w-16 h-3 rounded-full bg-primary/20" />
              </div>
            ))}
          </div>
        </div>

        <div className="hidden lg:block lg:col-span-5 space-y-4">
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-12 rounded-2xl bg-primary/20 border border-primary/25" />
            ))}
          </div>
          <div className="h-36 rounded-2xl bg-primary/15 border border-primary/20" />
          <div className="h-44 rounded-2xl bg-primary/15 border border-primary/20" />
          <div className="h-28 rounded-2xl bg-primary/15 border border-primary/20" />
        </div>
      </div>

      {/* Barra inferior esqueleto de alto contraste en móvil */}
      <div className="md:hidden fixed bottom-0 inset-x-0 h-[4.5rem] bg-surface border-t border-border px-4 flex items-center justify-around animate-pulse">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className={`w-11 h-11 rounded-2xl border ${
              i === 3
                ? 'bg-primary/35 border-primary/50'
                : 'bg-primary/15 border-primary/25'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function ProtectedRoute({ children, requireStaff = false }) {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return <BootSkeletonOverlay />;
  }

  if (!user) return <Navigate to="/login" replace />;

  if (requireStaff && profile && !['teacher', 'admin'].includes(profile.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function AppRoutes() {
  const { user, loading } = useAuth();
  const [minDelayDone, setMinDelayDone] = useState(false);
  const [safetyBypass, setSafetyBypass] = useState(false);

  useEffect(() => {
    const tMin = setTimeout(() => setMinDelayDone(true), 500);
    const tSafe = setTimeout(() => setSafetyBypass(true), 1800);
    return () => {
      clearTimeout(tMin);
      clearTimeout(tSafe);
    };
  }, []);

  const showBootLoader = (!minDelayDone || loading) && !safetyBypass;

  return (
    <>
      {showBootLoader && <BootSkeletonOverlay />}
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/privacidad" element={<Privacidad />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ligas"
          element={
            <ProtectedRoute>
              <Leagues />
            </ProtectedRoute>
          }
        />
        <Route
          path="/desafios"
          element={
            <ProtectedRoute>
              <Quests />
            </ProtectedRoute>
          }
        />
        <Route
          path="/perfil"
          element={
            <ProtectedRoute>
              <Account />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cuenta"
          element={
            <ProtectedRoute>
              <Account />
            </ProtectedRoute>
          }
        />
        <Route
          path="/modulo/:id"
          element={
            <ProtectedRoute>
              <ModuleView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireStaff>
              <AdminPanel />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
