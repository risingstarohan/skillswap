import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import Field from '../components/Field';
import GoogleLoginButton from '../components/auth/GoogleLoginButton';
import MobileOtpAuth from '../components/MobileOtpAuth';
import { useAuth } from '../context/AuthContext';
import { errorMessage, fieldErrors } from '../utils/format';

export default function Register() {
  const { register, isAuthenticated, role, loading } = useAuth();
  const navigate = useNavigate();
  const [authMethod, setAuthMethod] = useState('email'); // 'email' | 'phone'
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '', college: '', department: '', yearOfStudy: '' });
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
      navigate('/dashboard', { replace: true });
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = 'Full name is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email address';
    if (form.password.length < 8) errs.password = 'Password must be at least 8 characters';
    if (form.confirm !== form.password) errs.confirm = 'Passwords do not match';
    setErrors(errs);
    setFormError('');
    if (Object.keys(errs).length) return;

    setBusy(true);
    try {
      const body = { fullName: form.fullName.trim(), email: form.email.trim(), password: form.password };
      if (form.college.trim()) body.college = form.college.trim();
      if (form.department.trim()) body.department = form.department.trim();
      if (form.yearOfStudy) body.yearOfStudy = Number(form.yearOfStudy);
      const res = await register(body);
      handleAuthSuccess(res);
    } catch (err) {
      setErrors(fieldErrors(err));
      setFormError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Join Our Community"
      subtitle="Create your account and start exchanging skills today."
      tagline="Learn. Teach. Grow."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand hover:underline">
            Login
          </Link>
        </>
      }
    >
      <h1 className="mb-1 text-2xl font-bold text-navy-900">Create Account</h1>
      <p className="mb-5 text-sm text-slate-500">Choose your preferred signup method.</p>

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
          <Field label="Full Name" error={errors.fullName}>
            <input className="input" placeholder="e.g. Alex Rivera" value={form.fullName} onChange={set('fullName')} />
          </Field>
          <Field label="Email Address" error={errors.email}>
            <input type="email" autoComplete="email" className="input" placeholder="e.g. alex@college.edu" value={form.email} onChange={set('email')} />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Password" error={errors.password}>
              <div className="relative">
                <input type={show ? 'text' : 'password'} autoComplete="new-password" className="input pr-10" placeholder="At least 8 chars" value={form.password} onChange={set('password')} />
                <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
              </div>
            </Field>
            <Field label="Confirm Password" error={errors.confirm}>
              <input type={show ? 'text' : 'password'} autoComplete="new-password" className="input" placeholder="Re-enter password" value={form.confirm} onChange={set('confirm')} />
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="College">
              <input className="input" placeholder="e.g. ABES EC" value={form.college} onChange={set('college')} />
            </Field>
            <Field label="Department">
              <input className="input" placeholder="e.g. CSE AIML" value={form.department} onChange={set('department')} />
            </Field>
            <Field label="Year">
              <select className="input" value={form.yearOfStudy} onChange={set('yearOfStudy')}>
                <option value="">Select year</option>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
            </Field>
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full !py-2.5 disabled:opacity-70">
            {busy && <Loader2 size={16} className="animate-spin" />} {busy ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
      ) : (
        <MobileOtpAuth
          mode="signup"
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
          text="signup_with"
          disabled={busy}
          onSuccess={handleAuthSuccess}
          onError={(err) => setFormError(err)}
        />
      </div>
    </AuthShell>
  );
}
