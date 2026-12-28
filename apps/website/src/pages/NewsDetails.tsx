import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Check, Share2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { PlaceholderFrame } from '../components/Brand/PlaceholderFrame';
import { EDITORIAL_EASE } from '../animations/motion';

export const NewsDetails: React.FC = () => {
  const { news: newsItems } = useContent();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [id]);

  const article = newsItems.find((item) => item.id === id);

  if (!article) {
    return (
      <main className="flex min-h-[78vh] items-center justify-center bg-obsidian pt-24">
        <div className="editorial-container max-w-xl text-center">
          <span className="meta-label text-tidal">Article Not Found</span>
          <h1 className="mt-4 font-display text-4xl font-medium text-mist">
            This dispatch could not be located.
          </h1>
          <Link
            to="/"
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-mist transition-colors hover:border-tidal"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>
      </main>
    );
  }

  const related = newsItems.filter((item) => item.id !== article.id).slice(0, 3);

  const handleBackToNews = () => {
    navigate('/news');
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: article.title, text: article.excerpt, url });
        return;
      } catch {
        // Fallback
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      // Ignore
    }
  };

  return (
    <main className="min-h-screen bg-obsidian pb-14 pt-20 sm:pb-24 sm:pt-32">
      <div className="editorial-container">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-10 sm:gap-4">
          <button
            type="button"
            onClick={handleBackToNews}
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-pewter transition-colors hover:text-mist sm:text-[11px] sm:tracking-[0.2em]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-tidal" />
            <span>Back to Dispatches</span>
          </button>

          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-slatebase/70 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.15em] text-mist transition-colors hover:border-brass/60 hover:text-brass sm:gap-2 sm:px-4 sm:py-2 sm:text-[10.5px] sm:tracking-[0.18em]"
          >
            {copiedShare ? (
              <>
                <Check className="h-3 w-3 text-sea sm:h-3.5 sm:w-3.5" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-3 w-3 text-brass sm:h-3.5 sm:w-3.5" />
                <span>Share Dispatch</span>
              </>
            )}
          </button>
        </div>

        <motion.article
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
          className="mx-auto max-w-4xl"
        >
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <span className="rounded-full border border-tidal/40 bg-tidal/10 px-3 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-tidal sm:px-3.5 sm:py-1 sm:text-[10px] sm:tracking-[0.2em]">
              {article.category}
            </span>
            <span className="font-mono text-[10px] text-pewter sm:text-[11px]">
              {article.date} · {article.readTime}
            </span>
          </div>

          <h1 className="mt-4 font-display text-[clamp(1.65rem,6.8vw,2.35rem)] font-medium leading-[1.08] tracking-[-0.035em] text-mist sm:mt-6 sm:text-[clamp(2rem,4.6vw,3.6rem)] sm:leading-[1.06]">
            {article.title}
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-pewter sm:mt-6 sm:text-lg">{article.excerpt}</p>

          <div className="mt-6 overflow-hidden border border-hairline bg-surface sm:mt-10">
            <PlaceholderFrame
              src={article.image}
              alt={article.title}
              aspectClass="aspect-[16/9]"
              slotLabel="ARTICLE COVER SLOT"
              hint="REPLACE IN src/data/news.ts"
              variant="landscape"
            />
          </div>

          <div className="mt-8 space-y-4 border-b border-hairline pb-10 text-sm leading-[1.75] text-mist/85 sm:mt-12 sm:space-y-6 sm:pb-16 sm:text-[16.5px] sm:leading-[1.8]">
            {article.content.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </motion.article>

        {/* Related Dispatches */}
        <section className="mx-auto mt-10 max-w-5xl sm:mt-16">
          <span className="meta-label mb-5 block text-mist sm:mb-8">More Dispatches</span>
          <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.id}
                to={`/news/${item.id}`}
                className="group flex flex-col border border-hairline bg-surface/35 p-4 transition-colors hover:border-tidal/40 sm:p-6"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-tidal">
                  {item.category}
                </span>
                <h2 className="mt-2.5 flex-1 font-display text-lg font-medium leading-snug text-mist transition-colors group-hover:text-tidal">
                  {item.title}
                </h2>
                <div className="mt-5 flex items-center justify-between border-t border-hairline pt-4 font-mono text-[10px] text-pewter">
                  <span>{item.date}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-tidal" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};
