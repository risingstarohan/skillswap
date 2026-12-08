import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  CalendarPlus,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Play,
  Radio,
  Video,
  X,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import SessionCard from '../components/SessionCard';
import Modal from '../components/Modal';
import Field from '../components/Field';
import EmptyState from '../components/EmptyState';
import { SkeletonList } from '../components/LoadingSkeleton';
import AnimatedTabs from '../animations/AnimatedTabs';
import Reveal from '../animations/Reveal';
import useFetch from '../hooks/useFetch';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNotificationCount } from '../context/NotificationContext';
import * as sessionsService from '../services/sessions';
import * as requestsService from '../services/exchangeRequests';
import JitsiMeetingRoom from '../components/video/JitsiMeetingRoom';
import { dateKey, errorMessage, fieldErrors, sessionDateKey } from '../utils/format';

const DOW = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const TABS = [
  ['UPCOMING', 'Upcoming'],
  ['LIVE', 'Live Now'],
  ['PROPOSED', 'Proposed'],
  ['COMPLETED', 'Completed'],
  ['CANCELLED', 'Cancelled'],
  ['ALL', 'All'],
];
const DURATIONS = [
  { label: '30 mins', value: '30' },
  { label: '45 mins', value: '45' },
  { label: '1 hour', value: '60' },
  { label: '1.5 hours', value: '90' },
  { label: '2 hours', value: '120' },
];
const empty = { exchangeRequestId: '', title: '', start: '', end: '', duration: '60', mode: 'ONLINE', meetingLink: '', description: '' };

