import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

/**
 * Ultra-thin 2px top reading progress indicator in Deep Sea Teal → Storm Steel → Compass Brass.
 */
export const ScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: 'left center' }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] bg-gradient-to-r from-sea via-tidal to-brass shadow-[0_0_12px_rgba(200,169,120,0.4)]"
    />
  );
};
