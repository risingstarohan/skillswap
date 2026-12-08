import { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

/**
 * GoogleLoginButton - integrates official Google Identity Services using @react-oauth/google.
 * Communicates with Spring Boot backend via existing AuthContext and API service.
 */
export default function GoogleLoginButton({
  onSuccess,
  onError,
  text = 'signin_with',
  shape = 'rectangular',
  theme = 'outline',
  size = 'large',
  width = '100%',
  disabled = false,
}) {
  const { googleLogin } = useAuth();
  const [processing, setProcessing] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleGoogleSuccess = async (credentialResponse) => {
    if (processing || disabled) return;

    const idToken = credentialResponse?.credential;
    if (!idToken) {
      const msg = 'No credential received from Google Identity Services';
      setLocalError(msg);
      onError?.(msg);
      return;
    }

    setProcessing(true);
    setLocalError('');

    try {
      // Send verified Google ID token to Spring Boot backend: POST /api/auth/google
      const result = await googleLogin({ idToken });
      onSuccess?.(result);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        'Google authentication failed. Please try again.';
      setLocalError(msg);
      onError?.(msg);
    } finally {
      setProcessing(false);
    }
  };

  const handleGoogleError = () => {
    const msg = 'Google Sign-In failed or was cancelled. Please check popup permissions.';
    setLocalError(msg);
    onError?.(msg);
  };

  return (
    <div className="w-full flex flex-col items-center">
      {localError && (
        <div
          role="alert"
          className="w-full mb-3 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700 text-left"
        >
          {localError}
        </div>
      )}

      <div className="relative w-full flex justify-center">
        {/* Loading overlay to prevent repeated submissions */}
        {processing && (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-white/80 backdrop-blur-sm border border-slate-200 shadow-sm">
            <Loader2 size={18} className="animate-spin text-brand mr-2" />
            <span className="text-xs font-semibold text-slate-700">Verifying Google Account...</span>
          </div>
        )}

        <div className={`w-full flex justify-center ${processing || disabled ? 'pointer-events-none opacity-60' : ''}`}>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={handleGoogleError}
            useOneTap={false}
            text={text}
            shape={shape}
            theme={theme}
            size={size}
            width={width}
            auto_select={false}
          />
        </div>
      </div>
    </div>
  );
}
