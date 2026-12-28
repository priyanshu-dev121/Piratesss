import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, MessageCircle, RotateCw, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { type MerchProduct } from '../../data/merchandise';
import { useContent } from '../../context/ContentContext';
import { SectionHeading } from '../Brand/SectionHeading';
import { PlaceholderFrame } from '../Brand/PlaceholderFrame';
import { SpotlightCard } from '../Brand/SpotlightCard';
import {
  defaultViewport,
  fadeUp,
  modalBackdrop,
  modalPanel,
  staggerContainer,
} from '../../animations/motion';

function availabilityBadgeClass(avail: MerchProduct['availability']): string {
  if (avail === 'Pre-Order Slot') return 'role-badge-brass';
  if (avail === 'In Stock') return 'role-badge-sea';
  return 'role-badge-steel';
}

export const Merchandise: React.FC = () => {
  const { merch: merchProducts, settings: siteConfig } = useContent();
  const [selected, setSelected] = useState<MerchProduct | null>(null);
  const [viewSide, setViewSide] = useState<'front' | 'back'>('front');
  const [cardSides, setCardSides] = useState<Record<string, 'front' | 'back'>>({});
  const [selectedSize, setSelectedSize] = useState<string>('M');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    if (selected) {
      window.addEventListener('keydown', onKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [selected]);

  const openProduct = (product: MerchProduct) => {
    setSelected(product);
    setViewSide(cardSides[product.id] ?? 'front');
    setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0] ?? 'M');
  };

  const toggleCardSide = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setCardSides((prev) => ({
      ...prev,
      [id]: prev[id] === 'back' ? 'front' : 'back',
    }));
  };

  const buildWhatsAppHref = (product: MerchProduct) => {
    const text = encodeURIComponent(
      `Hello Pirates Esports, I would like to enquire about the ${product.name} (${product.edition}) — preferred size: ${selectedSize}.`
    );
    const digits = siteConfig.whatsappNumber.replace(/\D/g, '');
    return digits ? `https://wa.me/${digits}?text=${text}` : `https://wa.me/?text=${text}`;
  };

  return (
    <section
      id="merch"
      className="section-padding relative border-t border-hairline bg-transparent"
    >
      <div className="editorial-container">
        <SectionHeading
          eyebrow="06 / MERCHANDISE"
          title="REPRESENT THE CREW."
          description="Official Pirates Esports matchday jerseys and limited capsule releases. Flip between front and back views or open any kit for full sizing and enquiries."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4"
        >
          {merchProducts.map((product) => {
            const side = cardSides[product.id] ?? 'front';
            const activeImg =
              side === 'back' && product.backImage ? product.backImage : product.frontImage;

            return (
              <motion.article
                key={product.id}
                variants={fadeUp}
                onClick={() => openProduct(product)}
                className="cursor-pointer"
              >
                <SpotlightCard className="hud-corners group flex h-full flex-col bg-[#070C17]/85">
                  <div className="relative overflow-hidden">
                    <PlaceholderFrame
                      src={activeImg}
                      alt={`${product.name} ${side} view`}
                      aspectClass="aspect-[3/4]"
                      slotLabel={`${product.code} · ${side.toUpperCase()}`}
                      hint="JERSEY SHOWCASE"
                      variant="product"
                    />
                    <span className={`absolute left-3.5 top-3.5 z-10 ${availabilityBadgeClass(product.availability)}`}>
                      {product.availability}
                    </span>
                    {product.backImage && (
                      <button
                        type="button"
                        onClick={(e) => toggleCardSide(e, product.id)}
                        className="absolute bottom-3.5 right-3.5 z-10 inline-flex items-center gap-1.5 rounded-full border border-brass/40 bg-obsidian/85 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-mist backdrop-blur-md transition-colors hover:border-brass hover:text-brass"
                        aria-label={`Flip ${product.name} to ${side === 'front' ? 'back' : 'front'} view`}
                      >
                        <RotateCw className="h-3 w-3 text-brass" />
                        <span>{side === 'front' ? 'Back' : 'Front'}</span>
                      </button>
                    )}
                  </div>

                  <div className="relative z-10 flex flex-1 flex-col p-5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">
                      {product.edition}
                    </span>
                    <h3 className="mt-2 font-display text-xl font-medium text-mist transition-colors group-hover:text-brass">
                      {product.name}
                    </h3>

                    <div className="mt-auto pt-6">
                      <div className="flex items-center justify-between border-t border-hairline pt-4">
                        <span className="font-mono text-xs text-mist/90">{product.price}</span>
                        <Link
                          to={`/merch/${product.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-tidal hover:text-brass"
                        >
                          View Details
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.article>
            );
          })}
        </motion.div>
      </div>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            variants={modalBackdrop}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-6"
          >
            <motion.div
              variants={modalPanel}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={selected.name}
              className="hud-corners grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-2xl border border-hairline bg-slatebase md:grid-cols-12"
            >
              {/* Left: Image Switcher */}
              <div className="flex flex-col border-b border-hairline bg-[#070C17] p-6 md:col-span-6 md:border-b-0 md:border-r">
                <div className="overflow-hidden rounded-xl border border-hairline">
                  <PlaceholderFrame
                    src={viewSide === 'front' ? selected.frontImage : selected.backImage}
                    alt={`${selected.name} ${viewSide} view`}
                    aspectClass="aspect-[3/4]"
                    slotLabel={`${selected.code} · ${viewSide.toUpperCase()} VIEW`}
                    hint="OFFICIAL APPAREL"
                    variant="product"
                  />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  {(['front', 'back'] as const).map((side) => (
                    <button
                      key={side}
                      type="button"
                      onClick={() => setViewSide(side)}
                      className={`rounded-lg border py-2.5 font-mono text-[10.5px] uppercase tracking-[0.2em] transition-colors ${
                        viewSide === side
                          ? 'border-brass/65 bg-brass/15 text-mist'
                          : 'border-hairline text-pewter hover:border-white/25 hover:text-mist'
                      }`}
                    >
                      {side} view
                    </button>
                  ))}
                </div>
              </div>

              {/* Right: Info & Enquiry */}
              <div className="flex flex-col p-6 sm:p-8 md:col-span-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="meta-label text-brass">{selected.edition}</span>
                    <h3 className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] text-mist">
                      {selected.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label="Close product modal"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-hairline text-pewter transition-colors hover:border-brass/50 hover:text-mist"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-5 flex items-center justify-between border-y border-hairline py-4">
                  <span className="font-display text-xl text-mist">{selected.price}</span>
                  <span className={availabilityBadgeClass(selected.availability)}>
                    {selected.availability}
                  </span>
                </div>

                <p className="mt-5 text-[14.5px] leading-relaxed text-pewter">
                  {selected.description}
                </p>

                {/* Sizes */}
                <div className="mt-6">
                  <span className="meta-label mb-3 block">Select Size</span>
                  <div className="flex flex-wrap gap-2">
                    {selected.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`min-w-[46px] rounded-lg border px-3 py-2 font-mono text-xs transition-colors ${
                          selectedSize === size
                            ? 'border-mist bg-mist text-obsidian'
                            : 'border-hairline text-pewter hover:border-brass/50 hover:text-mist'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Spec Notes */}
                <ul className="mt-6 space-y-2 border-t border-hairline pt-5">
                  {selected.details.map((detail) => (
                    <li
                      key={detail}
                      className="flex items-center gap-2.5 text-xs text-pewter"
                    >
                      <span className="h-px w-3 bg-brass/60" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-8">
                  <a
                    href={buildWhatsAppHref(selected)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary w-full py-3.5 font-mono text-[11px] uppercase tracking-[0.2em]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Enquire on WhatsApp</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
