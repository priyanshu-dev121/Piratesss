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

          <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-7">
            <span className="inline-flex w-fit rounded-full border border-tidal/40 bg-tidal/10 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-tidal">
              {labelMonth}
            </span>
            <h3 className="mt-6 font-display text-[clamp(2.4rem,5vw,4rem)] font-medium leading-none tracking-[-0.035em] text-mist">
              {current.ign}
            </h3>
            <p className="mt-2 font-mono text-xs uppercase tracking-[0.2em] text-pewter">
              {current.role}
            </p>

            {current.achievementDescription && (
              <p className="mt-6 text-[16px] leading-relaxed text-mist/90">
                {current.achievementDescription}
              </p>
            )}
            {current.recognitionReason && (
              <p className="mt-4 border-l border-tidal/40 pl-5 text-sm leading-relaxed text-pewter">
                {current.recognitionReason}
              </p>
            )}
          </div>
        </motion.div>

        {archive.length > 0 && (
          <div className="mt-12 border-t border-hairline pt-8">
            <span className="meta-label mb-5 block text-mist">Previous Honourees</span>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {archive.map((item) => (
                <div key={item.id} className="border border-hairline bg-obsidian/45 p-5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-tidal">
                    {MONTH_NAMES[(item.month - 1 + 12) % 12]} {item.year}
                  </span>
                  <h4 className="mt-2 font-display text-xl text-mist">{item.ign}</h4>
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
