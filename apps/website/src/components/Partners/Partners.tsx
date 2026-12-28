import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useContent } from '../../context/ContentContext';
import { SectionHeading } from '../Brand/SectionHeading';
import { PlaceholderFrame } from '../Brand/PlaceholderFrame';
import { defaultViewport, fadeUp, staggerContainer } from '../../animations/motion';

export const Partners: React.FC = () => {
  const { partners: partnerSlots } = useContent();
  return (
    <section
      id="partners"
      className="section-padding relative border-t border-hairline bg-obsidian"
    >
      <div className="editorial-container">
        <SectionHeading
          eyebrow="10 / PARTNERSHIPS"
          title={['BUILT ON STRONGER', 'CONNECTIONS.']}
          description="No fabricated sponsor relationships are displayed. These open slots are prepared for verified brand partners, apparel collaborations, and ecosystem allies."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4"
        >
          {partnerSlots.map((partner) => (
            <motion.article
              key={partner.id}
              variants={fadeUp}
              className="group flex flex-col border border-hairline bg-surface/35 p-4 transition-colors duration-500 hover:border-tidal/40 sm:p-6"
            >
              <PlaceholderFrame
                src={partner.logo}
                alt={`${partner.tier} logo slot`}
                aspectClass="aspect-[16/9]"
                slotLabel={partner.slotLabel}
                hint="LOGO SLOT"
                variant="logo"
              />

              <div className="mt-6 flex flex-1 flex-col">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-tidal">
                  {partner.tier}
                </span>
                <h3 className="mt-2 font-display text-xl font-medium text-mist">
                  {partner.name}
                </h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-pewter">
                  {partner.description}
                </p>

                {partner.websiteUrl ? (
                  <a
                    href={partner.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-mist transition-colors hover:text-tidal"
                  >
                    <span>Visit Partner</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-tidal" />
                  </a>
                ) : (
                  <span className="mt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-pewter/70">
                    Available for Enquiry
                  </span>
                )}
              </div>
            </motion.article>
          ))}
        </motion.div>

        {/* Partnership Enquiry Banner */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          className="mt-10 flex flex-col items-start justify-between gap-5 border border-hairline bg-gradient-to-r from-slatebase via-surface/70 to-slatebase p-5 sm:mt-14 sm:gap-6 sm:p-12 lg:flex-row lg:items-center"
        >
          <div className="max-w-xl">
            <span className="meta-label text-tidal">Commercial &amp; Brand Enquiries</span>
            <h3 className="mt-2 font-display text-xl font-medium tracking-[-0.02em] text-mist sm:mt-3 sm:text-3xl">
              Interested in partnering with Pirates Esports?
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-pewter sm:mt-3 sm:text-[15px]">
              Reach out for our partnership overview, tournament visibility options, and
              long-term collaboration opportunities.
            </p>
          </div>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-mist px-5 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-obsidian transition-colors hover:bg-tidal sm:w-auto sm:gap-2.5 sm:px-7 sm:py-3.5 sm:text-[11px] sm:tracking-[0.2em]"
          >
            <span>Start a Conversation</span>
            <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </a>
        </motion.div>
      </div>
    </section>
  );
};
