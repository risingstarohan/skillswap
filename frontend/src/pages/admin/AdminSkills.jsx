import { useState } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Pencil, Plus, Trash2 } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import Modal from '../../components/Modal';
import Field from '../../components/Field';
import EmptyState from '../../components/EmptyState';
import SkillIcon from '../../components/SkillIcon';
import { Skeleton } from '../../components/LoadingSkeleton';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import * as skills from '../../services/skills';
import { errorMessage, fieldErrors } from '../../utils/format';

const EMPTY = { name: '', category: '', description: '', icon: '' };

export default function AdminSkills() {
  const toast = useToast();
  const { data, loading, reload } = useFetch(() => skills.list({ sort: 'name' }), []);
  const [form, setForm] = useState(null); // null | { id?, ...fields }
  const [errors, setErrors] = useState({});
  const [del, setDel] = useState(null);
  const [saving, setSaving] = useState(false);
  const list = data || [];

  const openForm = (s) => { setErrors({}); setForm(s ? { id: s.id, name: s.name, category: s.category || '', description: s.description || '', icon: s.icon || '' } : { ...EMPTY }); };
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.category.trim()) errs.category = 'Category is required';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const body = { name: form.name.trim(), category: form.category.trim(), description: form.description.trim() || undefined, icon: form.icon.trim() || undefined };
    setSaving(true);
    try {
      if (form.id) await skills.update(form.id, body); else await skills.create(body);
      toast.success(form.id ? 'Skill updated' : 'Skill added');
      setForm(null);
      await reload(true);
    } catch (e) {
      setErrors(fieldErrors(e));
      toast.error(e?.response?.status === 409 ? 'A skill with this name already exists' : errorMessage(e));
    } finally { setSaving(false); }
  };

  const confirmDelete = async () => {
    setSaving(true);
    try { await skills.remove(del.id); toast.success('Skill deleted'); setDel(null); await reload(true); }
    catch (e) { toast.error(errorMessage(e)); } finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeader title="Skills" subtitle="Manage the skills catalogue." actions={<button className="btn-primary" onClick={() => openForm(null)}><Plus size={16} />Add skill</button>} />
      {loading ? (
        <div className="card space-y-3 p-5">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
      ) : list.length === 0 ? (
        <EmptyState icon={GraduationCap} title="No skills yet" text="Add the first skill to the catalogue." action={<button className="btn-primary" onClick={() => openForm(null)}><Plus size={16} />Add skill</button>} />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
              <tr><th className="px-4 py-3">Skill</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Description</th><th className="px-4 py-3">Teachers</th><th className="px-4 py-3 text-right">Actions</th></tr>
            </thead>
            <tbody>
              {list.map((s, i) => (
                <motion.tr key={s.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0, transition: { delay: Math.min(i, 12) * 0.04 } }} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                  <td className="px-4 py-3"><div className="flex items-center gap-3"><SkillIcon skill={s} size={34} /><span className="font-medium text-navy-900">{s.name}</span></div></td>
                  <td className="px-4 py-3 text-slate-600">{s.category}</td>
                  <td className="max-w-xs truncate px-4 py-3 text-slate-500">{s.description}</td>
                  <td className="px-4 py-3 text-slate-600">{s.teacherCount ?? 0}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button className="btn-outline !px-3 !py-1.5 text-xs" onClick={() => openForm(s)}><Pencil size={14} />Edit</button>
                      <button className="btn-outline !px-3 !py-1.5 text-xs !text-red-600" onClick={() => setDel(s)}><Trash2 size={14} />Delete</button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={!!form} onClose={() => !saving && setForm(null)} title={form?.id ? 'Edit skill' : 'Add skill'}
        footer={<><button className="btn-outline" disabled={saving} onClick={() => setForm(null)}>Cancel</button><button className="btn-primary" disabled={saving} onClick={save}>{saving ? 'Saving...' : 'Save'}</button></>}>
        {form && (
          <div className="space-y-4">
            <Field label="Name" error={errors.name}><input className="input" value={form.name} onChange={set('name')} autoFocus /></Field>
            <Field label="Category" error={errors.category}><input className="input" value={form.category} onChange={set('category')} /></Field>
            <Field label="Description" error={errors.description}><textarea className="input min-h-[80px]" value={form.description} onChange={set('description')} /></Field>
            <Field label="Icon" hint="Optional emoji, e.g. a single character" error={errors.icon}><input className="input" value={form.icon} onChange={set('icon')} maxLength={8} /></Field>
          </div>
        )}
      </Modal>

      <Modal open={!!del} onClose={() => !saving && setDel(null)} title="Delete skill" size="sm"
        footer={<><button className="btn-outline" disabled={saving} onClick={() => setDel(null)}>Cancel</button><button className="btn-primary !bg-red-600 hover:!bg-red-700" disabled={saving} onClick={confirmDelete}>{saving ? 'Deleting...' : 'Delete'}</button></>}>
        <p className="text-sm text-slate-600">Delete <b>{del?.name}</b>? This cannot be undone.</p>
      </Modal>
    </div>
  );
}
