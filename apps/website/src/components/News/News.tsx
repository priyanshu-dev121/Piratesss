import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useContent } from '../../context/ContentContext';
import { SectionHeading } from '../Brand/SectionHeading';
import { PlaceholderFrame } from '../Brand/PlaceholderFrame';
import { defaultViewport, fadeUp, staggerContainer } from '../../animations/motion';

export const News: React.FC = () => {
  const { news: newsItems } = useContent();
  const [featured, ...rest] = newsItems;

  return (
    <section
      id="news"
      className="section-padding relative border-t border-hairline bg-obsidian"
    >
      <div className="editorial-container">
        <SectionHeading
          eyebrow="08 / NEWS & UPDATES"
          title="DISPATCHES."
          description="Organisation announcements, roster updates, tournament participation, results, and recruitment notices."
        />

        {/* Featured Lead Dispatch */}
        {featured && (
          <motion.article
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
            className="group mb-9 grid grid-cols-1 border border-hairline bg-surface/40 transition-colors duration-500 hover:border-tidal/40 sm:mb-14 lg:grid-cols-12"
          >
            <Link to={`/news/${featured.id}`} className="lg:col-span-7">
              <PlaceholderFrame
                src={featured.image}
                alt={featured.title}
                aspectClass="aspect-[16/10] h-full"
                slotLabel="FEATURED COVER SLOT"
                hint="16:10 EDITORIAL IMAGE"
                variant="landscape"
              />
            </Link>
            <div className="flex flex-col justify-between p-5 sm:p-10 lg:col-span-5">
              <div>
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <span className="rounded-full border border-tidal/40 bg-tidal/10 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-tidal sm:px-3 sm:py-1 sm:text-[9.5px] sm:tracking-[0.2em]">
                    {featured.category}
                  </span>
                  <span className="font-mono text-[10px] text-pewter sm:text-[10.5px]">
                    {featured.date} · {featured.readTime}
                  </span>
                </div>
                <Link to={`/news/${featured.id}`}>
                  <h3 className="mt-4 font-display text-xl font-medium leading-snug tracking-[-0.02em] text-mist transition-colors group-hover:text-tidal sm:mt-6 sm:text-3xl">
                    {featured.title}
                  </h3>
                </Link>
                <p className="mt-3 text-sm leading-relaxed text-pewter sm:mt-4 sm:text-[15px]">
                  {featured.excerpt}
                </p>
              </div>

              <div className="mt-6 border-t border-hairline pt-4 sm:mt-8 sm:pt-6">
                <Link
                  to={`/news/${featured.id}`}
                  className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-mist transition-colors hover:text-tidal sm:text-[11px] sm:tracking-[0.2em]"
                >
                  <span>Read Dispatch</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-tidal" />
                </Link>
              </div>
            </div>
          </motion.article>
        )}

        {/* Secondary News Grid */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-4"
        >
          {rest.map((item) => (
            <motion.article
              key={item.id}
              variants={fadeUp}
              className="group flex flex-col border border-hairline bg-surface/35 transition-colors duration-500 hover:border-tidal/40 hover:bg-surface/70"
            >
              <Link to={`/news/${item.id}`} className="overflow-hidden">
                <PlaceholderFrame
                  src={item.image}
                  alt={item.title}
                  aspectClass="aspect-[16/10]"
                  slotLabel="COVER SLOT"
                  hint={item.category.toUpperCase()}
                  variant="landscape"
                />
              </Link>
              <div className="flex flex-1 flex-col p-4 sm:p-6">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-tidal sm:text-[10px] sm:tracking-[0.2em]">
                  {item.category}
                </span>
                <Link to={`/news/${item.id}`}>
                  <h3 className="mt-2 font-display text-base font-medium leading-snug text-mist transition-colors group-hover:text-tidal sm:mt-2.5 sm:text-lg">
                    {item.title}
                  </h3>
                </Link>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-pewter sm:mt-3 sm:text-sm">
                  {item.excerpt}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3 sm:mt-5 sm:pt-4">
                  <span className="font-mono text-[10px] text-pewter">{item.date}</span>
                  <Link
                    to={`/news/${item.id}`}
                    aria-label={`Read ${item.title}`}
                    className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.18em] text-mist transition-colors hover:text-tidal"
                  >
                    Read
                    <ArrowUpRight className="h-3 w-3 text-tidal" />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
