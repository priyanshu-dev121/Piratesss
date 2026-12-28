import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useContent } from '../../context/ContentContext';
import { PiratesLogo } from '../Brand/PiratesLogo';
import { SocialIcon } from '../Brand/SocialIcon';
import { FooterSpotlightText } from './FooterSpotlightText';
import { modalBackdrop, modalPanel } from '../../animations/motion';

type LegalDoc = 'privacy' | 'terms' | null;

const ABOUT_LINKS = [
  { label: 'About Us', to: '/about' },
  { label: 'Our Team', to: '/roster' },
  { label: 'Management', to: '/management' },
  { label: 'Hall of Fame', to: '/hall-of-fame' },
  { label: 'Contact Us', to: '/contact' },
];

const EXPLORE_LINKS = [
  { label: 'Active Roster', to: '/roster' },
  { label: 'Achievements', to: '/achievements' },
  { label: 'Tournament History', to: '/tournament-history' },
  { label: 'Merchandise', to: '/merch' },
  { label: 'Media', to: '/media' },
  { label: 'Join the Crew', to: '/join' },
];

export const Footer: React.FC = () => {
  const { settings } = useContent();
  const [legalDoc, setLegalDoc] = useState<LegalDoc>(null);

  const footerSocials = settings.socials.filter(
    (s) => s.platform === 'instagram' || s.platform === 'discord'
  );
  const discordSocial = settings.socials.find((s) => s.platform === 'discord');
  const discordHref = discordSocial?.url && !discordSocial.url.startsWith('#')
    ? discordSocial.url
    : undefined;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLegalDoc(null);
    };
    if (legalDoc) {
      window.addEventListener('keydown', onKeyDown);
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [legalDoc]);

  return (
    <footer className="relative w-full overflow-x-clip border-t border-white/[0.08] bg-[#040710]/95 text-mist backdrop-blur-md">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigoflare/45 to-transparent"
      />
      {/* Upper ~40–45%: Oversized Interactive Brand Typography */}
      <FooterSpotlightText />

      {/* Lower Balanced 4-Column Layout */}
      <div className="editorial-container pb-10 pt-4 sm:pb-16 sm:pt-6 lg:pb-20 lg:pt-10">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-2 sm:gap-12 lg:grid-cols-12 lg:gap-10">
          {/* COLUMN 1 — BRAND & SOCIALS */}
          <div className="col-span-2 sm:col-span-1 lg:col-span-4">
            <Link to="/" aria-label="Pirates Esports Home" className="inline-block">
              <PiratesLogo size="md" />
            </Link>

            <div className="mt-2.5 flex flex-wrap items-center gap-2.5 sm:mt-3 sm:gap-3">
              {footerSocials.map((social) => (
                <a
                  key={social.label}
                  href={social.url}
                  aria-label={social.label}
                  target={social.url.startsWith('http') ? '_blank' : undefined}
                  rel={social.url.startsWith('http') ? 'noreferrer' : undefined}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-white/90 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/10 hover:text-white"
                >
                  <SocialIcon platform={social.platform} className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px]" />
                </a>
              ))}
            </div>
          </div>

          {/* COLUMN 2 — ABOUT */}
          <div className="col-span-1 lg:col-span-2">
            <h3 className="mb-3.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white sm:mb-5 sm:text-[11px]">
              About
            </h3>
            <ul className="space-y-2.5 sm:space-y-3.5">
              {ABOUT_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-xs text-[#9299A3] transition-colors duration-200 hover:text-white sm:text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* COLUMN 3 — EXPLORE */}
          <div className="col-span-1 lg:col-span-3">
            <h3 className="mb-3.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white sm:mb-5 sm:text-[11px]">
              Explore
            </h3>
            <ul className="space-y-2.5 sm:space-y-3.5">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-xs text-[#9299A3] transition-colors duration-200 hover:text-white sm:text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* COLUMN 4 — CONTACT */}
          <div className="col-span-2 sm:col-span-1 lg:col-span-3">
            <h3 className="mb-3.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white sm:mb-5 sm:text-[11px]">
              Contact
            </h3>
            <ul className="space-y-2.5 text-xs text-[#C4CAD2] sm:space-y-3.5 sm:text-sm">
              <li>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="break-all transition-colors duration-200 hover:text-white"
                >
                  {settings.contactEmail}
                </a>
              </li>
              <li>
                {discordHref ? (
                  <a
                    href={discordHref}
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors duration-200 hover:text-white"
                  >
                    Official Discord Server
                  </a>
                ) : (
                  <span className="text-[#9299A3]">Discord Invite — Coming Soon</span>
                )}
              </li>
              <li>
                <Link
                  to="/contact"
                  className="transition-colors duration-200 hover:text-white"
                >
                  Business &amp; Partnership Enquiries
                </Link>
              </li>
              <li>
                <Link
                  to="/join"
                  className="transition-colors duration-200 hover:text-white"
                >
                  Recruitment Enquiries
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Subtle Divider & Legal Row */}
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/[0.08] pt-6 sm:mt-16 sm:flex-row sm:items-center sm:gap-4 sm:pt-8">
          <p className="text-xs text-[#9299A3]">
            © Pirates Esports. All Rights Reserved.
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setLegalDoc('privacy')}
              className="text-xs text-[#9299A3] transition-colors duration-200 hover:text-white"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalDoc('terms')}
              className="text-xs text-[#9299A3] transition-colors duration-200 hover:text-white"
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>

      {/* Legal Policy Modal */}
      <AnimatePresence>
        {legalDoc && (
          <motion.div
            variants={modalBackdrop}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setLegalDoc(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              variants={modalPanel}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              className="max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-xl border border-white/10 bg-slatebase p-5 sm:p-10"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="meta-label text-tidal">Legal Notice</span>
                  <h3 className="mt-2 font-display text-2xl font-medium text-mist">
                    {legalDoc === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setLegalDoc(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-pewter transition-colors hover:border-tidal/50 hover:text-mist"
                  aria-label="Close legal dialog"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-6 space-y-4 text-sm leading-relaxed text-pewter">
                {legalDoc === 'privacy' ? (
                  <>
                    <p>
                      This placeholder privacy notice should be replaced with your organisation&apos;s
                      reviewed policy prior to collecting personal applications or enquiries.
                    </p>
                    <p>
                      Recruitment and contact form submissions are transmitted directly to the
                      Pirates Esports backend database when configured.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      This placeholder document outlines template Terms &amp; Conditions for Pirates
                      Esports. Update with jurisdiction-specific terms covering intellectual
                      property, merchandise orders, and community guidelines.
                    </p>
                    <p>
                      Free Fire is a registered trademark of its respective owner. Pirates Esports is
                      an independent esports organisation.
                    </p>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  );
};
