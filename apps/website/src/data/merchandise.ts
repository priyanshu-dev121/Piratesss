export interface MerchProduct {
  id: string;
  code: string;
  name: string;
  edition: string;
  price: string;
  availability: 'Coming Soon' | 'In Stock' | 'Pre-Order Slot' | 'Out of Stock' | 'Archive Slot';
  sizes: string[];
  frontImage?: string;
  backImage?: string;
  galleryImages?: string[];
  description: string;
  details: string[];
}

/**
 * Neutral merchandise catalogue placeholders.
 * No jersey designs are fabricated; insert official front/back photography when finalised.
 */
export const merchProducts: MerchProduct[] = [
  {
    id: 'official-home-jersey',
    code: 'KIT · 01',
    name: 'Official Home Jersey',
    edition: 'Primary Collection',
    price: 'Price TBD',
    availability: 'Coming Soon',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    description:
      'Placeholder listing for the official Pirates Esports Home Jersey. Insert finalised product specification, fabric composition, and official studio photography.',
    details: [
      'Front & back image slots prepared',
      'Optional player IGN customisation (confirm at release)',
      'Update pricing & WhatsApp enquiry number in src/data/site.ts',
    ],
  },
  {
    id: 'away-jersey',
    code: 'KIT · 02',
    name: 'Away Jersey',
    edition: 'Alternate Collection',
    price: 'Price TBD',
    availability: 'Coming Soon',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    description:
      'Placeholder listing for the Pirates Esports Away Jersey. Ready for high-resolution front and rear garment imagery once approved.',
    details: [
      'Front & back image slots prepared',
      'Match-grade silhouette placeholder',
      'Available sizing editable inside src/data/merchandise.ts',
    ],
  },
  {
    id: 'special-edition',
    code: 'KIT · 03',
    name: 'Special Edition',
    edition: 'Limited Release',
    price: 'Price TBD',
    availability: 'Pre-Order Slot',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    description:
      'Placeholder listing reserved for tournament-specific or commemorative capsule jerseys released across competitive milestones.',
    details: [
      'Reserved for numbered capsule releases',
      'Front & back gallery toggle enabled',
      'Direct WhatsApp enquiry flow connected',
    ],
  },
  {
    id: 'previous-editions',
    code: 'ARC · 04',
    name: 'Previous Editions',
    edition: 'Vault Archive',
    price: 'Archive',
    availability: 'Archive Slot',
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Dedicated archive slot preserving earlier Pirates Esports jersey seasons and legacy apparel editions for community reference.',
    details: [
      'Historical release archive slot',
      'Swap placeholder frames with legacy photos',
      'Enquire for restock status via WhatsApp',
    ],
  },
];
