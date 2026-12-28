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
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
            className="lg:col-span-6"
          >
            <p className="font-display text-[clamp(1.35rem,2.35vw,1.95rem)] font-normal leading-[1.35] tracking-[-0.02em] text-mist/95">
              {settings.aboutIntro}
            </p>
            <div className="mt-10 border-l border-tidal/40 pl-6">
              <span className="meta-label text-tidal">{aboutContent.philosophy.label}</span>
              <p className="mt-3 text-[15px] leading-relaxed text-pewter">
                {settings.philosophyStatement}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {settings.philosophyPillars.map((pillar) => (
                  <span
                    key={pillar}
                    className="rounded-full border border-hairline bg-obsidian/50 px-3.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.14em] text-mist/80"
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
            <motion.div variants={fadeUp} className="py-8">
              <div className="flex items-center justify-between">
                <h3 className="meta-label text-tidal">Vision</h3>
                <span className="font-mono text-[10px] text-pewter/70">01</span>
              </div>
              <p className="mt-4 text-[16px] leading-relaxed text-mist/90">
                {settings.vision}
              </p>
            </motion.div>

            <motion.div variants={fadeUp} className="py-8">
              <div className="flex items-center justify-between">
                <h3 className="meta-label text-tidal">Mission</h3>
                <span className="font-mono text-[10px] text-pewter/70">02</span>
              </div>
              <p className="mt-4 text-[16px] leading-relaxed text-mist/90">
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
          className="mt-20 border-t border-hairline pt-14"
        >
          <div className="mb-10 flex items-center justify-between">
            <span className="meta-label text-mist">Core Values</span>
            <span className="font-mono text-[10.5px] text-pewter">04 PRINCIPLES</span>
          </div>

          <div className="grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {settings.values.map((value) => (
              <motion.article
                key={value.index}
                variants={fadeUp}
                className="group border-t border-hairline pt-6 transition-colors duration-300 hover:border-tidal/50"
              >
                <span className="font-mono text-[11px] text-tidal/80">{value.index}</span>
                <h3 className="mt-4 font-display text-xl font-medium text-mist">
                  {value.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-pewter">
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
