import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { PiratesFullLogo } from './PiratesLogo';
import { EDITORIAL_EASE } from '../../animations/motion';

export const Preloader: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(!prefersReduced);

  useEffect(() => {
    if (prefersReduced) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => setVisible(false), 950);
    return () => window.clearTimeout(timer);
  }, [prefersReduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: EDITORIAL_EASE } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-obsidian"
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
            className="flex flex-col items-center"
          >
            <PiratesFullLogo className="h-28 w-auto sm:h-32" />
            <div className="mt-6 h-px w-40 overflow-hidden bg-white/10">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 0.8, ease: EDITORIAL_EASE }}
                className="h-full w-full bg-tidal"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
