import React from 'react';
import { motion } from 'framer-motion';
import { useContent } from '../../context/ContentContext';
import { SectionHeading } from '../Brand/SectionHeading';
import { PlaceholderFrame } from '../Brand/PlaceholderFrame';
import { defaultViewport, fadeUp, staggerContainer } from '../../animations/motion';

export const HallOfFame: React.FC = () => {
  const { hallOfFame } = useContent();

  // Only render when administrators have curated at least one Hall of Fame profile
  if (!hallOfFame || hallOfFame.length === 0) return null;

  return (
    <section
      id="hall-of-fame"
      className="section-padding relative border-t border-hairline bg-obsidian"
    >
      <div className="editorial-container">
        <SectionHeading
          eyebrow="HALL OF FAME"
          title={['HONOURED LEGENDS', 'OF THE CREW.']}
          description="Celebrating individuals selected by leadership for their lasting competitive and cultural contribution to Pirates Esports."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          className="grid grid-cols-1 gap-5 sm:gap-8 md:grid-cols-2 lg:grid-cols-3"
        >
          {hallOfFame.map((member) => (
            <motion.article
              key={member.id}
              variants={fadeUp}
              className="group flex flex-col border border-hairline bg-surface/40 transition-colors duration-500 hover:border-tidal/45"
            >
              <PlaceholderFrame
                src={member.image}
                alt={`${member.ign} Hall of Fame portrait`}
                aspectClass="aspect-[4/5]"
                slotLabel="HALL OF FAME"
                hint={member.activeYears}
                variant="portrait"
              />
              <div className="flex flex-1 flex-col p-4 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-tidal sm:text-[10px] sm:tracking-[0.2em]">
                    {member.role}
                  </span>
                  {member.activeYears && (
                    <span className="font-mono text-[9.5px] text-pewter sm:text-[10px]">
                      {member.activeYears}
                    </span>
                  )}
                </div>
                <h3 className="mt-1.5 font-display text-xl font-medium text-mist sm:mt-2 sm:text-2xl">
                  {member.ign}
                </h3>
                {member.realName && (
                  <p className="mt-0.5 text-xs text-pewter">{member.realName}</p>
                )}
                {member.biography && (
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-pewter">
                    {member.biography}
                  </p>
                )}
                {member.notableAchievements.length > 0 && (
                  <ul className="mt-5 space-y-1.5 border-t border-hairline pt-4">
                    {member.notableAchievements.map((ach) => (
                      <li key={ach} className="flex items-center gap-2 text-xs text-mist/85">
                        <span className="h-px w-3 bg-tidal/60" />
                        <span>{ach}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
