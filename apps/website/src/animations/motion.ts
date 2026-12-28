import type { Variants, Transition } from 'framer-motion';

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export const baseTransition: Transition = {
  duration: 0.72,
  ease: EDITORIAL_EASE,
};

export const fastTransition: Transition = {
  duration: 0.32,
  ease: EDITORIAL_EASE,
};

export const defaultViewport = {
  once: true,
  amount: 0.16,
} as const;

export const fadeUp: Variants = {
  hidden: {
    opacity: 0,
    y: 26,
  },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.78,
      delay,
      ease: EDITORIAL_EASE,
    },
  }),
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: (delay = 0) => ({
    opacity: 1,
    transition: {
      duration: 0.65,
      delay,
      ease: EDITORIAL_EASE,
    },
  }),
};

export const lineReveal: Variants = {
  hidden: {
    y: '112%',
    opacity: 0,
  },
  visible: (delay = 0) => ({
    y: '0%',
    opacity: 1,
    transition: {
      duration: 0.85,
      delay,
      ease: EDITORIAL_EASE,
    },
  }),
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.06,
    },
  },
};

export const hairlineDraw: Variants = {
  hidden: { scaleX: 0, opacity: 0.3 },
  visible: (delay = 0) => ({
    scaleX: 1,
    opacity: 1,
    transition: {
      duration: 0.9,
      delay,
      ease: EDITORIAL_EASE,
    },
  }),
};

export const modalBackdrop: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.25 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

export const modalPanel: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.36, ease: EDITORIAL_EASE },
  },
  exit: {
    opacity: 0,
    y: 12,
    scale: 0.99,
    transition: { duration: 0.22, ease: EDITORIAL_EASE },
  },
};
