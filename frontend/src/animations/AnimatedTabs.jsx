import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { tabContent } from './variants';
import useReduce from '../hooks/useReduce';

/**
 * Pill tabs with a sliding highlight and direction-aware content shift.
 * tabs: [{ key, label, count?, content?: ReactNode }]
 *
 * Uncontrolled: give each tab `content`.
 * Controlled:   pass `value` + `onChange`, and render the panel as `children`
 *               (or as `tab.content`). The panel slides left/right depending on tab order.
 */
export default function AnimatedTabs({ tabs, groupId = 'tabs', value, onChange, children, className = '', tabsClassName = '' }) {
  const [inner, setInner] = useState(tabs[0].key);
  const controlled = value !== undefined;
  const active = controlled ? value : inner;
  const prevIndex = useRef(0);
  const dirRef = useRef(1);
  const reduce = useReduce();

  const idx = Math.max(0, tabs.findIndex((t) => t.key === active));
  if (idx !== prevIndex.current) {
    dirRef.current = idx > prevIndex.current ? 1 : -1;
    prevIndex.current = idx;
  }
  const dir = dirRef.current;

  const select = (key) => {
    if (!controlled) setInner(key);
    onChange?.(key);
  };

  const current = tabs[idx];
  const panel = children !== undefined ? children : current?.content;

  return (
    <div className={className}>
      <div className={`max-w-full overflow-x-auto pb-1 ${tabsClassName}`}>
        <div className="inline-flex gap-1 rounded-full bg-slate-100 p-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => select(t.key)}
              className="relative whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors"
            >
              {active === t.key && (
                <motion.span
                  layoutId={`${groupId}-pill`}
                  className="absolute inset-0 rounded-full bg-brand shadow-sm"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <span className={`relative z-10 ${active === t.key ? 'text-white' : 'text-slate-600 hover:text-slate-900'}`}>
                {t.label}{t.count !== undefined && t.count !== null && ` (${t.count})`}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 overflow-x-clip">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={active}
            custom={dir}
            variants={reduce ? undefined : tabContent}
            initial={reduce ? { opacity: 0 } : 'enter'}
            animate={reduce ? { opacity: 1 } : 'center'}
            exit={reduce ? { opacity: 0 } : 'exit'}
          >
            {panel}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
