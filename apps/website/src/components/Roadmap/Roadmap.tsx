import React from 'react';
import { motion } from 'framer-motion';
import { Check, Circle, Clock3 } from 'lucide-react';
import { type RoadmapStatus } from '../../data/roadmap';
import { useContent } from '../../context/ContentContext';
import { SectionHeading } from '../Brand/SectionHeading';
import { defaultViewport, fadeUp } from '../../animations/motion';

const statusMeta: Record<
  RoadmapStatus,
  { label: string; icon: React.ReactNode; badgeClass: string; nodeClass: string }
> = {
  completed: {
    label: 'Completed',
    icon: <Check className="h-3 w-3" />,
    badgeClass: 'border-tidal/40 bg-tidal/10 text-tidal',
    nodeClass: 'border-tidal bg-tidal text-obsidian',
  },
  'in-progress': {
    label: 'In Progress',
    icon: <Clock3 className="h-3 w-3" />,
    badgeClass: 'border-mist/30 bg-white/[0.06] text-mist',
    nodeClass: 'border-mist bg-obsidian text-mist',
  },
  upcoming: {
    label: 'Future Goal',
    icon: <Circle className="h-2.5 w-2.5" />,
    badgeClass: 'border-hairline bg-transparent text-pewter',
    nodeClass: 'border-white/20 bg-obsidian text-pewter',
  },
};

export const Roadmap: React.FC = () => {
  const { roadmap: roadmapMilestones } = useContent();
  return (
    <section
      id="roadmap"
      className="section-padding relative border-t border-hairline bg-slatebase"
    >
      <div className="editorial-container">
        <SectionHeading
          eyebrow="05 / ORGANISATION ROADMAP"
          title="THE JOURNEY AHEAD."
          description="Seven deliberate stages guiding Pirates Esports from independent foundation to international stage ambitions."
        />

        {/* Legend */}
        <div className="mb-8 flex flex-wrap items-center gap-4 sm:mb-12 sm:gap-6">
          {(['completed', 'in-progress', 'upcoming'] as RoadmapStatus[]).map((status) => (
            <div key={status} className="inline-flex items-center gap-2 sm:gap-2.5">
              <span
                className={`inline-flex h-4 w-4 items-center justify-center rounded-full border sm:h-5 sm:w-5 ${statusMeta[status].nodeClass}`}
              >
                {statusMeta[status].icon}
              </span>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-pewter sm:text-[10.5px] sm:tracking-[0.2em]">
                {statusMeta[status].label}
              </span>
            </div>
          ))}
        </div>

        {/* Clean editorial horizontal-ruled roadmap */}
        <div className="divide-y divide-hairline border-y border-hairline">
          {roadmapMilestones.map((milestone, idx) => {
            const meta = statusMeta[milestone.status];
            return (
              <motion.article
                key={milestone.id}
                variants={fadeUp}
                custom={idx * 0.04}
                initial="hidden"
                whileInView="visible"
                viewport={defaultViewport}
                className="group grid grid-cols-1 gap-4 py-5 transition-colors duration-300 hover:bg-white/[0.015] sm:gap-6 sm:py-8 lg:grid-cols-12 lg:items-start lg:gap-8 lg:px-4"
              >
                {/* Phase + Status */}
                <div className="flex items-center gap-3 sm:gap-4 lg:col-span-3">
                  <span
                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border sm:h-7 sm:w-7 ${meta.nodeClass}`}
                  >
                    {meta.icon}
                  </span>
                  <div>
                    <span className="block font-mono text-[9.5px] uppercase tracking-[0.18em] text-pewter sm:text-[10.5px] sm:tracking-[0.22em]">
                      {milestone.phase}
                    </span>
                    <span
                      className={`mt-1 inline-flex rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] sm:px-2.5 sm:text-[9.5px] sm:tracking-[0.16em] ${meta.badgeClass}`}
                    >
                      {milestone.timeframe}
                    </span>
                  </div>
                </div>

                {/* Title + Summary */}
                <div className="lg:col-span-5">
                  <h3 className="font-display text-lg font-medium tracking-[-0.02em] text-mist transition-colors group-hover:text-tidal sm:text-2xl">
                    {milestone.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-pewter sm:mt-2.5 sm:text-[14.5px]">
                    {milestone.summary}
                  </p>
                </div>

                {/* Objectives */}
                <div className="lg:col-span-4">
                  <ul className="space-y-2">
                    {milestone.objectives.map((objective) => (
                      <li
                        key={objective}
                        className="flex items-center gap-2.5 text-[13px] text-mist/80"
                      >
                        <span className="h-px w-3 bg-tidal/60" />
                        <span>{objective}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
