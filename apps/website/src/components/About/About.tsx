import React from 'react';
import { motion } from 'framer-motion';
import { aboutContent } from '../../data/site';
import { useContent } from '../../context/ContentContext';
import { SectionHeading } from '../Brand/SectionHeading';
import { defaultViewport, fadeUp, staggerContainer } from '../../animations/motion';

export const About: React.FC = () => {
  const { settings } = useContent();
  return (
    <section
      id="about"
      className="section-padding relative border-t border-hairline bg-slatebase"
    >
      <div className="editorial-container">
        <SectionHeading
          eyebrow={aboutContent.eyebrow}
          title={aboutContent.headingLines}
          description="Built around long-term clarity, restrained design, and competitive discipline across Free Fire."
        />

        {/* Editorial Introduction + Vision/Mission */}
        <div className="grid grid-cols-1 gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-16">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
            className="lg:col-span-6"
          >
            <p className="font-display text-lg font-normal leading-[1.4] tracking-[-0.02em] text-mist/95 sm:text-[clamp(1.35rem,2.35vw,1.95rem)] sm:leading-[1.35]">
              {settings.aboutIntro}
            </p>
            <div className="mt-6 border-l border-tidal/40 pl-4 sm:mt-10 sm:pl-6">
              <span className="meta-label text-tidal">{aboutContent.philosophy.label}</span>
              <p className="mt-2.5 text-sm leading-relaxed text-pewter sm:mt-3 sm:text-[15px]">
                {settings.philosophyStatement}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5 sm:mt-5 sm:gap-2">
                {settings.philosophyPillars.map((pillar) => (
                  <span
                    key={pillar}
                    className="rounded-full border border-hairline bg-obsidian/50 px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-mist/80 sm:px-3.5 sm:py-1 sm:text-[10.5px] sm:tracking-[0.14em]"
                  >
                    {pillar}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
            className="flex flex-col divide-y divide-hairline border-y border-hairline lg:col-span-6"
          >
            <motion.div variants={fadeUp} className="py-5 sm:py-8">
              <div className="flex items-center justify-between">
                <h3 className="meta-label text-tidal">Vision</h3>
                <span className="font-mono text-[10px] text-pewter/70">01</span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-mist/90 sm:mt-4 sm:text-[16px]">
                {settings.vision}
              </p>
            </motion.div>

            <motion.div variants={fadeUp} className="py-5 sm:py-8">
              <div className="flex items-center justify-between">
                <h3 className="meta-label text-tidal">Mission</h3>
                <span className="font-mono text-[10px] text-pewter/70">02</span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-mist/90 sm:mt-4 sm:text-[16px]">
                {settings.mission}
              </p>
            </motion.div>
          </motion.div>
        </div>

        {/* Core Values Grid */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          className="mt-12 border-t border-hairline pt-10 sm:mt-20 sm:pt-14"
        >
          <div className="mb-6 flex items-center justify-between sm:mb-10">
            <span className="meta-label text-mist">Core Values</span>
            <span className="font-mono text-[10px] text-pewter sm:text-[10.5px]">04 PRINCIPLES</span>
          </div>

          <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-10 lg:grid-cols-4">
            {settings.values.map((value) => (
              <motion.article
                key={value.index}
                variants={fadeUp}
                className="group border-t border-hairline pt-4 transition-colors duration-300 hover:border-tidal/50 sm:pt-6"
              >
                <span className="font-mono text-[10px] text-tidal/80 sm:text-[11px]">{value.index}</span>
                <h3 className="mt-2.5 font-display text-lg font-medium text-mist sm:mt-4 sm:text-xl">
                  {value.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-pewter sm:mt-3 sm:text-sm">
                  {value.description}
                </p>
              </motion.article>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
