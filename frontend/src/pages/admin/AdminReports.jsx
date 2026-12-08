import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Flag } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import Field from '../../components/Field';
import EmptyState from '../../components/EmptyState';
import { Skeleton } from '../../components/LoadingSkeleton';
import AnimatedTabs from '../../animations/AnimatedTabs';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import * as admin from '../../services/admin';
import { errorMessage, formatDate, cap } from '../../utils/format';

const STATUSES = ['OPEN', 'IN_REVIEW', 'RESOLVED', 'DISMISSED'];

export default function AdminReports() {
  const toast = useToast();
  const { data, loading, reload } = useFetch(() => admin.reports(), []);
  const [tab, setTab] = useState('REPORT');
  const [sel, setSel] = useState(null);
  const [status, setStatus] = useState('OPEN');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const all = data || [];
  const counts = useMemo(() => ({ REPORT: all.filter((r) => r.type === 'REPORT').length, DISPUTE: all.filter((r) => r.type === 'DISPUTE').length }), [all]);
  const list = all.filter((r) => r.type === tab);

  const open = (r) => { setSel(r); setStatus(r.status); setNote(r.adminNote || ''); };
  const save = async () => {
    setSaving(true);
    try {
      await admin.updateReport(sel.id, { status, adminNote: note.trim() || undefined });
      toast.success('Report updated');
      setSel(null);
      await reload(true);
    } catch (e) { toast.error(errorMessage(e)); } finally { setSaving(false); }
  };

  const panel = loading ? (
    <div className="card space-y-3 p-5">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-9 w-full" />)}</div>
  ) : list.length === 0 ? (
    <EmptyState icon={Flag} title={`No ${tab === 'REPORT' ? 'reports' : 'disputes'}`} text="Nothing to review here." />
  ) : (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
          <tr><th className="px-4 py-3">Reporter</th><th className="px-4 py-3">Reported</th><th className="px-4 py-3">Reason</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Action</th></tr>
        </thead>
        <tbody>
          {list.map((r, i) => (
            <motion.tr key={r.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0, transition: { delay: Math.min(i, 12) * 0.04 } }} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
              <td className="px-4 py-3 font-medium text-navy-900">{r.reporter?.fullName}</td>
              <td className="px-4 py-3 text-slate-600">{r.reported?.fullName || '-'}</td>
              <td className="max-w-xs truncate px-4 py-3 text-slate-600" title={r.reason}>{r.reason}</td>
              <td className="px-4 py-3 text-slate-500">{formatDate(r.createdAt)}</td>
              <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
              <td className="px-4 py-3 text-right"><button className="btn-outline !px-3 !py-1.5 text-xs" onClick={() => open(r)}>Review</button></td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div>
      <PageHeader title="Reports & Disputes" subtitle="Review issues raised by students." />
      <AnimatedTabs groupId="admin-report-tabs" value={tab} onChange={setTab} tabs={[
        { key: 'REPORT', label: 'Reports', count: counts.REPORT },
        { key: 'DISPUTE', label: 'Disputes', count: counts.DISPUTE },
      ]}>{panel}</AnimatedTabs>

      <Modal open={!!sel} onClose={() => !saving && setSel(null)} title={sel?.type === 'DISPUTE' ? 'Review dispute' : 'Review report'}
        subtitle={sel ? `From ${sel.reporter?.fullName}${sel.reported ? ` about ${sel.reported.fullName}` : ''}` : undefined}
        footer={<><button className="btn-outline" disabled={saving} onClick={() => setSel(null)}>Cancel</button><button className="btn-primary" disabled={saving} onClick={save}>{saving ? 'Saving...' : 'Save'}</button></>}>
        {sel && (
          <div className="space-y-4">
            <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{sel.reason}</div>
            <Field label="Status">
              <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                {STATUSES.map((s) => <option key={s} value={s}>{cap(s)}</option>)}
              </select>
            </Field>
            <Field label="Admin note"><textarea className="input min-h-[90px]" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional note" /></Field>
          </div>
        )}
      </Modal>
    </div>
  );
}
