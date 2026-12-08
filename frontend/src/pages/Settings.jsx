import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flag, LogOut, Sparkles, UserCog } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Field from '../components/Field';
import { usePrefs } from '../context/PrefsContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import * as reports from '../services/reports';
import { errorMessage } from '../utils/format';

export default function Settings() {
  const { reduceMotion, setPref } = usePrefs();
  const { logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [type, setType] = useState('REPORT');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const send = async (e) => {
    e.preventDefault();
    if (reason.trim().length < 5) { toast.error('Please describe the problem (at least 5 characters).'); return; }
    setBusy(true);
    try {
      await reports.create({ type, reason: reason.trim() });
      toast.success('Thanks! Your report was sent to the admins.');
      setReason('');
    } catch (err) { toast.error(errorMessage(err)); } finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader title="Settings" subtitle="Manage your preferences and account." />

      <section className="card flex items-center justify-between gap-4 p-5">
        <div className="flex items-start gap-3">
          <span className="rounded-xl bg-brand-light p-2.5 text-brand"><Sparkles size={20} /></span>
          <div>
            <h2 className="font-semibold text-navy-900">Reduce motion</h2>
            <p className="text-sm text-slate-500">Turn off sliding and floating animations across the app.</p>
          </div>
        </div>
        <button role="switch" aria-checked={reduceMotion} onClick={() => setPref('reduceMotion', !reduceMotion)} className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${reduceMotion ? 'bg-brand' : 'bg-slate-300'}`}>
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${reduceMotion ? 'left-[22px]' : 'left-0.5'}`} />
        </button>
      </section>

      <section className="card flex items-center justify-between gap-4 p-5">
        <div className="flex items-start gap-3">
          <span className="rounded-xl bg-brand-light p-2.5 text-brand"><UserCog size={20} /></span>
          <div><h2 className="font-semibold text-navy-900">Profile</h2><p className="text-sm text-slate-500">Update your bio, college, availability and photo.</p></div>
        </div>
        <Link to="/profile/edit" className="btn-outline shrink-0">Edit profile</Link>
      </section>

      <section className="card p-5">
        <div className="mb-4 flex items-start gap-3">
          <span className="rounded-xl bg-red-50 p-2.5 text-red-500"><Flag size={20} /></span>
          <div><h2 className="font-semibold text-navy-900">Report a problem</h2><p className="text-sm text-slate-500">Tell us about a bug, a user or a dispute.</p></div>
        </div>
        <form onSubmit={send} className="space-y-3">
          <Field label="Type">
            <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="REPORT">Report</option>
              <option value="DISPUTE">Dispute</option>
            </select>
          </Field>
          <Field label="What happened?"><textarea rows={4} className="input" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Describe the problem..." /></Field>
          <button className="btn-primary" disabled={busy}>{busy ? 'Sending...' : 'Send report'}</button>
        </form>
      </section>

      <section className="card flex items-center justify-between gap-4 p-5">
        <div><h2 className="font-semibold text-navy-900">Log out</h2><p className="text-sm text-slate-500">Sign out of SkillSwap on this device.</p></div>
        <button className="btn-outline !text-red-600" onClick={() => { logout(); navigate('/login'); }}><LogOut size={16} /> Logout</button>
      </section>
    </div>
  );
}
