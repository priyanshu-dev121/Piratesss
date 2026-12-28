import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

interface TypewriterTextProps {
  phrases: string[];
  className?: string;
  typingMs?: number;
  deletingMs?: number;
  pauseMs?: number;
}

/**
 * Smooth editorial typewriter effect with a subtle brass blinking cursor.
 * Respects prefers-reduced-motion by rendering the first phrase statically.
 */
export const TypewriterText: React.FC<TypewriterTextProps> = ({
  phrases,
  className = '',
  typingMs = 68,
  deletingMs = 36,
  pauseMs = 1900,
}) => {
  const prefersReduced = useReducedMotion();
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayed, setDisplayed] = useState(prefersReduced ? phrases[0] ?? '' : '');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (prefersReduced || phrases.length === 0) {
      setDisplayed(phrases[0] ?? '');
      return;
    }

    const current = phrases[phraseIndex % phrases.length];
    let timeout: number;

    if (!deleting && displayed.length < current.length) {
      timeout = window.setTimeout(() => {
        setDisplayed(current.slice(0, displayed.length + 1));
      }, typingMs);
    } else if (!deleting && displayed.length === current.length) {
      timeout = window.setTimeout(() => setDeleting(true), pauseMs);
    } else if (deleting && displayed.length > 0) {
      timeout = window.setTimeout(() => {
        setDisplayed(current.slice(0, displayed.length - 1));
      }, deletingMs);
    } else {
      setDeleting(false);
      setPhraseIndex((prev) => (prev + 1) % phrases.length);
      return;
    }

    return () => window.clearTimeout(timeout);
  }, [deleting, deletingMs, displayed, pauseMs, phraseIndex, phrases, prefersReduced, typingMs]);

  return (
    <span className={`inline-flex min-h-[1.4em] items-center ${className}`}>
      <span>{displayed}</span>
      {!prefersReduced && (
        <span
          aria-hidden="true"
          className="ml-1 inline-block h-[1.05em] w-[2px] animate-pulse bg-brass"
        />
      )}
    </span>
  );
};
