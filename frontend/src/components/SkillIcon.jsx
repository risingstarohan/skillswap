const TONES = [
  'from-indigo-500 to-violet-500', 'from-blue-500 to-cyan-400', 'from-emerald-500 to-teal-400',
  'from-amber-500 to-orange-400', 'from-fuchsia-500 to-pink-500', 'from-rose-500 to-red-400',
];

export default function SkillIcon({ skill, size = 48 }) {
  const name = skill?.name || '?';
  let h = 0;
  for (const c of skill?.category || name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const ic = skill?.icon && [...skill.icon].length <= 2 ? skill.icon : null;
  return (
    <span
      style={{ width: size, height: size, minWidth: size, fontSize: size * 0.45 }}
      className={`inline-flex items-center justify-center rounded-xl bg-gradient-to-br font-bold text-white ${TONES[h % TONES.length]}`}
    >
      {ic || name.charAt(0).toUpperCase()}
    </span>
  );
}
