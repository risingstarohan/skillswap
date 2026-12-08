import { useReducedMotion } from 'framer-motion';
import { usePrefs } from '../context/PrefsContext';

// true when the OS or the in-app preference asks for reduced motion
export default function useReduce() {
  const system = useReducedMotion();
  const { reduceMotion } = usePrefs();
  return !!(system || reduceMotion);
}
