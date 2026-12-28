import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, MessageCircle, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { type MerchProduct } from '../../data/merchandise';
import { useContent } from '../../context/ContentContext';
import { SectionHeading } from '../Brand/SectionHeading';
import { PlaceholderFrame } from '../Brand/PlaceholderFrame';
import {
  defaultViewport,
  fadeUp,
  modalBackdrop,
  modalPanel,
  staggerContainer,
} from '../../animations/motion';

export const Merchandise: React.FC = () => {
  const { merch: merchProducts, settings: siteConfig } = useContent();
  const [selected, setSelected] = useState<MerchProduct | null>(null);
  const [viewSide, setViewSide] = useState<'front' | 'back'>('front');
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
    setViewSide('front');
    setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0] ?? 'M');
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
      className="section-padding relative border-t border-hairline bg-obsidian"
    >
      <div className="editorial-container">
        <SectionHeading
          eyebrow="06 / MERCHANDISE"
          title="REPRESENT THE CREW."
          description="Editorial jersey and apparel showcase built with neutral garment placeholders. No designs are fabricated prior to official launch approval."
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4"
        >
          {merchProducts.map((product) => (
            <motion.article
              key={product.id}
              variants={fadeUp}
              onClick={() => openProduct(product)}
              className="group flex cursor-pointer flex-col border border-hairline bg-surface/40 transition-all duration-500 hover:border-tidal/45 hover:bg-surface/80"
            >
              <div className="relative overflow-hidden">
                <PlaceholderFrame
                  src={product.frontImage}
                  alt={`${product.name} front placeholder`}
                  aspectClass="aspect-[4/5]"
                  slotLabel={`${product.code} · FRONT`}
                  hint="JERSEY PLACEHOLDER"
                  variant="product"
                />
                <span className="absolute left-4 top-4 rounded-full border border-white/10 bg-obsidian/75 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.2em] text-tidal backdrop-blur-md">
                  {product.availability}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-pewter">
                  {product.edition}
                </span>
                <h3 className="mt-2 font-display text-xl font-medium text-mist transition-colors group-hover:text-tidal">
                  {product.name}
                </h3>

                <div className="mt-auto pt-6">
                  <div className="flex items-center justify-between border-t border-hairline pt-5">
                    <span className="font-mono text-xs text-mist/90">{product.price}</span>
                    <Link
                      to={`/merch/${product.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-tidal hover:text-mist"
                    >
                      View Details
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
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
              className="grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-y-auto border border-hairline bg-slatebase md:grid-cols-12"
            >
              {/* Left: Image Switcher */}
              <div className="flex flex-col border-b border-hairline bg-obsidian/50 p-6 md:col-span-6 md:border-b-0 md:border-r">
                <PlaceholderFrame
                  src={viewSide === 'front' ? selected.frontImage : selected.backImage}
                  alt={`${selected.name} ${viewSide} view placeholder`}
                  aspectClass="aspect-[4/5]"
                  slotLabel={`${selected.code} · ${viewSide.toUpperCase()} VIEW`}
                  hint="DROP OFFICIAL GARMENT PHOTO"
                  variant="product"
                />

                <div className="mt-4 grid grid-cols-2 gap-2">
                  {(['front', 'back'] as const).map((side) => (
                    <button
                      key={side}
                      type="button"
                      onClick={() => setViewSide(side)}
                      className={`border py-2.5 font-mono text-[10.5px] uppercase tracking-[0.2em] transition-colors ${
                        viewSide === side
                          ? 'border-tidal bg-tidal/10 text-mist'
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
                    <span className="meta-label text-tidal">{selected.edition}</span>
                    <h3 className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] text-mist">
                      {selected.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label="Close product modal"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-hairline text-pewter transition-colors hover:border-tidal/50 hover:text-mist"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-5 flex items-center justify-between border-y border-hairline py-4">
                  <span className="font-display text-xl text-mist">{selected.price}</span>
                  <span className="rounded-full border border-tidal/35 bg-tidal/10 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.2em] text-tidal">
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
                        className={`min-w-[46px] border px-3 py-2 font-mono text-xs transition-colors ${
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

                {/* Spec Notes */}
                <ul className="mt-6 space-y-2 border-t border-hairline pt-5">
                  {selected.details.map((detail) => (
                    <li
                      key={detail}
                      className="flex items-center gap-2.5 text-xs text-pewter"
                    >
                      <span className="h-px w-3 bg-tidal/60" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-8">
                  <a
                    href={buildWhatsAppHref(selected)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center justify-center gap-2.5 rounded-full bg-mist px-6 py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-obsidian transition-colors hover:bg-tidal"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Enquire on WhatsApp</span>
                  </a>
                  {!siteConfig.whatsappNumber && (
                    <p className="mt-2.5 text-center font-mono text-[10px] text-pewter/80">
                      Set official number in src/data/site.ts (`whatsappNumber`).
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