function Calendar({ sessions, selected, onSelect }) {
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const days = useMemo(() => {
    const m = {};
    sessions
      .filter((s) => s.status !== 'CANCELLED')
      .forEach((s) => {
        const k = sessionDateKey(s);
        m[k] = (m[k] || 0) + 1;
      });
    return m;
  }, [sessions]);
  const first = month.getDay();
  const total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  const today = dateKey(new Date());

  return (
    <div className="card p-4">
      <div className="mb-3 flex items-center justify-between">
        <button
          aria-label="Previous month"
          className="rounded-lg p-1.5 hover:bg-slate-100"
          onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
        >
          <ChevronLeft size={18} />
        </button>
        <p className="text-sm font-semibold text-navy-900">
          {month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
        </p>
        <button
          aria-label="Next month"
          className="rounded-lg p-1.5 hover:bg-slate-100"
          onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
        >
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-400">
        {DOW.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={dateKey(month)}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="mt-1 grid grid-cols-7 gap-1"
        >
          {cells.map((d, i) => {
            if (!d) return <span key={`e${i}`} />;
            const k = dateKey(new Date(month.getFullYear(), month.getMonth(), d));
            const has = days[k];
            const sel = selected === k;
            return (
              <button
                key={k}
                onClick={() => onSelect(sel ? null : k)}
                className={`relative flex h-9 items-center justify-center rounded-lg text-sm transition-colors ${
                  sel
                    ? 'bg-brand font-semibold text-white'
                    : has
                    ? 'bg-indigo-50 font-semibold text-brand hover:bg-indigo-100'
                    : 'text-slate-600 hover:bg-slate-100'
                } ${k === today && !sel ? 'ring-1 ring-brand' : ''}`}
              >
                {d}
                {has && !sel && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-brand" />}
              </button>
            );
          })}
        </motion.div>
      </AnimatePresence>
      {selected && (
        <button className="mt-3 text-xs font-medium text-brand hover:underline" onClick={() => onSelect(null)}>
          Clear selected day
        </button>
      )}
    </div>
  );
}

export default function Sessions() {
  const { user } = useAuth();
  const toast = useToast();
  const { refreshUnread } = useNotificationCount();
  const [params, setParams] = useSearchParams();
  const { data, loading, reload } = useFetch(() => sessionsService.list(), []);
  const { data: reqs } = useFetch(
    async () => {
      const [r, s] = await Promise.all([requestsService.received(), requestsService.sent()]);
      return [...r, ...s].filter((x) => x.status === 'ACCEPTED');
    },
    [],
    { silent: true }
  );

  const [tab, setTab] = useState('UPCOMING');
  const [day, setDay] = useState(null);
  const [modal, setModal] = useState(null); // {editing?: session}
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [activeMeeting, setActiveMeeting] = useState(null); // { session, joinData }

  const sessions = data || [];
  const counts = useMemo(
    () =>
      Object.fromEntries(
        TABS.map(([k]) => [k, k === 'ALL' ? sessions.length : sessions.filter((s) => s.status === k).length])
      ),
    [sessions]
  );

  const shown = sessions.filter(
    (s) => (tab === 'ALL' || s.status === tab) && (!day || sessionDateKey(s) === day)
  );

  // Auto calculate end datetime based on start + duration
  const applyDuration = (startStr, durationMin) => {
    if (!startStr) return '';
    try {
      const d = new Date(startStr);
      if (isNaN(d.getTime())) return '';
      d.setMinutes(d.getMinutes() + Number(durationMin || 60));
      const pad = (n) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    } catch {
      return '';
    }
  };

  const openSchedule = (reqId = '') => {
    const r = (reqs || []).find((x) => x.id === Number(reqId));
    const now = new Date();
    now.setHours(now.getHours() + 1, 0, 0, 0);
    const pad = (n) => String(n).padStart(2, '0');
    const startStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const endStr = applyDuration(startStr, '60');

    setForm({
      ...empty,
      exchangeRequestId: reqId ? String(reqId) : '',
      title: r ? `${r.offeredSkill.name} & ${r.wantedSkill.name}` : '',
      start: startStr,
      end: endStr,
      duration: '60',
    });
    setErrors({});
    setModal({});
  };

  const openReschedule = (s) => {
    setForm({
      exchangeRequestId: String(s.exchangeRequestId),
      title: s.title,
      start: s.scheduledStart.slice(0, 16),
      end: s.scheduledEnd.slice(0, 16),
      duration: '60',
      mode: s.mode,
      meetingLink: s.meetingLink || '',
      description: s.description || '',
    });
    setErrors({});
    setModal({ editing: s });
  };

  useEffect(() => {
    const id = params.get('schedule');
    if (id && reqs) {
      openSchedule(id);
      setParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reqs]);

  const set = (k) => (e) => {
    const val = e.target.value;
    setForm((f) => {
      const updated = { ...f, [k]: val };
      if (k === 'start' && f.duration) {
        updated.end = applyDuration(val, f.duration);
      }
      return updated;
    });
  };

  const setDuration = (val) => {
    setForm((f) => ({
      ...f,
      duration: val,
      end: applyDuration(f.start, val) || f.end,
    }));
  };

  const pickRequest = (e) => {
    const r = (reqs || []).find((x) => x.id === Number(e.target.value));
    setForm((f) => ({
      ...f,
      exchangeRequestId: e.target.value,
      title: f.title || (r ? `${r.offeredSkill.name} & ${r.wantedSkill.name}` : ''),
    }));
  };

  const submit = async () => {
    setBusy(true);
    setErrors({});
    const body = {
      exchangeRequestId: Number(form.exchangeRequestId),
      title: form.title.trim(),
      scheduledStart: `${form.start}:00`,
      scheduledEnd: `${form.end}:00`,
      mode: form.mode,
      meetingLink: form.meetingLink.trim() || undefined,
      description: form.description.trim() || undefined,
    };
    try {
      if (modal.editing) {
        await sessionsService.update(modal.editing.id, body);
      } else {
        await sessionsService.create(body);
      }
      toast.success(modal.editing ? 'Session rescheduled' : 'Session proposed');
      setModal(null);
      await reload(true);
      refreshUnread?.();
    } catch (e) {
      setErrors(fieldErrors(e));
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const act = async (fn, id, msg) => {
    try {
      await fn(id);
      toast.success(msg);
      await reload(true);
      refreshUnread?.();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const startLiveMeeting = async (s) => {
    setBusy(true);
    try {
      await sessionsService.start(s.id);
      const joinData = await sessionsService.join(s.id);
      toast.success('Live video meeting started!');
      setActiveMeeting({ session: { ...s, status: 'LIVE' }, joinData });
      await reload(true);
      refreshUnread?.();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const joinLiveMeeting = async (s) => {
    setBusy(true);
    try {
      const joinData = await sessionsService.join(s.id);
      setActiveMeeting({ session: s, joinData });
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const handleMeetingComplete = async (sessionId) => {
    try {
      await sessionsService.complete(sessionId);
      toast.success('Session marked completed! Leave a review for your partner.');
      setActiveMeeting(null);
      await reload(true);
      refreshUnread?.();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const actionsFor = (s) => {
    const b = (cls, Icon, label, fn, msg) => (
      <button key={label} className={`${cls} !px-3 !py-1.5 text-xs`} onClick={() => act(fn, s.id, msg)}>
        <Icon size={14} />
        {label}
      </button>
    );
    const mine = s.proposedBy?.id === user?.id;

    if (s.status === 'LIVE') {
      return [
        <button
          key="join-live"
          disabled={busy}
          className="btn-primary !bg-red-600 hover:!bg-red-700 !px-3.5 !py-1.5 text-xs flex items-center gap-1.5 shadow-sm animate-pulse disabled:opacity-60"
          onClick={() => joinLiveMeeting(s)}
        >
          <Video size={14} />
          {busy ? 'Connecting...' : 'Join Video Call'}
        </button>,
        b('btn-primary', CheckCheck, 'Complete', sessionsService.complete, 'Session completed'),
        b('btn-outline', X, 'Cancel', sessionsService.cancel, 'Session cancelled'),
      ];
    }

    if (s.status === 'UPCOMING') {
      return [
        mine ? (
          <button
            key="start-live"
            disabled={busy}
            className="btn-primary !bg-indigo-600 hover:!bg-indigo-700 !px-3.5 !py-1.5 text-xs flex items-center gap-1.5 shadow-sm disabled:opacity-60"
            onClick={() => startLiveMeeting(s)}
          >
            <Play size={14} />
            {busy ? 'Starting...' : 'Start Session'}
          </button>
        ) : (
          <button
            key="join-upcoming"
            disabled={busy}
            className="btn-primary !bg-indigo-600 hover:!bg-indigo-700 !px-3.5 !py-1.5 text-xs flex items-center gap-1.5 shadow-sm disabled:opacity-60"
            onClick={() => joinLiveMeeting(s)}
          >
            <Video size={14} />
            {busy ? 'Connecting...' : 'Join Session'}
          </button>
        ),
        b('btn-outline', CheckCheck, 'Complete', sessionsService.complete, 'Session completed'),
        b('btn-outline', X, 'Cancel', sessionsService.cancel, 'Session cancelled'),
      ];
    }

    if (s.status === 'PROPOSED') {
      return mine
        ? [
            <button key="r" className="btn-outline !px-3 !py-1.5 text-xs" onClick={() => openReschedule(s)}>
              <Pencil size={14} />
              Reschedule
            </button>,
            b('btn-outline', X, 'Cancel', sessionsService.cancel, 'Session cancelled'),
          ]
        : [
            b('btn-primary', Check, 'Accept', sessionsService.accept, 'Session accepted'),
            b('btn-outline', X, 'Reject', sessionsService.reject, 'Session rejected'),
          ];
    }

    return null;
  };

  // If in an active video call, show embedded meeting room full screen inside SkillSwap
  if (activeMeeting) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              setActiveMeeting(null);
              reload(true);
            }}
            className="btn-outline !px-3 !py-1.5 text-xs flex items-center gap-1.5"
          >
            <ArrowLeft size={14} />
            Back to Sessions Dashboard
          </button>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Radio size={14} className="text-red-500 animate-pulse" />
            <span>Interactive Live Classroom Active</span>
          </div>
        </div>

        <JitsiMeetingRoom
          session={activeMeeting.session}
          joinData={activeMeeting.joinData}
          isHost={activeMeeting.session.proposedBy?.id === user?.id}
          onLeave={() => {
            setActiveMeeting(null);
            reload(true);
          }}
          onComplete={handleMeetingComplete}
        />
      </div>
    );
  }

  const panel = loading ? (
    <SkeletonList />
  ) : shown.length === 0 ? (
    <EmptyState
      icon={CalendarDays}
      title="No sessions"
      text={
        day
          ? 'No sessions on the selected day.'
          : tab === 'LIVE'
          ? 'No active live video sessions right now.'
          : 'Schedule a session from an accepted exchange request.'
      }
    />
  ) : (
    <div className="space-y-4">
      <AnimatePresence mode="popLayout">
        {shown.map((s, i) => (
          <SessionCard key={s.id} session={s} index={i} actions={actionsFor(s)} />
        ))}
      </AnimatePresence>
    </div>
  );

  const valid = form.exchangeRequestId && form.title.trim() && form.start && form.end;

  return (
    <div>
      <PageHeader
        title="Session Management"
        subtitle="Plan, confirm and join live real-time video sessions with student peers."
        actions={
          <button className="btn-primary" onClick={() => openSchedule()}>
            <CalendarPlus size={16} />
            Schedule Session
          </button>
        }
      />

      <Reveal>
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <AnimatedTabs
            groupId="session-tabs"
            value={tab}
            onChange={setTab}
            tabs={TABS.map(([key, label]) => ({
              key,
              label,
              count: counts[key],
            }))}
          >
            {panel}
          </AnimatedTabs>

          <div className="lg:order-last">
            <Calendar sessions={sessions} selected={day} onSelect={setDay} />
          </div>
        </div>
      </Reveal>

      {/* Schedule / Reschedule Modal */}
      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal?.editing ? 'Reschedule session' : 'Schedule a Live Session'}
        subtitle="The other student will be notified and can accept or start the call."
        footer={
          <>
            <button className="btn-outline" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button className="btn-primary" disabled={busy || !valid} onClick={submit}>
              {busy ? 'Saving...' : modal?.editing ? 'Reschedule' : 'Propose Session'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Accepted exchange request" error={errors.exchangeRequestId}>
            <select className="input" disabled={!!modal?.editing} value={form.exchangeRequestId} onChange={pickRequest}>
              <option value="">Select an accepted request</option>
              {(reqs || []).map((r) => (
                <option key={r.id} value={r.id}>
                  {r.sender.fullName} & {r.receiver.fullName}: {r.offeredSkill.name} ⇄ {r.wantedSkill.name}
                </option>
              ))}
              {modal?.editing && !(reqs || []).some((r) => r.id === modal.editing.exchangeRequestId) && (
                <option value={modal.editing.exchangeRequestId}>{modal.editing.skillSummary}</option>
              )}
            </select>
          </Field>

          <Field label="Session Title / Topic" error={errors.title}>
            <input
              className="input"
              value={form.title}
              onChange={set('title')}
              placeholder="e.g., Python Data Structures & Algorithmic Problem Solving"
            />
          </Field>

          <Field label="Optional Description / Agenda" error={errors.description}>
            <textarea
              className="input min-h-[60px]"
              rows={2}
              value={form.description}
              onChange={set('description')}
              placeholder="What topics will you cover in this live call?"
            />
          </Field>

          {/* Duration Selector */}
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Duration
            </label>
            <div className="flex flex-wrap gap-2">
              {DURATIONS.map((dur) => (
                <button
                  type="button"
                  key={dur.value}
                  onClick={() => setDuration(dur.value)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                    form.duration === dur.value
                      ? 'bg-brand text-white border-brand'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {dur.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Start Time" error={errors.scheduledStart}>
              <input type="datetime-local" className="input" value={form.start} onChange={set('start')} />
            </Field>
            <Field label="End Time" error={errors.scheduledEnd}>
              <input type="datetime-local" className="input" value={form.end} onChange={set('end')} />
            </Field>
          </div>

          <Field label="Meeting Mode">
            <select className="input" value={form.mode} onChange={set('mode')}>
              <option value="ONLINE">Online (Live Video via Jitsi Meet)</option>
              <option value="OFFLINE">Offline (In-Person)</option>
            </select>
          </Field>

          {form.mode === 'ONLINE' ? (
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 text-xs text-indigo-900 space-y-1">
              <p className="font-semibold flex items-center gap-1.5">
                <Video size={14} className="text-indigo-600" />
                Live Video Meeting Powered by Jitsi Meet
              </p>
              <p className="text-indigo-700">
                A unique, secure video room will be automatically created. You and your partner can join directly with
                one click.
              </p>
            </div>
          ) : (
            <Field label="In-Person Location" error={errors.meetingLink}>
              <input
                className="input"
                value={form.meetingLink}
                onChange={set('meetingLink')}
                placeholder="Library room 204, Campus Cafeteria, etc."
              />
            </Field>
          )}
        </div>
      </Modal>
    </div>
  );
}
