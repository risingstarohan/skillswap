import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authService from '../services/auth';
import * as studentsService from '../services/students';
import { TOKEN_KEY } from '../services/api';

const AuthContext = createContext(null);

const getToken = () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } };
const setToken = (t) => { try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ } };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null); // full Student record (for avatar) when role is STUDENT
  const [token, setTokenState] = useState(getToken);
  const [loading, setLoading] = useState(!!getToken());

  useEffect(() => {
    if (!getToken()) { setLoading(false); return; }
    authService.me()
      .then(setUser)
      .catch(() => { setToken(null); setTokenState(null); })
      .finally(() => setLoading(false));
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user || user.role !== 'STUDENT') { setProfile(null); return null; }
    try {
      const s = await studentsService.get(user.id);
      setProfile(s);
      return s;
    } catch { return null; }
  }, [user]);

  useEffect(() => { refreshProfile(); }, [refreshProfile]);

  const applyAuth = useCallback((res) => {
    const t = res?.accessToken || res?.token;
    setToken(t);
    setTokenState(t);
    const u = {
      ...res?.user,
      profileCompleted: res?.user?.profileCompleted ?? res?.profileCompleted ?? false,
    };
    setUser(u);
    return { ...res, user: u, profileCompleted: u.profileCompleted };
  }, []);

  const login = useCallback(async (email, password) => applyAuth(await authService.login({ email, password })), [applyAuth]);
  const register = useCallback(async (body) => applyAuth(await authService.register(body)), [applyAuth]);
  const googleLogin = useCallback(async (payload) => applyAuth(await authService.googleAuth(payload)), [applyAuth]);
  const sendOtp = useCallback(async (phone) => authService.sendOtp({ phone }), []);
  const verifyOtp = useCallback(async (body) => applyAuth(await authService.verifyOtp(body)), [applyAuth]);
  const verifyMsg91Otp = useCallback(async (body) => applyAuth(await authService.verifyMsg91Otp(body)), [applyAuth]);
  const logout = useCallback(() => {
    setToken(null); setTokenState(null); setUser(null); setProfile(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      profile,
      token,
      role: user?.role,
      loading,
      isAuthenticated: !!user,
      login,
      register,
      googleLogin,
      sendOtp,
      verifyOtp,
      verifyMsg91Otp,
      logout,
      refreshProfile,
    }),
    [user, profile, token, loading, login, register, googleLogin, sendOtp, verifyOtp, verifyMsg91Otp, logout, refreshProfile]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
