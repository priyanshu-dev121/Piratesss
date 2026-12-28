import React, { useEffect, useState } from 'react';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { PlaceholderFrame } from '../components/Brand/PlaceholderFrame';
import { EmptyState } from '../components/Brand/EmptyState';

export const MerchDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { merch, settings } = useContent();
  const product = merch.find((p) => p.id === id);

  const [viewSide, setViewSide] = useState<'front' | 'back'>('front');
  const [selectedSize, setSelectedSize] = useState('M');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (product) {
      setViewSide('front');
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
    <main className="min-h-screen bg-transparent pb-24 pt-[72px]">
      <div className="editorial-container py-10 sm:py-14">
        <Link
          to="/merch"
          className="mb-8 inline-flex items-center gap-2 text-sm text-pewter transition-colors hover:text-mist"
        >
          <ArrowLeft className="h-4 w-4 text-tidal" />
          <span>Back to Merch</span>
        </Link>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="space-y-4 lg:col-span-6">
            <div className="hud-corners overflow-hidden rounded-2xl border border-hairline bg-[#070C17] shadow-[0_28px_80px_-28px_rgba(0,0,0,0.9),0_0_50px_-28px_rgba(91,96,214,0.28)]">
              <PlaceholderFrame
                src={viewSide === 'front' ? product.frontImage : product.backImage}
                alt={`${product.name} ${viewSide} view`}
                aspectClass="aspect-[3/4]"
                slotLabel={`${product.code} · ${viewSide.toUpperCase()}`}
                variant="product"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              {(['front', 'back'] as const).map((side) => {
                const thumbSrc = side === 'front' ? product.frontImage : product.backImage;
                const active = viewSide === side;
                return (
                  <button
                    key={side}
                    type="button"
                    onClick={() => setViewSide(side)}
                    className={`flex items-center justify-center gap-3 rounded-xl border p-2.5 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                      active
                        ? 'border-brass/70 bg-brass/12 text-mist'
                        : 'border-hairline bg-slatebase/50 text-pewter hover:border-white/25 hover:text-mist'
                    }`}
                  >
                    {thumbSrc && (
                      <img
                        src={thumbSrc}
                        alt={`${product.name} ${side}`}
                        className="h-12 w-9 rounded-md border border-hairline object-cover"
                      />
                    )}
                    <span>{side} view</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-6">
            <span className="meta-label text-tidal">{product.edition}</span>
            <h1 className="mt-2 font-display text-4xl font-medium text-mist">
              {product.name}
            </h1>

            <div className="mt-5 flex items-center gap-4 border-y border-hairline py-4">
              <span className="font-display text-2xl text-mist">{product.price}</span>
              <span className="rounded-full border border-tidal/35 bg-tidal/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-tidal">
                {product.availability}
              </span>
            </div>

            <p className="mt-6 text-[15px] leading-relaxed text-pewter">
              {product.description}
            </p>

            <div className="mt-7">
              <span className="meta-label mb-3 block">Select Size</span>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[48px] rounded-lg border px-3 py-2 font-mono text-xs transition-colors ${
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

            <ul className="mt-7 space-y-2 border-t border-hairline pt-5">
              {product.details.map((d) => (
                <li key={d} className="flex items-center gap-2.5 text-sm text-pewter">
                  <span className="h-px w-3 bg-tidal/60" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>

            <div className="mt-9">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary w-full justify-center py-3.5 sm:w-auto sm:px-8"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Enquire on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
