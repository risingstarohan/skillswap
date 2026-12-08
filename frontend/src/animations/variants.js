// Shared Framer Motion variants. Import these instead of re-writing animations per page.

const ease = [0.22, 1, 0.36, 1];

// Text/images sliding DOWN into place
export const fadeSlideDown = {
  hidden: { opacity: 0, y: -40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};

// Text/images sliding UP into place (default scroll reveal)
export const fadeSlideUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};

export const slideLeft = {
  hidden: { opacity: 0, x: 60 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease } },
};

export const slideRight = {
  hidden: { opacity: 0, x: -60 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease } },
};

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease } },
};

export const staggerContainer = (stagger = 0.1, delay = 0) => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

// Infinite gentle float for hero skill cards
export const float = (distance = 10, duration = 4) => ({
  animate: {
    y: [0, -distance, 0],
    transition: { duration, repeat: Infinity, ease: 'easeInOut' },
  },
});

// Route/page transition
export const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease } },
  exit: { opacity: 0, y: -16, transition: { duration: 0.2 } },
};

// Direction-aware tab content (custom = +1 moving right, -1 moving left)
export const tabContent = {
  enter: (dir) => ({ opacity: 0, x: dir > 0 ? 70 : -70 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.3, ease } },
  exit: (dir) => ({ opacity: 0, x: dir > 0 ? -70 : 70, transition: { duration: 0.18 } }),
};

export const hoverLift = { whileHover: { y: -4 }, whileTap: { scale: 0.98 } };
