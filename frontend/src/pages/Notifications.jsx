import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Bell, CheckCheck } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import NotificationItem from '../components/NotificationItem';
import EmptyState from '../components/EmptyState';
import { SkeletonList } from '../components/LoadingSkeleton';
import AnimatedTabs from '../animations/AnimatedTabs';
import Reveal from '../animations/Reveal';
import useFetch from '../hooks/useFetch';
import { useToast } from '../context/ToastContext';
import { useNotificationCount } from '../context/NotificationContext';
import * as svc from '../services/notifications';
import { errorMessage } from '../utils/format';

const TABS = [['all', 'All'], ['REQUEST', 'Requests'], ['SESSION', 'Sessions'], ['REVIEW', 'Reviews'], ['SYSTEM', 'System']];

export default function Notifications() {
  const toast = useToast();
  const { refreshUnread } = useNotificationCount();
  const { data, setData, loading } = useFetch(() => svc.list(), []);
  const [tab, setTab] = useState('all');
  const items = data || [];
  const unread = items.filter((n) => !n.read).length;

  const read = async (n) => {
    setData((d) => d.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
    try { await svc.markRead(n.id); refreshUnread?.(); }
    catch (e) { setData((d) => d.map((x) => (x.id === n.id ? { ...x, read: false } : x))); toast.error(errorMessage(e)); }
  };
  const readAll = async () => {
    try { await svc.markAllRead(); setData((d) => d.map((x) => ({ ...x, read: true }))); refreshUnread?.(); toast.success('All notifications marked as read'); }
    catch (e) { toast.error(errorMessage(e)); }
  };

  const shown = tab === 'all' ? items : items.filter((n) => n.type === tab);
  const panel = loading ? <SkeletonList /> : shown.length === 0 ? <EmptyState icon={Bell} title="You are all caught up" text="No notifications in this category." /> : (
    <div className="space-y-2.5"><AnimatePresence mode="popLayout">{shown.map((n, i) => <NotificationItem key={n.id} notification={n} index={i} onRead={read} />)}</AnimatePresence></div>
  );

  return (
    <div>
      <PageHeader title="Notifications" subtitle={unread ? `You have ${unread} unread notification${unread > 1 ? 's' : ''}.` : 'Stay up to date with your exchanges.'} actions={<button className="btn-outline" disabled={!unread} onClick={readAll}><CheckCheck size={16} />Mark all read</button>} />
      <Reveal>
        <AnimatedTabs groupId="notif-tabs" value={tab} onChange={setTab} tabs={TABS.map(([key, label]) => ({ key, label, count: key === 'all' ? items.length : items.filter((n) => n.type === key).length }))}>{panel}</AnimatedTabs>
      </Reveal>
    </div>
  );
}
