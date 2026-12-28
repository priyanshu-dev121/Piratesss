import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { useContent } from '../../context/ContentContext';
import { SectionHeading } from '../Brand/SectionHeading';
import { PlaceholderFrame } from '../Brand/PlaceholderFrame';
import { defaultViewport, fadeUp, staggerContainer } from '../../animations/motion';

export const Achievements: React.FC = () => {
  const { achievements, settings } = useContent();
  const achievementStats = settings.stats;
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 72%', 'end 60%'],
  });
  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="achievements"
      className="section-padding relative border-t border-hairline bg-obsidian"
    >
      <div className="editorial-container">
        <SectionHeading
          eyebrow="04 / ACHIEVEMENTS"
          title={['BUILT THROUGH', 'EVERY BATTLE.']}
          description="All competitive statistics and tournament milestones below are intentional editable placeholders. Update verified results inside src/data/achievements.ts."
        />

        {/* Editable KPI Stats Row */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          className="mb-12 grid grid-cols-2 divide-y divide-hairline border-y border-hairline sm:mb-24 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
        >
          {achievementStats.map((stat) => (
            <motion.div
              key={stat.id}
              variants={fadeUp}
              className="flex flex-col justify-between px-3 py-5 sm:px-6 sm:py-8 lg:px-8"
            >
              <span className="font-display text-2xl font-medium leading-none tracking-[-0.04em] text-mist sm:text-[clamp(2.4rem,4.5vw,3.6rem)]">
                {stat.value}
              </span>
              <div className="mt-3 sm:mt-5">
                <p className="text-xs font-medium text-mist/90 sm:text-sm">{stat.label}</p>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-pewter/75 sm:text-[10px] sm:tracking-[0.2em]">
                  {stat.note}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Scroll-linked Vertical Achievement Timeline */}
        <div ref={timelineRef} className="relative">
          {/* Background track rail */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-[13px] top-0 w-px bg-hairline sm:left-[19px] lg:left-1/2 lg:-translate-x-1/2"
          />
          {/* Animated progress rail */}
          <motion.div
            aria-hidden="true"
            style={{ scaleY: lineScaleY, transformOrigin: 'top center' }}
            className="absolute bottom-0 left-[13px] top-0 w-px bg-gradient-to-b from-tidal via-tidal/70 to-transparent sm:left-[19px] lg:left-1/2 lg:-translate-x-1/2"
          />

          <div className="space-y-10 sm:space-y-16 lg:space-y-24">
            {achievements.map((item, idx) => {
              const isRight = idx % 2 === 1;
              return (
                <motion.article
                  key={item.id}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={defaultViewport}
                  className="relative grid grid-cols-1 gap-5 pl-9 sm:gap-8 sm:pl-12 lg:grid-cols-2 lg:gap-16 lg:pl-0"
                >
                  {/* Node marker */}
                  <div
                    aria-hidden="true"
                    className="absolute left-[5px] top-2 z-10 flex h-[17px] w-[17px] items-center justify-center rounded-full border border-tidal/70 bg-obsidian sm:left-[11px] lg:left-1/2 lg:-translate-x-1/2"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-tidal" />
                  </div>

                  {/* Image Column */}
                  <div
                    className={`group ${
                      isRight ? 'lg:order-2 lg:pl-8' : 'lg:order-1 lg:pr-8'
                    }`}
                  >
                    <div className="overflow-hidden border border-hairline bg-surface transition-colors duration-500 group-hover:border-tidal/35">
                      <PlaceholderFrame
                        src={item.eventImage}
                        alt={`${item.tournamentName} event photo placeholder`}
                        aspectClass="aspect-[16/10]"
                        slotLabel="EVENT PHOTO SLOT"
                        hint={item.tier}
                        variant="landscape"
                      />
                    </div>
                  </div>

                  {/* Editorial Detail Column */}
                  <div
                    className={`flex flex-col justify-center ${
                      isRight ? 'lg:order-1 lg:pr-8 lg:text-right' : 'lg:order-2 lg:pl-8'
                    }`}
                  >
                    <div
                      className={`flex items-center gap-2.5 sm:gap-3 ${
                        isRight ? 'lg:justify-end' : ''
                      }`}
                    >
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-hairline bg-surface text-tidal sm:h-8 sm:w-8">
                        <Trophy className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-tidal sm:text-[11px] sm:tracking-[0.22em]">
                        {item.year}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-xl font-medium tracking-[-0.02em] text-mist sm:mt-4 sm:text-3xl">
                      {item.tournamentName}
                    </h3>

                    <div
                      className={`mt-4 flex flex-wrap gap-x-6 gap-y-2.5 border-y border-hairline py-3 sm:mt-5 sm:gap-x-8 sm:gap-y-3 sm:py-4 ${
                        isRight ? 'lg:justify-end' : ''
                      }`}
                    >
                      <div>
                        <span className="block font-mono text-[9.5px] uppercase tracking-[0.2em] text-pewter">
                          Placement
                        </span>
                        <span className="mt-1 block text-sm font-medium text-mist">
                          {item.placement}
                        </span>
                      </div>
                      <div>
                        <span className="block font-mono text-[9.5px] uppercase tracking-[0.2em] text-pewter">
                          Prize Pool
                        </span>
                        <span className="mt-1 block text-sm font-medium text-mist">
                          {item.prizePool}
                        </span>
                      </div>
                      <div>
                        <span className="block font-mono text-[9.5px] uppercase tracking-[0.2em] text-pewter">
                          Logo Slot
                        </span>
                        <span className="mt-1 block text-sm font-medium text-pewter">
                          {item.tournamentLogo ? 'Attached' : 'Pending'}
                        </span>
                      </div>
                    </div>

                    <p className="mt-5 text-[14.5px] leading-relaxed text-pewter">
                      {item.description}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
