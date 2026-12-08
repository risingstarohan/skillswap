import { motion } from 'framer-motion';
import { fadeSlideDown, fadeSlideUp, slideLeft, slideRight } from './variants';
import useReduce from '../hooks/useReduce';

const byDirection = { up: fadeSlideUp, down: fadeSlideDown, left: slideLeft, right: slideRight };

/**
 * Scroll reveal wrapper. Wrap any text or image:
 *   <Reveal direction="down"><h2>Popular Skills</h2></Reveal>
 *   <Reveal direction="left" delay={0.2}><img src={...} /></Reveal>
 */
export default function Reveal({ children, direction = 'up', delay = 0, className = '', as = 'div', amount = 0.15 }) {
  const reduce = useReduce();
  const Tag = motion[as] || motion.div;
  const base = byDirection[direction] || fadeSlideUp;

  const variants = reduce
    ? { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.3, delay } } }
    : { hidden: base.hidden, visible: { ...base.visible, transition: { ...base.visible.transition, delay } } };

  return (
    <Tag
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
    >
      {children}
    </Tag>
  );
}
