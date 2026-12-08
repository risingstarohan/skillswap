import { motion } from 'framer-motion';
import Avatar from './Avatar';
import StarRating from './StarRating';
import { formatDate } from '../utils/format';

// person: 'reviewer' (received reviews) or 'reviewee' (given reviews)
export default function ReviewCard({ review, person = 'reviewer', index = 0 }) {
  const p = review[person];
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0, transition: { delay: Math.min(index, 10) * 0.05 } }}
      whileHover={{ y: -2 }}
      className="card p-4 transition-shadow hover:shadow-lift sm:p-5"
    >
      <div className="flex items-start gap-3">
        <Avatar name={p?.fullName} src={p?.profilePictureUrl} size={42} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-navy-900">{p?.fullName}</p>
            <span className="text-xs text-slate-400">{formatDate(review.createdAt)}</span>
          </div>
          <StarRating value={review.rating} size={15} className="mt-0.5" />
          {review.comment && <p className="mt-2 text-sm text-slate-600">{review.comment}</p>}
        </div>
      </div>
    </motion.div>
  );
}
