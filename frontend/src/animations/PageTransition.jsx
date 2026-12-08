import { motion } from 'framer-motion';
import { pageVariants } from './variants';
import useReduce from '../hooks/useReduce';

// Wrap each page's content. Used with <AnimatePresence mode="wait"> in the router.
export default function PageTransition({ children, className = '' }) {
  const reduce = useReduce();
  return (
    <motion.div
      className={className}
      variants={reduce ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {children}
    </motion.div>
  );
}
