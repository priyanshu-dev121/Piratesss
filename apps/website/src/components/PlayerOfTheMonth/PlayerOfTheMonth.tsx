import React from 'react';
import { motion } from 'framer-motion';
import { useContent } from '../../context/ContentContext';
import { SectionHeading } from '../Brand/SectionHeading';
import { PlaceholderFrame } from '../Brand/PlaceholderFrame';
import { defaultViewport, fadeUp } from '../../animations/motion';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const PlayerOfTheMonth: React.FC = () => {
  const { playerOfTheMonth } = useContent();

  // Only render when an official monthly winner has been published
  if (!playerOfTheMonth.current) return null;

  const { current, archive } = playerOfTheMonth;
  const labelMonth = `${MONTH_NAMES[(current.month - 1 + 12) % 12]} ${current.year}`;

  return (
    <section
      id="player-of-the-month"
      className="section-padding relative border-t border-hairline bg-slatebase"
    >
      <div className="editorial-container">
        <SectionHeading
          eyebrow="MONTHLY RECOGNITION"
          title="PLAYER OF THE MONTH."
          description="Highlighting standout consistency, leadership, and match impact across each month."
        />

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          className="grid grid-cols-1 border border-hairline bg-obsidian/55 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <PlaceholderFrame
              src={current.image}
              alt={`${current.ign} Player of the Month`}
              aspectClass="aspect-[4/5] h-full"
              slotLabel="PLAYER OF THE MONTH"
              hint={labelMonth.toUpperCase()}
              variant="portrait"
            />
          </div>

          <div className="flex flex-col justify-center p-5 sm:p-12 lg:col-span-7">
            <span className="inline-flex w-fit rounded-full border border-tidal/40 bg-tidal/10 px-3 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-tidal sm:px-3.5 sm:py-1 sm:text-[10px] sm:tracking-[0.22em]">
              {labelMonth}
            </span>
            <h3 className="mt-4 font-display text-[clamp(1.85rem,7vw,2.6rem)] font-medium leading-none tracking-[-0.035em] text-mist sm:mt-6 sm:text-[clamp(2.4rem,5vw,4rem)]">
              {current.ign}
            </h3>
            <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-pewter sm:mt-2 sm:text-xs sm:tracking-[0.2em]">
              {current.role}
            </p>

            {current.achievementDescription && (
              <p className="mt-4 text-sm leading-relaxed text-mist/90 sm:mt-6 sm:text-[16px]">
                {current.achievementDescription}
              </p>
            )}
            {current.recognitionReason && (
              <p className="mt-3.5 border-l border-tidal/40 pl-4 text-xs leading-relaxed text-pewter sm:mt-4 sm:pl-5 sm:text-sm">
                {current.recognitionReason}
              </p>
            )}
          </div>
        </motion.div>

        {archive.length > 0 && (
          <div className="mt-9 border-t border-hairline pt-6 sm:mt-12 sm:pt-8">
            <span className="meta-label mb-4 block text-mist sm:mb-5">Previous Honourees</span>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
              {archive.map((item) => (
                <div key={item.id} className="border border-hairline bg-obsidian/45 p-3.5 sm:p-5">
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-tidal sm:text-[10px] sm:tracking-[0.18em]">
                    {MONTH_NAMES[(item.month - 1 + 12) % 12]} {item.year}
                  </span>
                  <h4 className="mt-1.5 font-display text-base text-mist sm:mt-2 sm:text-xl">{item.ign}</h4>
                  <p className="mt-0.5 text-xs text-pewter">{item.role}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
