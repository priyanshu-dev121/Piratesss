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
            className="group mb-14 grid grid-cols-1 border border-hairline bg-surface/40 transition-colors duration-500 hover:border-tidal/40 lg:grid-cols-12"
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
            <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-5">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full border border-tidal/40 bg-tidal/10 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.2em] text-tidal">
                    {featured.category}
                  </span>
                  <span className="font-mono text-[10.5px] text-pewter">
                    {featured.date} · {featured.readTime}
                  </span>
                </div>
                <Link to={`/news/${featured.id}`}>
                  <h3 className="mt-6 font-display text-2xl font-medium leading-snug tracking-[-0.02em] text-mist transition-colors group-hover:text-tidal sm:text-3xl">
                    {featured.title}
                  </h3>
                </Link>
                <p className="mt-4 text-[15px] leading-relaxed text-pewter">
                  {featured.excerpt}
                </p>
              </div>

              <div className="mt-8 border-t border-hairline pt-6">
                <Link
                  to={`/news/${featured.id}`}
                  className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-mist transition-colors hover:text-tidal"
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
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4"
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
              <div className="flex flex-1 flex-col p-6">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-tidal">
                  {item.category}
                </span>
                <Link to={`/news/${item.id}`}>
                  <h3 className="mt-2.5 font-display text-lg font-medium leading-snug text-mist transition-colors group-hover:text-tidal">
                    {item.title}
                  </h3>
                </Link>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-pewter">
                  {item.excerpt}
                </p>
                <div className="mt-5 flex items-center justify-between border-t border-hairline pt-4">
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
