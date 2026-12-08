import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';

const KEY = 'skillswap_prefs';
const PrefsContext = createContext(null);

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}

export function PrefsProvider({ children }) {
  const [prefs, setPrefs] = useState(load);
  const setPref = useCallback((k, v) => {
    setPrefs((p) => {
      const next = { ...p, [k]: v };
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);
  const value = useMemo(() => ({ reduceMotion: !!prefs.reduceMotion, setPref }), [prefs, setPref]);
  return (
    <PrefsContext.Provider value={value}>
      <MotionConfig reducedMotion={value.reduceMotion ? 'always' : 'user'}>{children}</MotionConfig>
    </PrefsContext.Provider>
  );
}

export const usePrefs = () => useContext(PrefsContext);
