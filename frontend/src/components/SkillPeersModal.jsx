import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, BookOpen, ExternalLink, GraduationCap, Loader2, Send, Star, Users } from 'lucide-react';
import Modal from './Modal';
import Avatar from './Avatar';
import StarRating from './StarRating';
import SkillIcon from './SkillIcon';
import EmptyState from './EmptyState';
import { useAuth } from '../context/AuthContext';
import * as skillsService from '../services/skills';
import { cap, formatYear } from '../utils/format';

export default function SkillPeersModal({ open, onClose, skill, onConnectStudent }) {
  const { user } = useAuth();
  const [tab, setTab] = useState('teach'); // 'teach' | 'learn'
  const [peers, setPeers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !skill?.id) return;
    let alive = true;
    setLoading(true);

    skillsService
      .students(skill.id, tab)
      .then((data) => {
        if (!alive) return;
        // Filter out current user from the list
        const filtered = (data || []).filter((s) => s.id !== user?.id);
        setPeers(filtered);
      })
      .catch((err) => {
        console.error('Failed to load peers for skill:', err);
        if (alive) setPeers([]);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [open, skill?.id, tab, user?.id]);

  if (!skill) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={
        <div className="flex items-center gap-2.5">
          <SkillIcon skill={skill} size={32} />
          <div>
            <h3 className="text-base font-bold text-navy-900 leading-tight">
              Connect with students who have {skill.name}
            </h3>
            <p className="text-xs text-slate-500 font-normal">
              Browse students with this skill and send an exchange request to learn or practice together.
            </p>
          </div>
        </div>
      }
      footer={
        <button className="btn-outline" onClick={onClose}>
          Close
        </button>
      }
    >
      <div className="space-y-4">
        {/* Toggle between students who teach and students who want to learn */}
        <div className="flex rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setTab('teach')}
            className={`flex-1 rounded-lg py-1.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              tab === 'teach'
                ? 'bg-white text-navy-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GraduationCap size={15} className={tab === 'teach' ? 'text-brand' : 'text-slate-400'} />
            Can Teach ({tab === 'teach' ? peers.length : '...'})
          </button>

          <button
            type="button"
            onClick={() => setTab('learn')}
            className={`flex-1 rounded-lg py-1.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              tab === 'learn'
                ? 'bg-white text-navy-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen size={15} className={tab === 'learn' ? 'text-brand' : 'text-slate-400'} />
            Want to Learn ({tab === 'learn' ? peers.length : '...'})
          </button>
        </div>

        {/* Peer list */}
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400">
            <Loader2 className="animate-spin text-brand" size={28} />
            <p className="text-xs">Finding students with {skill.name}...</p>
          </div>
        ) : peers.length === 0 ? (
          <EmptyState
            icon={Users}
            title={tab === 'teach' ? 'No other mentors yet' : 'No learners yet'}
            text={
              tab === 'teach'
                ? `No other students are currently offering to teach ${skill.name}. You can add it to your profile to mentor others!`
                : `No other students are currently looking to learn ${skill.name}.`
            }
          />
        ) : (
          <div className="max-h-[380px] overflow-y-auto space-y-2.5 pr-1">
            <AnimatePresence>
              {peers.map((s, idx) => {
                // Find skill level or priority if available
                const userTeachSkill = s.teachSkills?.find((k) => k.skillId === skill.id || k.id === skill.id);
                const userLearnSkill = s.learnSkills?.find((k) => k.skillId === skill.id || k.id === skill.id);
                const level = userTeachSkill?.level;
                const priority = userLearnSkill?.priority;

                return (
                  <motion.div
                    key={s.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0, transition: { delay: idx * 0.04 } }}
                    className="p-3 rounded-xl border border-slate-100 hover:border-slate-200 bg-white hover:shadow-sm transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Link to={`/students/${s.id}`} onClick={onClose}>
                        <Avatar name={s.fullName} src={s.profilePictureUrl} size={42} />
                      </Link>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/students/${s.id}`}
                            onClick={onClose}
                            className="font-semibold text-sm text-navy-900 hover:text-brand truncate"
                          >
                            {s.fullName}
                          </Link>
                          {level && (
                            <span className="bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                              {cap(level)}
                            </span>
                          )}
                          {priority && (
                            <span className="bg-amber-50 text-amber-700 ring-1 ring-amber-200 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                              {cap(priority)} Priority
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-500 truncate">
                          {[formatYear(s.yearOfStudy), s.department, s.college].filter(Boolean).join(' • ') ||
                            'Student'}
                        </p>

                        <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                          <span className="flex items-center gap-1 text-amber-500 font-semibold">
                            <Star size={12} fill="currentColor" />
                            {s.averageRating ? Number(s.averageRating).toFixed(1) : 'New'}
                          </span>
                          <span>•</span>
                          <span>{s.completedExchanges ?? 0} exchanges</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      <Link
                        to={`/students/${s.id}`}
                        onClick={onClose}
                        className="btn-outline !px-2.5 !py-1 text-xs text-slate-600 flex items-center gap-1"
                        title="View profile"
                      >
                        <ExternalLink size={12} />
                        Profile
                      </Link>

                      <button
                        onClick={() => {
                          onConnectStudent?.(s, skill);
                        }}
                        className="btn-primary !px-3 !py-1 text-xs flex items-center gap-1.5 shadow-sm"
                      >
                        <Send size={12} />
                        Connect
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </Modal>
  );
}
