import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, Users } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Modal from '../components/Modal';
import Field from '../components/Field';
import SkillCard from '../components/SkillCard';
import SkillPeersModal from '../components/SkillPeersModal';
import SendRequestModal from '../components/SendRequestModal';
import EmptyState from '../components/EmptyState';
import { SkeletonGrid } from '../components/LoadingSkeleton';
import Reveal from '../animations/Reveal';
import useFetch from '../hooks/useFetch';
import useDebounce from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';
import * as skillsService from '../services/skills';
import * as mySkills from '../services/mySkills';
import { LEVELS, PRIORITIES, cap, errorMessage } from '../utils/format';

export default function BrowseSkills() {
  const toast = useToast();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('name');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const dq = useDebounce(q, 350);
  const { data: cats } = useFetch(() => skillsService.categories(), [], { silent: true });
  const { data: mine, reload: reloadMine } = useFetch(() => mySkills.get(), [], { silent: true });
  const { data: skills, loading } = useFetch(() => skillsService.list({ q: dq, category, sort }), [dq, category, sort]);

  const [pick, setPick] = useState(null); // {skill, type}
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);

  // Skill peers & connect modal states
  const [peerSkill, setPeerSkill] = useState(null);
  const [requestTarget, setRequestTarget] = useState(null); // { student, initialWantedSkill }

  const teachIds = new Set((mine?.teach || []).map((x) => x.skillId));
  const learnIds = new Set((mine?.learn || []).map((x) => x.skillId));
  const start = (type) => (skill) => {
    setPick({ skill, type });
    setValue(type === 'teach' ? 'BEGINNER' : 'MEDIUM');
  };

  const confirm = async () => {
    setBusy(true);
    try {
      if (pick.type === 'teach') await mySkills.addTeach({ skillId: pick.skill.id, level: value });
      else await mySkills.addLearn({ skillId: pick.skill.id, priority: value });
      toast.success(`${pick.skill.name} added`);
      setPick(null);
      reloadMine(true);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const handleConnectFromPeers = (student, skill) => {
    setPeerSkill(null);
    setRequestTarget({ student, initialWantedSkill: skill });
  };

  const allSkills = skills || [];
  const filteredSkills = onlyAvailable
    ? allSkills.filter((s) => (s.teacherCount ?? 0) > 0)
    : allSkills;

  return (
    <div>
      <PageHeader
        title="Browse Skills"
        subtitle="Discover skills and connect directly with other students who teach or learn them."
      />

      <Reveal>
        <div className="card mb-4 flex flex-wrap items-center gap-3 p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="input !pl-9"
              placeholder="Search skills (e.g. React, Spring Boot, Python)..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <select className="input !w-auto" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="name">Name (A-Z)</option>
            <option value="category">Category</option>
            <option value="popular">Most popular (most peers)</option>
          </select>

          <button
            type="button"
            onClick={() => setOnlyAvailable((prev) => !prev)}
            className={`rounded-xl px-3 py-2 text-xs font-semibold flex items-center gap-1.5 border transition-all ${onlyAvailable
                ? 'bg-brand text-white border-brand shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
          >
            <Users size={14} />
            With available peers
          </button>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {['', ...(cats || [])].map((c) => (
            <motion.button
              key={c || 'all'}
              whileTap={{ scale: 0.95 }}
              onClick={() => setCategory(c)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${category === c
                  ? 'bg-brand text-white shadow-sm'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
                }`}
            >
              {c || 'All Categories'}
            </motion.button>
          ))}
        </div>
      </Reveal>

      {loading && !skills ? (
        <SkeletonGrid />
      ) : !filteredSkills?.length ? (
        <EmptyState
          icon={Users}
          title="No matching skills found"
          text={
            onlyAvailable
              ? 'No skills with available peers found matching your filter. Try turning off "With available peers".'
              : 'Try a different search term or category.'
          }
        />
      ) : (
        <motion.div layout className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredSkills.map((s, i) => (
              <SkillCard
                key={s.id}
                skill={s}
                index={i}
                teaching={teachIds.has(s.id)}
                learning={learnIds.has(s.id)}
                onTeach={start('teach')}
                onLearn={start('learn')}
                onConnect={(skill) => setPeerSkill(skill)}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Add Skill to Profile Modal */}
      <Modal
        open={!!pick}
        onClose={() => setPick(null)}
        size="sm"
        title={pick ? `${pick.type === 'teach' ? 'Teach' : 'Learn'} ${pick.skill.name}` : ''}
        footer={
          <>
            <button className="btn-outline" onClick={() => setPick(null)}>
              Cancel
            </button>
            <button className="btn-primary" disabled={busy} onClick={confirm}>
              {busy ? 'Adding...' : 'Add to My Skills'}
            </button>
          </>
        }
      >
        <Field label={pick?.type === 'teach' ? 'Your proficiency level' : 'Learning priority'}>
          <select className="input" value={value} onChange={(e) => setValue(e.target.value)}>
            {(pick?.type === 'teach' ? LEVELS : PRIORITIES).map((o) => (
              <option key={o} value={o}>
                {cap(o)}
              </option>
            ))}
          </select>
        </Field>
      </Modal>

      {/* Connect with Users Having this Skill Modal */}
      <SkillPeersModal
        open={!!peerSkill}
        onClose={() => setPeerSkill(null)}
        skill={peerSkill}
        onConnectStudent={handleConnectFromPeers}
      />

      {/* Direct Exchange Request Modal pre-populated with student and skill */}
      <SendRequestModal
        open={!!requestTarget}
        onClose={() => setRequestTarget(null)}
        student={requestTarget?.student}
        initialWantedSkill={requestTarget?.initialWantedSkill}
      />
    </div>
  );
}
