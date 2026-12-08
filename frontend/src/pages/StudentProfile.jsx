import { useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BadgeCheck, CalendarClock, Camera, Loader2, MapPin, Pencil, Send, Star } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Avatar from '../components/Avatar';
import StarRating from '../components/StarRating';
import SkillChip from '../components/SkillChip';
import ReviewCard from '../components/ReviewCard';
import EmptyState from '../components/EmptyState';
import SendRequestModal from '../components/SendRequestModal';
import { Skeleton, SkeletonList } from '../components/LoadingSkeleton';
import AnimatedTabs from '../animations/AnimatedTabs';
import Reveal from '../animations/Reveal';
import useFetch from '../hooks/useFetch';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import * as studentsService from '../services/students';
import * as reviewsService from '../services/reviews';
import { formatYear, errorMessage } from '../utils/format';

export default function StudentProfile({ ownId }) {
  const params = useParams();
  const { user, refreshProfile } = useAuth();
  const toast = useToast();
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const id = Number(params.id ?? ownId ?? user?.id);
  const isOwn = id === user?.id;
  const [open, setOpen] = useState(false);
  const { data: s, loading, reload } = useFetch(() => studentsService.get(id), [id]);
  const { data: reviews, loading: rLoading } = useFetch(() => reviewsService.forStudent(id), [id]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file (PNG, JPG, WebP)');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image size must be less than 10MB');
      return;
    }

    setUploading(true);
    try {
      await studentsService.uploadAvatar(user.id, file);
      await refreshProfile?.();
      reload();
      toast.success('Profile picture updated from gallery!');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const stats = useMemo(() => s && [
    { label: 'Skills', value: (s.teachSkills?.length || 0) + (s.learnSkills?.length || 0) },
    { label: 'Exchanges', value: s.completedExchanges ?? 0 },
    { label: 'Reviews', value: s.reviewCount ?? 0 },
    { label: 'Rating', value: s.averageRating ? Number(s.averageRating).toFixed(1) : '-' },
  ], [s]);

  if (loading || !s) {
    return (
      <div>
        <PageHeader title="Profile" />
        <div className="card overflow-hidden"><Skeleton className="h-32 !rounded-none" /><div className="space-y-3 p-6"><Skeleton className="h-6 w-1/3" /><Skeleton className="h-4 w-1/2" /><Skeleton className="h-20 w-full" /></div></div>
      </div>
    );
  }

  const about = (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="card p-5 sm:col-span-2"><h3 className="mb-2 font-semibold text-navy-900">About</h3><p className="text-sm text-slate-600">{s.bio || 'No bio added yet.'}</p></div>
      <div className="card flex items-center gap-3 p-5"><span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600"><MapPin size={18} /></span><div><p className="text-xs text-slate-500">Location</p><p className="text-sm font-medium">{s.location || 'Not set'}</p></div></div>
      <div className="card flex items-center gap-3 p-5"><span className="rounded-xl bg-violet-50 p-2.5 text-violet-600"><CalendarClock size={18} /></span><div><p className="text-xs text-slate-500">Availability</p><p className="text-sm font-medium">{s.availability || 'Not set'}</p></div></div>
    </div>
  );

  const skills = (
    <div className="grid gap-4 sm:grid-cols-2">
      {[['Can teach', s.teachSkills, 'teach', (k) => k.level], ['Wants to learn', s.learnSkills, 'learn', (k) => k.priority && `${k.priority} priority`]].map(([title, list, tone, sub], i) => (
        <motion.div key={title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.1 } }} className="card p-5">
          <h3 className="mb-3 font-semibold text-navy-900">{title}</h3>
          {list?.length ? <div className="flex flex-wrap gap-2">{list.map((k) => <SkillChip key={k.id} tone={tone}>{k.name}{sub(k) ? ` - ${sub(k).toLowerCase()}` : ''}</SkillChip>)}</div> : <p className="text-sm text-slate-500">Nothing added yet.</p>}
        </motion.div>
      ))}
    </div>
  );

  const reviewsPanel = rLoading ? <SkeletonList count={2} /> : reviews?.length ? (
    <div className="space-y-3">{reviews.map((r, i) => <ReviewCard key={r.id} review={r} index={i} />)}</div>
  ) : <EmptyState icon={Star} title="No reviews yet" text="Reviews appear after completed sessions." />;

  return (
    <div>
      <PageHeader title={isOwn ? 'My Profile' : 'Student Profile'} />
      <Reveal>
        <div className="card overflow-hidden">
          <div className="h-28 bg-gradient-to-r from-indigo-600 via-violet-500 to-blue-500 sm:h-36" />
          <div className="px-5 pb-5 sm:px-8">
            <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                {isOwn ? (
                  <div
                    className="relative group cursor-pointer"
                    onClick={() => !uploading && fileInputRef.current?.click()}
                    title="Upload profile picture from gallery"
                  >
                    <Avatar name={s.fullName} src={s.profilePictureUrl} size={96} className="ring-4 ring-white shadow-md" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center rounded-full bg-black/45 text-white opacity-0 group-hover:opacity-100 transition backdrop-blur-[1px]">
                      {uploading ? <Loader2 size={24} className="animate-spin" /> : <Camera size={24} />}
                      <span className="text-[11px] font-semibold mt-0.5">{uploading ? 'Saving' : 'Change'}</span>
                    </div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/png, image/jpeg, image/jpg, image/webp"
                      className="hidden"
                      onChange={handleAvatarUpload}
                    />
                  </div>
                ) : (
                  <Avatar name={s.fullName} src={s.profilePictureUrl} size={96} className="ring-4 ring-white" />
                )}
                <div className="pb-1">
                  <h2 className="flex items-center gap-1.5 text-xl font-bold text-navy-900">{s.fullName}<BadgeCheck size={18} className="text-brand" /></h2>
                  <p className="text-sm text-slate-500">{[formatYear(s.yearOfStudy), s.department, s.college].filter(Boolean).join(' - ')}</p>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-500"><StarRating value={s.averageRating} size={14} />{Number(s.averageRating || 0).toFixed(1)} ({s.reviewCount || 0} reviews)</div>
                </div>
              </div>
              {isOwn
                ? <Link to="/profile/edit" className="btn-primary"><Pencil size={15} />Edit Profile</Link>
                : <button className="btn-primary" onClick={() => setOpen(true)}><Send size={15} />Send Request</button>}
            </div>
            <div className="mt-6 grid grid-cols-2 divide-x divide-slate-100 rounded-xl border border-slate-100 sm:grid-cols-4">
              {stats.map((x, i) => (
                <motion.div key={x.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.15 + i * 0.07 } }} className="px-4 py-3 text-center">
                  <p className="text-xl font-bold text-navy-900">{x.value}</p><p className="text-xs text-slate-500">{x.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </Reveal>
      <AnimatedTabs className="mt-6" groupId="profile-tabs" tabs={[
        { key: 'about', label: 'About', content: about },
        { key: 'skills', label: 'Skills', content: skills },
        { key: 'reviews', label: 'Reviews', count: reviews?.length ?? s.reviewCount ?? 0, content: reviewsPanel },
      ]} />
      {!isOwn && <SendRequestModal open={open} onClose={() => setOpen(false)} student={s} />}
    </div>
  );
}
