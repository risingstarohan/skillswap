import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, GraduationCap, Pencil, Plus, Trash2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Modal from '../components/Modal';
import Field from '../components/Field';
import EmptyState from '../components/EmptyState';
import SkillIcon from '../components/SkillIcon';
import StatusBadge from '../components/StatusBadge';
import { SkeletonGrid } from '../components/LoadingSkeleton';
import AnimatedTabs from '../animations/AnimatedTabs';
import Reveal from '../animations/Reveal';
import useFetch from '../hooks/useFetch';
import useReduce from '../hooks/useReduce';
import { useToast } from '../context/ToastContext';
import * as mySkills from '../services/mySkills';
import * as skillsService from '../services/skills';
import { LEVELS, PRIORITIES, cap, errorMessage } from '../utils/format';

export default function MySkills() {
  const toast = useToast();
  const reduce = useReduce();
  const [tab, setTab] = useState('teach');
  const { data, loading, reload } = useFetch(() => mySkills.get(), []);
  const { data: catalogue } = useFetch(() => skillsService.list({ sort: 'name' }), [], { silent: true });
  const { data: cats } = useFetch(() => skillsService.categories(), [], { silent: true });
  const [modal, setModal] = useState(null); // {mode:'add'|'edit'|'new', item?}
  const [skillId, setSkillId] = useState('');
  const [value, setValue] = useState('');
  const [newSkill, setNewSkill] = useState({ name: '', category: '', description: '' });
  const [busy, setBusy] = useState(false);

  const teach = data?.teach || [];
  const learn = data?.learn || [];
  const isTeach = tab === 'teach';
  const list = isTeach ? teach : learn;
  const taken = useMemo(() => new Set(list.map((x) => x.skillId)), [list]);
  const available = (catalogue || []).filter((s) => !taken.has(s.id));
  const defVal = isTeach ? 'BEGINNER' : 'MEDIUM';

  const openAdd = () => { setSkillId(''); setValue(defVal); setModal({ mode: 'add' }); };
  const openEdit = (item) => { setValue(item.level || item.priority); setModal({ mode: 'edit', item }); };
  const close = () => setModal(null);

  const run = async (fn, okMsg) => {
    setBusy(true);
    try { await fn(); toast.success(okMsg); close(); await reload(true); }
    catch (e) { toast.error(errorMessage(e)); }
    finally { setBusy(false); }
  };

  const save = () => {
    if (modal.mode === 'edit') {
      const id = modal.item.id;
      return run(() => (isTeach ? mySkills.updateTeach(id, { level: value }) : mySkills.updateLearn(id, { priority: value })), 'Skill updated');
    }
    if (modal.mode === 'new') {
      return run(async () => {
        const created = await skillsService.create({ name: newSkill.name.trim(), category: newSkill.category.trim(), description: newSkill.description.trim() || undefined });
        await (isTeach ? mySkills.addTeach({ skillId: created.id, level: value }) : mySkills.addLearn({ skillId: created.id, priority: value }));
      }, 'Skill created and added');
    }
    return run(() => (isTeach ? mySkills.addTeach({ skillId: Number(skillId), level: value }) : mySkills.addLearn({ skillId: Number(skillId), priority: value })), 'Skill added');
  };

  const remove = (item) => run(() => (isTeach ? mySkills.removeTeach(item.id) : mySkills.removeLearn(item.id)), 'Skill removed');
  const opts = isTeach ? LEVELS : PRIORITIES;
  const valid = modal?.mode === 'edit' || (modal?.mode === 'new' ? newSkill.name.trim() && newSkill.category.trim() : skillId);

  const panel = loading ? <SkeletonGrid count={3} /> : list.length === 0 ? (
    <EmptyState icon={isTeach ? GraduationCap : BookOpen} title={isTeach ? 'No teaching skills yet' : 'No learning goals yet'} text="Add skills from the catalogue to get matched." action={<button className="btn-primary" onClick={openAdd}><Plus size={16} />Add Skill</button>} />
  ) : (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <AnimatePresence mode="popLayout">
        {list.map((item, i) => (
          <motion.div key={item.id} layout={!reduce} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 10) * 0.05 } }} exit={{ opacity: 0, scale: 0.94 }} whileHover={reduce ? undefined : { y: -4 }} className="card flex items-center gap-3 p-4 transition-shadow hover:shadow-lift">
            <SkillIcon skill={item} />
            <div className="min-w-0 flex-1"><p className="truncate font-semibold text-navy-900">{item.name}</p><p className="mb-1 text-xs text-slate-500">{item.category}</p><StatusBadge status={item.level || item.priority} label={isTeach ? cap(item.level) : `${cap(item.priority)} priority`} /></div>
            <button aria-label="Edit" onClick={() => openEdit(item)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-brand"><Pencil size={16} /></button>
            <button aria-label="Remove" onClick={() => remove(item)} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );

  return (
    <div>
      <PageHeader title="My Skills" subtitle="Manage what you can teach and what you want to learn." actions={<button className="btn-primary" onClick={openAdd}><Plus size={16} />Add Skill</button>} />
      <Reveal>
        <AnimatedTabs groupId="myskills-tabs" value={tab} onChange={setTab} tabs={[{ key: 'teach', label: 'I can teach', count: teach.length }, { key: 'learn', label: 'I want to learn', count: learn.length }]}>{panel}</AnimatedTabs>
      </Reveal>

      <Modal
        open={!!modal} onClose={close}
        title={modal?.mode === 'edit' ? `Edit ${modal.item.name}` : modal?.mode === 'new' ? 'Create new skill' : `Add ${isTeach ? 'teaching' : 'learning'} skill`}
        footer={<><button className="btn-outline" onClick={close}>Cancel</button><button className="btn-primary" disabled={busy || !valid} onClick={save}>{busy ? 'Saving...' : 'Save'}</button></>}
      >
        <div className="space-y-4">
          {modal?.mode === 'add' && (
            <>
              <Field label="Skill"><select className="input" value={skillId} onChange={(e) => setSkillId(e.target.value)}><option value="">Select from catalogue</option>{available.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.category})</option>)}</select></Field>
              <button type="button" className="text-sm font-medium text-brand hover:underline" onClick={() => setModal({ mode: 'new' })}>Cannot find it? Create a new skill</button>
            </>
          )}
          {modal?.mode === 'new' && (
            <>
              <Field label="Name"><input className="input" value={newSkill.name} onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })} /></Field>
              <Field label="Category"><input className="input" list="cat-list" value={newSkill.category} onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })} /><datalist id="cat-list">{(cats || []).map((c) => <option key={c} value={c} />)}</datalist></Field>
              <Field label="Description (optional)"><textarea className="input" value={newSkill.description} onChange={(e) => setNewSkill({ ...newSkill, description: e.target.value })} /></Field>
            </>
          )}
          <Field label={isTeach ? 'Level' : 'Priority'}><select className="input" value={value} onChange={(e) => setValue(e.target.value)}>{opts.map((o) => <option key={o} value={o}>{cap(o)}</option>)}</select></Field>
        </div>
      </Modal>
    </div>
  );
}
