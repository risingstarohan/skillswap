import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Avatar from './Avatar';
import SkillChip from './SkillChip';
import StatusBadge from './StatusBadge';
import { formatDate } from '../utils/format';

// perspective: 'received' shows the sender, 'sent' shows the receiver
export default function RequestCard({ request, perspective = 'received', index = 0, actions }) {
  const other = perspective === 'received' ? request.sender : request.receiver;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0, transition: { delay: Math.min(index, 10) * 0.05 } }}
      exit={{ opacity: 0, x: -20 }}
      whileHover={{ y: -3 }}
      className="card p-4 transition-shadow hover:shadow-lift sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-4">
        <Link to={`/students/${other?.id}`} className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar name={other?.fullName} src={other?.profilePictureUrl} size={48} />
          <div className="min-w-0">
            <p className="truncate font-semibold text-navy-900">{other?.fullName}</p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
              <SkillChip>{perspective === 'received' ? request.offeredSkill?.name : request.wantedSkill?.name}</SkillChip>
              <ArrowRight size={12} className="text-slate-400" />
              <SkillChip tone="learn">{perspective === 'received' ? request.wantedSkill?.name : request.offeredSkill?.name}</SkillChip>
            </div>
          </div>
        </Link>
        <div className="flex flex-col items-end gap-1.5">
          <span className="text-xs text-slate-400">{formatDate(request.createdAt)}</span>
          <StatusBadge status={request.status} />
        </div>
      </div>
      {request.message && <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">{request.message}</p>}
      {actions && <div className="mt-3 flex flex-wrap justify-end gap-2">{actions}</div>}
    </motion.div>
  );
}
