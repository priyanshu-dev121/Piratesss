import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, MessageCircle, Ruler, X } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { PlaceholderFrame } from '../components/Brand/PlaceholderFrame';
import { EmptyState } from '../components/Brand/EmptyState';
import { modalBackdrop, modalPanel } from '../animations/motion';

const SIZE_CHART = [
  { size: 'XS', chest: '36"', length: '26"', fit: 'Slim Fit' },
  { size: 'S', chest: '38"', length: '27"', fit: 'Regular' },
  { size: 'M', chest: '40"', length: '28"', fit: 'Regular' },
  { size: 'L', chest: '42"', length: '29"', fit: 'Regular' },
  { size: 'XL', chest: '44"', length: '30"', fit: 'Relaxed' },
  { size: 'XXL', chest: '46"', length: '31"', fit: 'Relaxed' },
];

export const MerchDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { merch, settings } = useContent();
  const product = merch.find((p) => p.id === id);

  const [activeViewIdx, setActiveViewIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('M');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const views = useMemo(() => {
    if (!product) return [];
    const list: { label: string; src?: string }[] = [
      { label: 'Front', src: product.frontImage },
      { label: 'Back', src: product.backImage },
    ];
    (product.galleryImages ?? []).forEach((src, i) => {
      if (src && src !== product.frontImage && src !== product.backImage) {
        list.push({ label: `Detail ${i + 1}`, src });
      }
    });
    return list;
  }, [product]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (product) {
      setActiveViewIdx(0);
      setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0] ?? 'M');
    }
  }, [id, product]);

  if (!product) {
    return (
      <main className="min-h-[75vh] bg-obsidian px-6 pb-24 pt-32">
        <EmptyState
          eyebrow="Not Found"
          title="Product not found"
          description="This merchandise item is unavailable or has been moved."
          actionLabel="Back to Merch"
          actionTo="/merch"
        />
      </main>
    );
  }

  const digits = settings.whatsappNumber.replace(/\D/g, '');
  const message = encodeURIComponent(
    `Hello Pirates Esports, I would like to enquire about ${product.name} (${product.edition}) — size: ${selectedSize}.`
  );
  const whatsappUrl = digits ? `https://wa.me/${digits}?text=${message}` : `https://wa.me/?text=${message}`;

  return (
    <main className="min-h-screen bg-transparent pb-14 pt-[60px] sm:pb-24 sm:pt-[72px]">
      <div className="editorial-container py-6 sm:py-14">
        <Link
          to="/merch"
          className="mb-5 inline-flex items-center gap-2 text-xs text-pewter transition-colors hover:text-mist sm:mb-8 sm:text-sm"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-tidal sm:h-4 sm:w-4" />
          <span>Back to Merch</span>
        </Link>

        <div className="grid grid-cols-1 gap-7 sm:gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="space-y-3 sm:space-y-4 lg:col-span-6">
            <div className="hud-corners overflow-hidden rounded-2xl border border-hairline bg-[#070C17] shadow-[0_28px_80px_-28px_rgba(0,0,0,0.9),0_0_50px_-28px_rgba(91,96,214,0.28)]">
              <PlaceholderFrame
                src={views[activeViewIdx]?.src}
                alt={`${product.name} ${views[activeViewIdx]?.label || 'front'} view`}
                aspectClass="aspect-[3/4]"
                slotLabel={`${product.code} · ${(views[activeViewIdx]?.label || 'FRONT').toUpperCase()}`}
                variant="product"
              />
            </div>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {views.map((v, idx) => {
                const active = activeViewIdx === idx;
                return (
                  <button
                    key={`${v.label}-${idx}`}
                    type="button"
                    onClick={() => setActiveViewIdx(idx)}
                    className={`flex items-center justify-center gap-2 rounded-xl border p-1.5 text-[10px] font-medium uppercase tracking-[0.14em] transition-colors sm:gap-3 sm:p-2.5 sm:text-xs sm:tracking-[0.16em] ${
                      active
                        ? 'border-brass/70 bg-brass/12 text-mist'
                        : 'border-hairline bg-slatebase/50 text-pewter hover:border-white/25 hover:text-mist'
                    }`}
                  >
                    {v.src && (
                      <img
                        src={v.src}
                        alt={`${product.name} ${v.label}`}
                        className="h-9 w-7 rounded-md border border-hairline object-cover sm:h-12 sm:w-9"
                      />
                    )}
                    <span>{v.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-6">
            <span className="meta-label text-tidal">{product.edition}</span>
            <h1 className="mt-1.5 font-display text-2xl font-medium text-mist sm:mt-2 sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-4 flex items-center gap-4 border-y border-hairline py-3 sm:mt-5 sm:py-4">
              <span className="font-display text-xl text-mist sm:text-2xl">{product.price}</span>
              <span className="rounded-full border border-tidal/35 bg-tidal/10 px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-tidal sm:px-3 sm:py-1 sm:text-[10px] sm:tracking-[0.18em]">
                {product.availability}
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-pewter sm:mt-6 sm:text-[15px]">
              {product.description}
            </p>

            <div className="mt-5 sm:mt-7">
              <div className="mb-2.5 flex items-center justify-between gap-4 sm:mb-3">
                <span className="meta-label block">Select Size</span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-tidal transition-colors hover:text-brass sm:text-[10.5px] sm:tracking-[0.16em]"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  <span>Size Guide</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[40px] rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-colors sm:min-w-[48px] sm:px-3 sm:py-2 sm:text-xs ${
                      selectedSize === size
                        ? 'border-mist bg-mist text-obsidian'
                        : 'border-hairline text-pewter hover:border-tidal/50 hover:text-mist'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <ul className="mt-5 space-y-2 border-t border-hairline pt-4 sm:mt-7 sm:pt-5">
              {product.details.map((d) => (
                <li key={d} className="flex items-center gap-2.5 text-xs text-pewter sm:text-sm">
                  <span className="h-px w-3 bg-tidal/60" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 sm:mt-9">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary w-full justify-center py-2.5 sm:w-auto sm:px-8 sm:py-3.5"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Enquire on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Size Guide Modal */}
      <AnimatePresence>
        {sizeGuideOpen && (
          <motion.div
            variants={modalBackdrop}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setSizeGuideOpen(false)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-4"
          >
            <motion.div
              variants={modalPanel}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              className="w-full max-w-lg rounded-2xl border border-hairline bg-slatebase p-4 sm:p-8"
            >
              <div className="flex items-center justify-between border-b border-hairline pb-4">
                <div>
                  <span className="meta-label text-brass">Jersey Measurements</span>
                  <h2 className="mt-1 font-display text-2xl font-medium text-mist">Size Guide</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(false)}
                  aria-label="Close size guide"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline text-pewter hover:border-brass/50 hover:text-mist"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-hairline font-mono text-[10px] uppercase tracking-[0.18em] text-pewter">
                      <th className="py-2.5 pr-4">Size</th>
                      <th className="py-2.5 pr-4">Chest</th>
                      <th className="py-2.5 pr-4">Length</th>
                      <th className="py-2.5">Fit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {SIZE_CHART.map((row) => (
                      <tr key={row.size} className="text-mist/90">
                        <td className="py-2.5 pr-4 font-mono font-semibold text-brass">{row.size}</td>
                        <td className="py-2.5 pr-4">{row.chest}</td>
                        <td className="py-2.5 pr-4">{row.length}</td>
                        <td className="py-2.5 text-pewter">{row.fit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-[11px] text-pewter">
                Measurements are approximate garment tolerances (±0.5 in). For a looser esports fit, size up once.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};
