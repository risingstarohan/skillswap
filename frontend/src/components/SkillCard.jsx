import { motion } from 'framer-motion';
import { BookOpen, Check, GraduationCap, Users } from 'lucide-react';
import SkillIcon from './SkillIcon';
import useReduce from '../hooks/useReduce';

export default function SkillCard({ skill, index = 0, teaching, learning, onTeach, onLearn, onConnect }) {
  const reduce = useReduce();
  const peerCount = skill.teacherCount ?? 0;

  return (
    <motion.div
      layout={!reduce}
      initial={{ opacity: 0, y: reduce ? 0 : 20, scale: reduce ? 1 : 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: Math.min(index, 12) * 0.04 } }}
      exit={{ opacity: 0, scale: reduce ? 1 : 0.95, transition: { duration: 0.15 } }}
      whileHover={reduce ? undefined : { y: -4 }}
      className="card flex flex-col p-5 transition-all hover:shadow-lift border border-slate-100"
    >
      <div className="flex items-start gap-3">
        <SkillIcon skill={skill} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold text-navy-900">{skill.name}</h3>
          <p className="text-xs text-slate-500">{skill.category}</p>
        </div>

        {peerCount > 0 ? (
          <button
            type="button"
            onClick={() => onConnect?.(skill)}
            className="rounded-full bg-indigo-50 hover:bg-indigo-100/80 border border-indigo-200/80 px-2.5 py-0.5 text-xs font-semibold text-brand transition-colors flex items-center gap-1 shrink-0"
            title="Click to view and connect with students who have this skill"
          >
            <Users size={12} />
            {peerCount} {peerCount === 1 ? 'peer' : 'peers'}
          </button>
        ) : (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500 shrink-0">
            0 peers
          </span>
        )}
      </div>

      <p className="mt-3 line-clamp-2 min-h-[2.5rem] text-sm text-slate-600">
        {skill.description || 'No description yet.'}
      </p>

      {/* Primary Connect Option: View & connect with peers who have this skill */}
      <button
        type="button"
        onClick={() => onConnect?.(skill)}
        className="mt-3.5 w-full btn-outline !border-indigo-200 !bg-indigo-50/60 hover:!bg-indigo-100 !text-brand !py-1.5 text-xs flex items-center justify-center gap-1.5 font-semibold transition-colors shadow-2xs"
      >
        <Users size={14} className="text-brand" />
        Connect with Users ({peerCount})
      </button>

      {/* Quick profile actions */}
      <div className="mt-2.5 flex gap-2">
        <button
          disabled={teaching}
          onClick={() => onTeach?.(skill)}
          className="btn-outline flex-1 !px-2 !py-1.5 text-xs disabled:opacity-60"
        >
          {teaching ? <Check size={14} /> : <GraduationCap size={14} />}
          {teaching ? 'Teaching' : 'I can teach'}
        </button>

        <button
          disabled={learning}
          onClick={() => onLearn?.(skill)}
          className="btn-primary flex-1 !px-2 !py-1.5 text-xs disabled:opacity-60"
        >
          {learning ? <Check size={14} /> : <BookOpen size={14} />}
          {learning ? 'Learning' : 'I want to learn'}
        </button>
      </div>
    </motion.div>
  );
}
