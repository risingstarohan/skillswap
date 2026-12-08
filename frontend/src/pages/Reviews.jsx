import { useState } from 'react';
import { motion } from 'framer-motion';
import { PenLine, Star } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import ReviewCard from '../components/ReviewCard';
import StarRating from '../components/StarRating';
import Modal from '../components/Modal';
import Field from '../components/Field';
import EmptyState from '../components/EmptyState';
import Avatar from '../components/Avatar';
import { Skeleton, SkeletonList } from '../components/LoadingSkeleton';
import AnimatedTabs from '../animations/AnimatedTabs';
import Reveal from '../animations/Reveal';
import useFetch from '../hooks/useFetch';
import useReduce from '../hooks/useReduce';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNotificationCount } from '../context/NotificationContext';
import * as reviewsService from '../services/reviews';
import * as sessionsService from '../services/sessions';
import { errorMessage, formatDate } from '../utils/format';

export default function Reviews() {
  const { user } = useAuth();
  const toast = useToast();
  const reduce = useReduce();
  const { refreshUnread } = useNotificationCount();
  const { data: summary, loading: sl, reload: reloadSummary } = useFetch(() => reviewsService.summary(user.id), [user.id]);
  const { data: received, loading: rl, reload: reloadReceived } = useFetch(() => reviewsService.forStudent(user.id), [user.id]);
  const { data: given, loading: gl, reload: reloadGiven } = useFetch(() => reviewsService.given(), []);
  const { data: completed, reload: reloadSessions } = useFetch(() => sessionsService.list('COMPLETED'), [], { silent: true });
  const [tab, setTab] = useState('received');
  const [target, setTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  const toReview = (completed || []).filter((s) => s.canReview);
  const dist = summary?.distribution || {};
  const max = Math.max(1, ...[1, 2, 3, 4, 5].map((n) => dist[n] || 0));

  const openReview = (s) => { setTarget(s); setRating(5); setComment(''); };
  const submit = async () => {
    setBusy(true);
    try {
      await reviewsService.create({ sessionId: target.id, rating, comment: comment.trim() || undefined });
      toast.success('Review submitted');
      setTarget(null);
      reloadGiven(true); reloadSessions(true); reloadSummary(true); reloadReceived(true); refreshUnread?.();
    } catch (e) { toast.error(errorMessage(e)); } finally { setBusy(false); }
  };

  const listPanel = (list, loading, person) => loading ? <SkeletonList count={3} /> : !list?.length ? (
    <EmptyState icon={Star} title="No reviews yet" text={person === 'reviewer' ? 'Complete a session to receive reviews.' : 'Review your partners after a completed session.'} />
  ) : <div className="space-y-3">{list.map((r, i) => <ReviewCard key={r.id} review={r} person={person} index={i} />)}</div>;

  return (
    <div>
      <PageHeader title="Reviews" subtitle="See what others are saying about your skills and teaching." />
      <Reveal>
        <div className="card mb-6 grid gap-6 p-6 sm:grid-cols-[180px_1fr]">
          {sl ? <><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" /></> : (
            <>
              <div className="text-center sm:border-r sm:border-slate-100 sm:pr-6">
                <p className="text-5xl font-bold text-navy-900">{Number(summary?.average || 0).toFixed(1)}</p>
                <StarRating value={summary?.average} size={18} className="mt-1" />
                <p className="mt-1 text-xs text-slate-500">{summary?.count || 0} reviews</p>
              </div>
              <div className="space-y-2">
                {[5, 4, 3, 2, 1].map((n, i) => (
                  <div key={n} className="flex items-center gap-3 text-xs text-slate-600">
                    <span className="flex w-6 items-center gap-0.5">{n}<Star size={11} className="fill-amber-400 text-amber-400" /></span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <motion.div className="h-full rounded-full bg-amber-400" initial={{ width: reduce ? `${((dist[n] || 0) / max) * 100}%` : 0 }} animate={{ width: `${((dist[n] || 0) / max) * 100}%` }} transition={{ duration: reduce ? 0 : 0.8, delay: 0.1 * i, ease: 'easeOut' }} />
                    </div>
                    <span className="w-6 text-right">{dist[n] || 0}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </Reveal>

      {toReview.length > 0 && (
        <Reveal>
          <div className="card mb-6 border-indigo-100 bg-indigo-50/40 p-4">
            <p className="mb-3 text-sm font-semibold text-navy-900">Waiting for your review</p>
            <div className="space-y-2">
              {toReview.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center gap-3 rounded-lg bg-white p-3">
                  <Avatar name={s.partner?.fullName} src={s.partner?.profilePictureUrl} size={36} />
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{s.title}</p><p className="text-xs text-slate-500">with {s.partner?.fullName} - {formatDate(s.scheduledStart)}</p></div>
                  <button className="btn-primary !px-3 !py-1.5 text-xs" onClick={() => openReview(s)}><PenLine size={14} />Write Review</button>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      )}

      <AnimatedTabs groupId="review-tabs" value={tab} onChange={setTab} tabs={[{ key: 'received', label: 'Received', count: received?.length ?? 0 }, { key: 'given', label: 'Given', count: given?.length ?? 0 }]}>
        {tab === 'received' ? listPanel(received, rl, 'reviewer') : listPanel(given, gl, 'reviewee')}
      </AnimatedTabs>

      <Modal open={!!target} onClose={() => setTarget(null)} title="Write a review" subtitle={target ? `${target.title} with ${target.partner?.fullName}` : ''}
        footer={<><button className="btn-outline" onClick={() => setTarget(null)}>Cancel</button><button className="btn-primary" disabled={busy} onClick={submit}>{busy ? 'Submitting...' : 'Submit Review'}</button></>}>
        <div className="space-y-4">
          <Field label="Rating"><StarRating value={rating} onChange={setRating} size={30} /></Field>
          <Field label="Comment (optional)"><textarea className="input min-h-[100px]" maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="How was the session?" /></Field>
        </div>
      </Modal>
    </div>
  );
}
