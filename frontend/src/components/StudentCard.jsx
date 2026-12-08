import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import Avatar from './Avatar';
import SkillChip from './SkillChip';
import { formatYear } from '../utils/format';

export default function StudentCard({ student, index = 0, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0, transition: { delay: Math.min(index, 12) * 0.05 } }}
      whileHover={{ y: -4 }}
      className="card p-5 transition-shadow hover:shadow-lift"
    >
      <Link to={`/students/${student.id}`} className="flex items-center gap-3">
        <Avatar name={student.fullName} src={student.profilePictureUrl} size={48} />
        <div className="min-w-0">
          <p className="truncate font-semibold text-navy-900">{student.fullName}</p>
          <p className="truncate text-xs text-slate-500">{[student.department, formatYear(student.yearOfStudy)].filter(Boolean).join(' - ')}</p>
        </div>
        {student.averageRating > 0 && (
          <span className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-slate-600"><Star size={13} className="fill-amber-400 text-amber-400" />{Number(student.averageRating).toFixed(1)}</span>
        )}
      </Link>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {(student.teachSkills || []).slice(0, 4).map((s) => <SkillChip key={s.id}>{s.name}</SkillChip>)}
      </div>
      {children && <div className="mt-4 flex gap-2">{children}</div>}
    </motion.div>
  );
}
