import React from 'react';
import { motion } from 'framer-motion';
import { defaultViewport, fadeUp, hairlineDraw } from '../../animations/motion';

interface SectionHeadingProps {
  eyebrow: string;
  title: string | string[];
  description?: string;
  align?: 'left' | 'split';
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  description,
  align = 'split',
  className = '',
}) => {
  const lines = Array.isArray(title) ? title : [title];

  return (
    <div className={`mb-14 sm:mb-16 lg:mb-20 ${className}`}>
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={defaultViewport}
        className="mb-5 flex items-center gap-3"
      >
        <span className="h-px w-7 bg-tidal/60" />
        <span className="meta-label text-tidal/90">{eyebrow}</span>
      </motion.div>

      <div
        className={
          align === 'split'
            ? 'grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-12'
            : 'max-w-3xl'
        }
      >
        <motion.h2
          variants={fadeUp}
          custom={0.08}
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          className={`${
            align === 'split' ? 'lg:col-span-8' : ''
          } font-display text-[clamp(2rem,4.6vw,3.85rem)] font-medium uppercase leading-[1.03] tracking-[-0.035em] text-mist`}
        >
          {lines.map((line, i) => (
            <span key={i} className="block">
              {line}
            </span>
          ))}
        </motion.h2>

        {description && (
          <motion.p
            variants={fadeUp}
            custom={0.16}
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
            className={`${
              align === 'split' ? 'lg:col-span-4 lg:justify-self-end' : 'mt-5'
            } max-w-md text-[15px] leading-relaxed text-pewter`}
          >
            {description}
          </motion.p>
        )}
      </div>

      <motion.div
        variants={hairlineDraw}
        custom={0.12}
        initial="hidden"
        whileInView="visible"
        viewport={defaultViewport}
        style={{ transformOrigin: 'left center' }}
        className="mt-10 h-px w-full bg-hairline"
      />
    </div>
  );
};
