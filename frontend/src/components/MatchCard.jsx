import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Send, User } from 'lucide-react';
import Avatar from './Avatar';
import SkillChip from './SkillChip';
import useReduce from '../hooks/useReduce';
import { formatYear } from '../utils/format';

export function MatchRing({ value = 0, size = 64 }) {
  const reduce = useReduce();
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  const color = value >= 80 ? '#16A34A' : value >= 50 ? '#4F46E5' : '#F59E0B';
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E2E8F0" strokeWidth="6" />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: reduce ? c * (1 - value / 100) : c }}
          animate={{ strokeDashoffset: c * (1 - value / 100) }}
          transition={{ duration: reduce ? 0 : 1, ease: 'easeOut', delay: 0.2 }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-navy-900">{value}%</span>
    </div>
  );
}

export default function MatchCard({ match, index = 0, onSend }) {
  const s = match.student;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0, transition: { delay: Math.min(index, 10) * 0.07 } }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -4 }}
      className="card flex flex-col gap-4 p-5 transition-shadow hover:shadow-lift sm:flex-row sm:items-center"
    >
      <div className="flex min-w-0 flex-1 items-start gap-4">
        <Avatar name={s.fullName} src={s.profilePictureUrl} size={56} />
        <div className="min-w-0">
          <p className="font-semibold text-navy-900">{s.fullName}</p>
          <p className="text-xs text-slate-500">{[s.department, formatYear(s.yearOfStudy)].filter(Boolean).join(' - ')}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
            <span>They teach:</span>{match.canLearnFromThem.map((k) => <SkillChip key={k.id}>{k.name}</SkillChip>)}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
            <span>They want:</span>{match.canTeachThem.map((k) => <SkillChip key={k.id} tone="learn">{k.name}</SkillChip>)}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
        <div className="flex items-center gap-2"><MatchRing value={match.matchPercentage} /><span className="text-xs text-slate-500">Match</span></div>
        <div className="flex gap-2">
          <Link to={`/students/${s.id}`} className="btn-outline !px-3 !py-1.5 text-xs"><User size={14} />View Profile</Link>
          <button onClick={() => onSend?.(match)} className="btn-primary !px-3 !py-1.5 text-xs"><Send size={14} />Send Request</button>
        </div>
      </div>
    </motion.div>
  );
}
