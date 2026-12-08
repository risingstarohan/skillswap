import { motion } from 'framer-motion';
import { Calendar, Clock, Link2, MapPin, Radio, Video } from 'lucide-react';
import Avatar from './Avatar';
import StatusBadge from './StatusBadge';
import { formatRange, formatTime } from '../utils/format';

export default function SessionCard({ session, index = 0, actions, highlight }) {
  const online = session.mode === 'ONLINE';
  const isLive = session.status === 'LIVE';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0, transition: { delay: Math.min(index, 10) * 0.05 } }}
      exit={{ opacity: 0, x: -20 }}
      whileHover={{ y: -3 }}
      className={`card p-4 transition-all hover:shadow-lift sm:p-5 relative ${
        isLive
          ? 'border-red-400/60 ring-2 ring-red-400/40 bg-gradient-to-r from-red-50/20 via-white to-white'
          : highlight
          ? 'ring-2 ring-brand/40'
          : ''
      }`}
    >
      {/* Live top banner if session is currently active */}
      {isLive && (
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-red-600 bg-red-50 w-fit px-2 py-0.5 rounded-full border border-red-200">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
          </span>
          <span>VIDEO CALL IN PROGRESS</span>
        </div>
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-navy-900 flex items-center gap-2">
            {session.title}
          </h3>
          {session.skillSummary && <p className="text-xs text-slate-500">{session.skillSummary}</p>}
          {session.description && (
            <p className="mt-1 text-xs text-slate-600 line-clamp-2 bg-slate-50 p-1.5 rounded-md border border-slate-100">
              {session.description}
            </p>
          )}
        </div>
        <div className="flex shrink-0 gap-1.5">
          <StatusBadge status={session.mode} />
          <StatusBadge status={session.status} />
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-sm text-slate-600">
        <Avatar name={session.partner?.fullName} src={session.partner?.profilePictureUrl} size={28} />
        <span className="font-medium text-slate-700">{session.partner?.fullName}</span>
        {session.proposedBy?.id === session.partner?.id && (
          <span className="text-[11px] text-slate-400">(Host)</span>
        )}
      </div>

      <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600">
        <Calendar size={14} className="text-slate-400" />
        {formatRange(session.scheduledStart, session.scheduledEnd)}
      </p>

      {/* Started/Completed info */}
      {session.startedAt && (
        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
          <Clock size={12} className="text-slate-400" />
          Started: {formatTime(session.startedAt)}
          {session.completedAt && ` • Finished: ${formatTime(session.completedAt)}`}
        </p>
      )}

      {session.meetingLink && (
        <p className="mt-1 flex items-center gap-1.5 text-sm">
          {online ? <Video size={14} className="text-slate-400" /> : <MapPin size={14} className="text-slate-400" />}
          {/^https?:/i.test(session.meetingLink) ? (
            <span className="inline-flex items-center gap-1 truncate text-xs text-indigo-600">
              <Radio size={12} className="text-indigo-500 shrink-0" />
              Jitsi Live Video Room: <span className="font-mono text-slate-700">{session.meetingRoomId || 'SkillSwap Room'}</span>
            </span>
          ) : (
            <span className="text-slate-600 text-xs">{session.meetingLink}</span>
          )}
        </p>
      )}

      {actions && <div className="mt-4 flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-100">{actions}</div>}
    </motion.div>
  );
}
