import { useState, useEffect, useRef } from 'react';
import { Smartphone, Loader2, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Field from './Field';

const MSG91_SCRIPTS = [
  'https://verify.msg91.com/otp-provider.js',
  'https://verify.phone91.com/otp-provider.js',
];

export default function MobileOtpAuth({ mode = 'login', onSuccess, onError }) {
  const { verifyMsg91Otp } = useAuth();
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [college, setCollege] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const scriptLoadingRef = useRef(false);

  // Dynamically load MSG91 script
  useEffect(() => {
    if (window.initSendOTP) {
      setScriptLoaded(true);
      return;
    }
    if (scriptLoadingRef.current) return;
    scriptLoadingRef.current = true;

    let index = 0;
    function attemptLoad() {
      const s = document.createElement('script');
      s.src = MSG91_SCRIPTS[index];
      s.async = true;
      s.onload = () => {
        setScriptLoaded(true);
      };
      s.onerror = () => {
        index++;
        if (index < MSG91_SCRIPTS.length) {
          attemptLoad();
        } else {
          console.warn('MSG91 script failed to load from all endpoints');
        }
      };
      document.head.appendChild(s);
    }

    attemptLoad();
  }, []);

  const handleLaunchOtp = (e) => {
    e?.preventDefault();
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    if (cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit mobile number');
      return;
    }
    if (mode === 'signup' && !fullName.trim()) {
      setError('Please enter your full name');
      return;
    }

    setError('');

    const widgetId = import.meta.env.VITE_MSG91_WIDGET_ID || '366b41655154313436343037';
    const tokenAuth = import.meta.env.VITE_MSG91_TOKEN_AUTH || '594100TeyQDAW86b0919b2P1';
    const fullPhone = cleanPhone.length === 10 ? '91' + cleanPhone : cleanPhone;

    const configuration = {
      widgetId,
      tokenAuth,
      identifier: fullPhone,
      exposeMethods: false,
      success: async (data) => {
        console.log('OTP verified successfully, token received:', data);
        setBusy(true);
        try {
          const token = typeof data === 'string' ? data : (data?.message || data?.token || data?.accessToken);
          if (!token) {
            throw new Error('No access token received from OTP verification');
          }

          const res = await verifyMsg91Otp({
            accessToken: token,
            phone: cleanPhone,
            fullName: fullName.trim() || undefined,
            college: college.trim() || undefined,
          });

          onSuccess?.(res);
        } catch (err) {
          const msg =
            err?.response?.data?.message ||
            err?.response?.data?.error ||
            err?.message ||
            'OTP verification failed. Please try again.';
          setError(msg);
          onError?.(msg);
        } finally {
          setBusy(false);
        }
      },
      failure: (err) => {
        console.warn('OTP failure:', err);
        const msg = err?.message || err?.error || 'OTP verification was cancelled or failed.';
        setError(msg);
        onError?.(msg);
        setBusy(false);
      },
    };

    if (typeof window.initSendOTP === 'function') {
      try {
        window.initSendOTP(configuration);
      } catch (err) {
        console.error('Error invoking initSendOTP:', err);
        setError('Error launching OTP verification: ' + err.message);
      }
    } else {
      setError('OTP verification service is initializing. Please wait a moment and try again.');
    }
  };

  return (
    <form onSubmit={handleLaunchOtp} className="space-y-3.5">
      {error && (
        <div role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700 border border-red-100">
          {error}
        </div>
      )}

      {mode === 'signup' && (
        <Field label="Full Name">
          <input
            type="text"
            className="input"
            placeholder="Enter your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        </Field>
      )}

      <Field label="Mobile Number">
        <div className="relative flex items-center">
          <span className="absolute left-3 flex items-center gap-1.5 text-xs font-semibold text-slate-500 border-r border-slate-200 pr-2">
            <span>🇮🇳</span> +91
          </span>
          <input
            type="tel"
            className="input !pl-20 !pr-10 font-mono tracking-wider"
            placeholder="98765 43210"
            maxLength={10}
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
            autoFocus
            required
          />
          <Smartphone size={16} className="absolute right-3 text-slate-400" />
        </div>
      </Field>

      {mode === 'signup' && (
        <Field label="College / University (Optional)">
          <input
            type="text"
            className="input"
            placeholder="e.g. ABES Engineering College"
            value={college}
            onChange={(e) => setCollege(e.target.value)}
          />
        </Field>
      )}

      <button
        type="submit"
        disabled={busy || phone.length < 10}
        className="btn-primary w-full !py-2.5 flex items-center justify-center gap-2 disabled:opacity-60"
      >
        {busy ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>Verifying OTP...</span>
          </>
        ) : (
          <>
            <ShieldCheck size={16} />
            <span>Verify via OTP</span>
            <ArrowRight size={16} />
          </>
        )}
      </button>
    </form>
  );
}
