export interface PartnerSlot {
  id: string;
  slotLabel: string;
  name: string;
  tier: string;
  description: string;
  websiteUrl?: string;
  logo?: string;
}

/**
 * Do not add fabricated sponsor relationships.
 * Replace these open slots once official partnerships are signed.
 */
export const partnerSlots: PartnerSlot[] = [
  {
    id: 'partner-slot-01',
    slotLabel: 'PARTNER · 01',
    name: 'Open Slot',
    tier: 'Principal Partner',
    description: 'Available placement for a headline commercial or strategic partner aligned with Pirates Esports.',
  },
  {
    id: 'partner-slot-02',
    slotLabel: 'PARTNER · 02',
    name: 'Open Slot',
    tier: 'Apparel / Gear Partner',
    description: 'Available placement for official teamwear, peripherals, or mobile esports hardware collaborations.',
  },
  {
    id: 'partner-slot-03',
    slotLabel: 'PARTNER · 03',
    name: 'Open Slot',
    tier: 'Media / Platform Partner',
    description: 'Available placement for broadcast, streaming, or digital storytelling collaborations.',
  },
  {
    id: 'partner-slot-04',
    slotLabel: 'PARTNER · 04',
    name: 'Open Slot',
    tier: 'Community Partner',
    description: 'Available placement for grassroots tournament hosts and community ecosystem partners.',
  },
];
