import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const AuthContext = createContext();
const INACTIVITY_LIMIT_MS = 30 * 60 * 1000;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpiredMsg, setSessionExpiredMsg] = useState('');
  const timerRef = useRef(null);

  const normalizeEmail = (identifier) => {
    const clean = identifier.trim().toLowerCase();
    return clean.includes('@') ? clean : `${clean}@sigma.edu.co`;
  };

  const buildFallbackProfile = (authUser) => {
    const email = authUser.email || 'usuario@sigma.edu.co';
    const username = authUser.user_metadata?.username || email.split('@')[0];
    return {
      id: authUser.id,
      username,
      email,
      full_name: authUser.user_metadata?.full_name || username,
      institution: authUser.user_metadata?.institution || 'Institución Educativa',
      grade: authUser.user_metadata?.grade || '11°',
      role: 'student',
      xp: 0,
      streak: 0,
    };
  };

  const fetchOrCreateProfile = async (authUser) => {
    if (!supabase || !authUser) return null;

    // 1. Consultar primero por id
    let { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    // 2. Si no apareció por id, intentar por email
    if (!data && authUser.email) {
      const byEmail = await supabase
        .from('profiles')
        .select('*')
        .eq('email', authUser.email.toLowerCase())
        .maybeSingle();
      if (byEmail.data) {
        data = byEmail.data;
        error = null;
      }
    }

    if (!error && data) {
      setProfile(data);
      return data;
    }

    // 3. Solo si realmente NO existe fila en profiles, insertar sin sobreescribir roles existentes
    const fallback = buildFallbackProfile(authUser);
    const { data: inserted } = await supabase
      .from('profiles')
      .insert({
        id: fallback.id,
        username: fallback.username,
        email: fallback.email,
        full_name: fallback.full_name,
        institution: fallback.institution,
        grade: fallback.grade,
        role: 'student',
      })
      .select('*')
      .maybeSingle();

    const resolved = inserted || fallback;
    setProfile(resolved);
    return resolved;
  };

  useEffect(() => {
    Object.keys(localStorage).forEach((k) => {
      if (k.toLowerCase().includes('demo') || k.toLowerCase().includes('prueba')) {
        localStorage.removeItem(k);
      }
    });

    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        await fetchOrCreateProfile(currentUser);
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        await fetchOrCreateProfile(currentUser);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const resetTimer = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(async () => {
        await signOut();
        setSessionExpiredMsg('Tu sesión se cerró automáticamente tras 30 minutos de inactividad.');
      }, INACTIVITY_LIMIT_MS);
    };

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    resetTimer();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [user]);

  const signIn = async (identifier, password) => {
    setSessionExpiredMsg('');
    if (!supabase) throw new Error('Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env');
    const email = normalizeEmail(identifier);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  const signUpStudent = async ({ username, password, fullName, institution, grade }) => {
    if (!supabase) throw new Error('Supabase no configurado.');
    const email = normalizeEmail(username);
    const cleanUsername = email.split('@')[0];
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username: cleanUsername,
          full_name: fullName || cleanUsername,
          institution: institution || 'Institución Educativa',
          grade: grade || '11°',
        },
      },
    });
    if (error) throw error;
    return data;
  };

  const updatePassword = async (newPassword) => {
    if (!supabase) throw new Error('Supabase no configurado.');
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
  };

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        sessionExpiredMsg,
        signIn,
        signUpStudent,
        updatePassword,
        signOut,
        refreshProfile: () => user && fetchOrCreateProfile(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
