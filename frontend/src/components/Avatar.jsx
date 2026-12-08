import { useState } from 'react';
import { initials } from '../utils/format';

const GRADIENTS = [
  'from-indigo-500 to-violet-500', 'from-blue-500 to-cyan-400', 'from-fuchsia-500 to-pink-500',
  'from-emerald-500 to-teal-400', 'from-amber-500 to-orange-400', 'from-rose-500 to-red-400',
];

function pick(name = '') {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return GRADIENTS[h % GRADIENTS.length];
}

export default function Avatar({ name, src, size = 40, className = '' }) {
  const [broken, setBroken] = useState(false);
  const style = { width: size, height: size, minWidth: size };

  // Resolve backend static paths (e.g., /uploads/avatars/...)
  const resolvedSrc = src?.startsWith('/uploads')
    ? `${import.meta.env.VITE_API_BASE_URL ? import.meta.env.VITE_API_BASE_URL.replace(/\/api\/?$/, '') : 'http://localhost:8080'}${src}`
    : src;

  if (resolvedSrc && !broken) {
    return <img src={resolvedSrc} alt={name || 'avatar'} style={style} onError={() => setBroken(true)} className={`rounded-full object-cover ${className}`} />;
  }
  return (
    <span
      style={{ ...style, fontSize: Math.max(11, size * 0.38) }}
      className={`inline-flex select-none items-center justify-center rounded-full bg-gradient-to-br font-semibold text-white ${pick(name)} ${className}`}
      aria-label={name}
    >
      {initials(name)}
    </span>
  );
}
