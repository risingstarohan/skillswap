const TONES = {
  teach: 'bg-indigo-50 text-indigo-700',
  learn: 'bg-violet-50 text-violet-700',
  green: 'bg-green-50 text-green-700',
  amber: 'bg-amber-50 text-amber-700',
  slate: 'bg-slate-100 text-slate-600',
};

export default function SkillChip({ children, tone = 'teach', className = '' }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${TONES[tone]} ${className}`}>{children}</span>;
}
