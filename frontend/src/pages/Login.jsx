import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import Field from '../components/Field';
import GoogleLoginButton from '../components/auth/GoogleLoginButton';
import MobileOtpAuth from '../components/MobileOtpAuth';
import { useAuth } from '../context/AuthContext';
import { errorMessage, fieldErrors } from '../utils/format';

export default function Login() {
  const { login, isAuthenticated, role, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [authMethod, setAuthMethod] = useState('email'); // 'email' | 'phone'
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!loading && isAuthenticated && !busy) return <Navigate to={role === 'ADMIN' ? '/admin' : '/dashboard'} replace />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleAuthSuccess = (data) => {
    const user = data?.user || data;
    const isCompleted = user?.profileCompleted ?? data?.profileCompleted;

    if (user?.role === 'ADMIN') {
      navigate('/admin', { replace: true });
    } else if (isCompleted === false) {
      navigate('/profile/edit', { replace: true });
    } else {
      const from = location.state?.from;
      navigate(from && from !== '/login' ? from : '/dashboard', { replace: true });
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email address';
    if (!form.password) errs.password = 'Password is required';
    setErrors(errs);
    setFormError('');
    if (Object.keys(errs).length) return;

    setBusy(true);
    try {
      const u = await login(form.email.trim(), form.password);
      handleAuthSuccess(u);
    } catch (err) {
      setErrors(fieldErrors(err));
      setFormError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Welcome Back!"
      subtitle="Login to your account to continue your skill exchange journey."
      tagline="Better Skills, Bigger Opportunities."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-brand hover:underline">
            Sign Up
          </Link>
        </>
      }
    >
      <h1 className="mb-1 text-2xl font-bold text-navy-900">Login</h1>
      <p className="mb-5 text-sm text-slate-500">Choose your preferred login method.</p>

      {formError && (
        <div role="alert" className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
          {formError}
        </div>
      )}

      {/* Auth Method Switcher */}
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 mb-5">
        <button
          type="button"
          onClick={() => { setAuthMethod('email'); setFormError(''); }}
          className={`rounded-lg py-2 text-xs font-semibold transition ${
            authMethod === 'email' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Email & Password
        </button>
        <button
          type="button"
          onClick={() => { setAuthMethod('phone'); setFormError(''); }}
          className={`rounded-lg py-2 text-xs font-semibold transition ${
            authMethod === 'phone' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Verify via OTP
        </button>
      </div>

      {authMethod === 'email' ? (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Email Address" error={errors.email}>
            <input
              type="email"
              autoComplete="email"
              className="input"
              placeholder="Enter your email"
              value={form.email}
              onChange={set('email')}
            />
          </Field>
          <Field label="Password" error={errors.password}>
            <div className="relative">
              <input
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                className="input pr-10"
                placeholder="Enter your password"
                value={form.password}
                onChange={set('password')}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label={show ? 'Hide password' : 'Show password'}
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </Field>
          <button type="submit" disabled={busy} className="btn-primary w-full !py-2.5 disabled:opacity-70">
            {busy && <Loader2 size={16} className="animate-spin" />} {busy ? 'Logging in...' : 'Login'}
          </button>
        </form>
      ) : (
        <MobileOtpAuth
          mode="login"
          onSuccess={handleAuthSuccess}
          onError={(err) => setFormError(err)}
        />
      )}

      {/* Professional "Or continue with" separator */}
      <div className="relative my-5 flex items-center justify-center">
        <div className="w-full border-t border-slate-200" />
        <span className="bg-white px-3 text-xs uppercase tracking-wider text-slate-400">Or continue with</span>
        <div className="w-full border-t border-slate-200" />
      </div>

      {/* Google Login Button below the form */}
      <div className="w-full flex justify-center">
        <GoogleLoginButton
          text="signin_with"
          disabled={busy}
          onSuccess={handleAuthSuccess}
          onError={(err) => setFormError(err)}
        />
      </div>
    </AuthShell>
  );
}
