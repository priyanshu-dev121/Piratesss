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
    <main className="min-h-screen bg-obsidian pb-24 pt-28 sm:pt-32">
      <div className="editorial-container">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleBackToNews}
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-pewter transition-colors hover:text-mist"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-tidal" />
            <span>Back to Dispatches</span>
          </button>

          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex items-center gap-2 rounded-full border border-hairline bg-slatebase/70 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-mist transition-colors hover:border-brass/60 hover:text-brass"
          >
            {copiedShare ? (
              <>
                <Check className="h-3.5 w-3.5 text-sea" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-brass" />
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
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-tidal/40 bg-tidal/10 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-tidal">
              {article.category}
            </span>
            <span className="font-mono text-[11px] text-pewter">
              {article.date} · {article.readTime}
            </span>
          </div>

          <h1 className="mt-6 font-display text-[clamp(2rem,4.6vw,3.6rem)] font-medium leading-[1.06] tracking-[-0.035em] text-mist">
            {article.title}
          </h1>

          <p className="mt-6 text-lg leading-relaxed text-pewter">{article.excerpt}</p>

          <div className="mt-10 overflow-hidden border border-hairline bg-surface">
            <PlaceholderFrame
              src={article.image}
              alt={article.title}
              aspectClass="aspect-[16/9]"
              slotLabel="ARTICLE COVER SLOT"
              hint="REPLACE IN src/data/news.ts"
              variant="landscape"
            />
          </div>

          <div className="mt-12 space-y-6 border-b border-hairline pb-16 text-[16.5px] leading-[1.8] text-mist/85">
            {article.content.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </motion.article>

        {/* Related Dispatches */}
        <section className="mx-auto mt-16 max-w-5xl">
          <span className="meta-label mb-8 block text-mist">More Dispatches</span>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.id}
                to={`/news/${item.id}`}
                className="group flex flex-col border border-hairline bg-surface/35 p-6 transition-colors hover:border-tidal/40"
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
