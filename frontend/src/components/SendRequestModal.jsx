import { useEffect, useState } from 'react';
import Modal from './Modal';
import Field from './Field';
import * as matchesService from '../services/matches';
import * as mySkillsService from '../services/mySkills';
import * as requestsService from '../services/exchangeRequests';
import * as studentsService from '../services/students';
import { useToast } from '../context/ToastContext';
import { errorMessage } from '../utils/format';

/** Choose offered (my teach) + wanted (their teach) skill and POST /exchange-requests. */
export default function SendRequestModal({ open, onClose, student, match, initialWantedSkill, onSent }) {
  const toast = useToast();
  const [mine, setMine] = useState([]);
  const [theirs, setTheirs] = useState([]);
  const [offered, setOffered] = useState('');
  const [wanted, setWanted] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !student) return undefined;
    let alive = true;
    setLoading(true);
    setMessage('');
    (async () => {
      try {
        const [my, m, full] = await Promise.all([
          mySkillsService.get(),
          match ? Promise.resolve([match]) : matchesService.list().catch(() => []),
          student.teachSkills ? Promise.resolve(student) : studentsService.get(student.id),
        ]);
        if (!alive) return;
        const myTeach = (my.teach || []).map((s) => ({ id: s.skillId, name: s.name }));
        let theirTeach = (full.teachSkills || []).map((s) => ({ id: s.skillId, name: s.name }));
        const mm = m.find((x) => x.student?.id === student.id);
        if (mm) {
          const ids = new Set(theirTeach.map((x) => x.id));
          mm.canLearnFromThem.forEach((x) => { if (!ids.has(x.id)) theirTeach.push(x); });
        }
        if (initialWantedSkill && !theirTeach.some((x) => x.id === initialWantedSkill.id)) {
          theirTeach.unshift({ id: initialWantedSkill.id, name: initialWantedSkill.name });
        }
        setMine(myTeach);
        setTheirs(theirTeach);
        setOffered(String(mm?.canTeachThem?.[0]?.id ?? myTeach[0]?.id ?? ''));
        setWanted(String(initialWantedSkill?.id ?? mm?.canLearnFromThem?.[0]?.id ?? theirTeach[0]?.id ?? ''));
      } catch (e) {
        if (alive) toast.error(errorMessage(e));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, student?.id, initialWantedSkill?.id]);

  const submit = async () => {
    setBusy(true);
    try {
      const r = await requestsService.create({ receiverId: student.id, offeredSkillId: Number(offered), wantedSkillId: Number(wanted), message: message.trim() || undefined });
      toast.success('Request sent');
      onSent?.(r);
      onClose();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const noSkills = !loading && (!mine.length || !theirs.length);
  return (
    <Modal
      open={open} onClose={onClose} title={`Send request to ${student?.fullName || ''}`} subtitle="Pick what you offer and what you want to learn."
      footer={<><button className="btn-outline" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={busy || loading || noSkills || !offered || !wanted} onClick={submit}>{busy ? 'Sending...' : 'Send Request'}</button></>}
    >
      {loading ? <p className="text-sm text-slate-500">Loading skills...</p> : noSkills ? (
        <p className="text-sm text-slate-600">{!mine.length ? 'Add at least one skill you can teach in My Skills first.' : `${student?.fullName} has no skills to teach yet.`}</p>
      ) : (
        <div className="space-y-4">
          <Field label="I will teach"><select className="input" value={offered} onChange={(e) => setOffered(e.target.value)}>{mine.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
          <Field label="I want to learn"><select className="input" value={wanted} onChange={(e) => setWanted(e.target.value)}>{theirs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
          <Field label="Message (optional)"><textarea className="input min-h-[80px]" maxLength={500} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Say hello and suggest a time..." /></Field>
        </div>
      )}
    </Modal>
  );
}
