import { useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, CalendarPlus, Check, CheckCheck, X } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import RequestCard from '../components/RequestCard';
import EmptyState from '../components/EmptyState';
import { SkeletonList } from '../components/LoadingSkeleton';
import AnimatedTabs from '../animations/AnimatedTabs';
import Reveal from '../animations/Reveal';
import useFetch from '../hooks/useFetch';
import { useToast } from '../context/ToastContext';
import { useNotificationCount } from '../context/NotificationContext';
import * as svc from '../services/exchangeRequests';
import { errorMessage } from '../utils/format';

export default function ExchangeRequests() {
  const toast = useToast();
  const { refreshUnread } = useNotificationCount();
  const { data, loading, reload } = useFetch(async () => {
    const [received, sent] = await Promise.all([svc.received(), svc.sent()]);
    return { received, sent };
  }, []);
  const [tab, setTab] = useState('received');
  const [busyId, setBusyId] = useState(null);

  const groups = useMemo(() => {
    const r = (data?.received || []).map((x) => ({ x, p: 'received' }));
    const s = (data?.sent || []).map((x) => ({ x, p: 'sent' }));
    const both = [...r, ...s].sort((a, b) => new Date(b.x.createdAt) - new Date(a.x.createdAt));
    const live = (st) => st === 'PENDING' || st === 'ACCEPTED';
    return {
      received: r.filter((i) => live(i.x.status)),
      sent: s.filter((i) => live(i.x.status)),
      completed: both.filter((i) => i.x.status === 'COMPLETED'),
      cancelled: both.filter((i) => i.x.status === 'CANCELLED' || i.x.status === 'REJECTED'),
    };
  }, [data]);

  const act = async (fn, id, msg) => {
    setBusyId(id);
    try { await fn(id); toast.success(msg); await reload(true); refreshUnread?.(); }
    catch (e) { toast.error(errorMessage(e)); }
    finally { setBusyId(null); }
  };

  const actionsFor = ({ x, p }) => {
    const dis = busyId === x.id;
    const btn = (cls, Icon, label, fn, msg) => <button key={label} disabled={dis} className={`${cls} !px-3 !py-1.5 text-xs`} onClick={() => act(fn, x.id, msg)}><Icon size={14} />{label}</button>;
    const schedule = <Link key="s" to={`/sessions?schedule=${x.id}`} className="btn-outline !px-3 !py-1.5 text-xs"><CalendarPlus size={14} />Schedule session</Link>;
    if (x.status === 'PENDING' && p === 'received') return [btn('btn-primary', Check, 'Accept', svc.accept, 'Request accepted'), btn('btn-outline', X, 'Reject', svc.reject, 'Request rejected')];
    if (x.status === 'PENDING' && p === 'sent') return [btn('btn-outline', X, 'Cancel', svc.cancel, 'Request cancelled')];
    if (x.status === 'ACCEPTED') return [schedule, btn('btn-primary', CheckCheck, 'Mark complete', svc.complete, 'Exchange completed')];
    return null;
  };

  const list = groups[tab];
  const panel = loading ? <SkeletonList /> : list.length === 0 ? (
    <EmptyState icon={ArrowLeftRight} title="Nothing here" text="Requests will show up here. Find partners in Skill Matches." action={<Link to="/matches" className="btn-primary">View Matches</Link>} />
  ) : (
    <div className="space-y-4"><AnimatePresence mode="popLayout">{list.map((i, idx) => <RequestCard key={`${i.p}-${i.x.id}`} request={i.x} perspective={i.p} index={idx} actions={actionsFor(i)} />)}</AnimatePresence></div>
  );

  return (
    <div>
      <PageHeader title="Exchange Requests" subtitle="Manage skill exchange requests you sent and received." />
      <Reveal>
        <AnimatedTabs groupId="req-tabs" value={tab} onChange={setTab} tabs={[
          { key: 'received', label: 'Received', count: groups.received.length },
          { key: 'sent', label: 'Sent', count: groups.sent.length },
          { key: 'completed', label: 'Completed', count: groups.completed.length },
          { key: 'cancelled', label: 'Cancelled', count: groups.cancelled.length },
        ]}>{panel}</AnimatedTabs>
      </Reveal>
    </div>
  );
}
