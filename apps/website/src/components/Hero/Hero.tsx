import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PiratesMark } from '../Brand/PiratesLogo';
import { PlaceholderFrame } from '../Brand/PlaceholderFrame';
import { TypewriterText } from '../Brand/TypewriterText';
import { useContent } from '../../context/ContentContext';

const HERO_TYPEWRITER_PHRASES = [
  'BUILT TO CONQUER.',
  'COMMAND THE WAVES.',
  'FORGED IN DISCIPLINE.',
  'INDEPENDENT FREE FIRE ORG.',
  'PRECISION OVER NOISE.',
];

const HERO_MOTES = [
  { left: '12%', top: '24%', size: 'h-1 w-1', color: 'bg-brass/70', delay: '0s', duration: '9s' },
  { left: '28%', top: '68%', size: 'h-1 w-1', color: 'bg-sea/70', delay: '1.8s', duration: '11s' },
  { left: '44%', top: '18%', size: 'h-[3px] w-[3px]', color: 'bg-tidal/60', delay: '3.2s', duration: '10s' },
  { left: '61%', top: '76%', size: 'h-1 w-1', color: 'bg-brass/55', delay: '2.4s', duration: '12s' },
  { left: '78%', top: '16%', size: 'h-1 w-1', color: 'bg-sea/65', delay: '0.9s', duration: '9.5s' },
  { left: '89%', top: '58%', size: 'h-[3px] w-[3px]', color: 'bg-brass/65', delay: '4.1s', duration: '10.5s' },
];

export const Hero: React.FC = () => {
  const { settings } = useContent();

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-hairline bg-transparent pt-[72px]"
    >
      {/* Tactile matte film-grain + subtle architectural grid */}
      <div
        aria-hidden="true"
        className="film-grain pointer-events-none absolute inset-0 opacity-[0.038]"
      />
      <div
        aria-hidden="true"
        className="subtle-grid pointer-events-none absolute inset-0 opacity-55 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_76%)]"
      />

      {/* Triple-point atmospheric lighting: Deep Royal Indigo + Abyssal Sea Teal + Brass whisper */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 56% 50% at 76% 28%, rgba(79,70,229,0.22), transparent 64%), radial-gradient(ellipse 48% 44% at 18% 72%, rgba(76,161,173,0.16), transparent 62%), radial-gradient(ellipse 38% 34% at 50% 10%, rgba(200,169,120,0.08), transparent 66%)',
        }}
      />

      {/* Ultra-sparse drifting compass motes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {HERO_MOTES.map((mote, i) => (
          <span
            key={i}
            style={{
              left: mote.left,
              top: mote.top,
              animationDelay: mote.delay,
              animationDuration: mote.duration,
            }}
            className={`animate-mote absolute rounded-full ${mote.size} ${mote.color}`}
          />
        ))}
      </div>

      <div className="editorial-container relative z-10 grid grid-cols-1 items-center gap-10 py-10 sm:gap-12 sm:py-20 lg:grid-cols-12 lg:gap-14 lg:py-24">
        {/* Left Editorial Stack */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-7"
        >
          {/* Corner-anchor badge with steel + sea + brass corners */}
          <div className="relative mb-7 inline-flex items-center gap-2.5 border border-white/10 bg-slatebase/90 px-3.5 py-1.5 backdrop-blur-sm">
            <span className="pointer-events-none absolute -left-[2px] -top-[2px] h-1.5 w-1.5 border-l border-t border-brass" />
            <span className="pointer-events-none absolute -right-[2px] -top-[2px] h-1.5 w-1.5 border-r border-t border-sea" />
            <span className="pointer-events-none absolute -bottom-[2px] -left-[2px] h-1.5 w-1.5 border-b border-l border-sea" />
            <span className="pointer-events-none absolute -bottom-[2px] -right-[2px] h-1.5 w-1.5 border-b border-r border-brass" />
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brass/55" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brass" />
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-mist/90">
              {settings.orgName} <span className="text-pewter">·</span>{' '}
              <span className="text-sea">{settings.gameTitle}</span>
            </span>
          </div>

          <h1 className="font-display text-[clamp(2.35rem,5.2vw,4.5rem)] font-medium uppercase leading-[1.03] tracking-[-0.035em] text-mist">
            <span className="block">We don&apos;t follow</span>
            <span className="block text-mist/90">the current.</span>
            <span className="mt-1 block">
              We command the <span className="steel-brass-text">waves.</span>
            </span>
          </h1>

          {/* Smooth Typewriter Effect */}
          <div className="mt-6 flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.22em]">
            <span className="h-px w-7 bg-gradient-to-r from-sea to-brass" />
            <span className="text-pewter">PIRATES ESPORTS —</span>
            <TypewriterText
              phrases={HERO_TYPEWRITER_PHRASES}
              className="text-brass"
            />
          </div>

          <p className="mt-5 max-w-xl text-[15.5px] leading-relaxed text-pewter">
            {settings.heroDescription}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center">
            <Link to="/roster" className="btn-primary w-full px-6 py-3 sm:w-auto">
              <span>Explore the Roster</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/about" className="btn-secondary w-full px-6 py-3 sm:w-auto">
              <span>Our Journey</span>
            </Link>
          </div>
        </motion.div>

        {/* Right Cinematic Visual Frame with slow naval compass rings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="relative flex justify-center lg:col-span-5"
        >
          {/* Subtle rotating compass arcs + orbiting brass beacon */}
          <div
            aria-hidden="true"
            className="animate-compass-slow pointer-events-none absolute -inset-6 hidden rounded-full border border-dashed border-sea/[0.22] sm:block"
          >
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-brass shadow-[0_0_12px_rgba(200,169,120,0.9)]" />
          </div>
          <div
            aria-hidden="true"
            className="animate-compass-reverse pointer-events-none absolute -inset-12 hidden rounded-full border border-brass/[0.12] lg:block"
          >
            <span className="absolute left-1/2 top-0 h-2.5 w-px -translate-x-1/2 bg-brass/65" />
            <span className="absolute bottom-0 left-1/2 h-2.5 w-px -translate-x-1/2 bg-brass/65" />
            <span className="absolute left-0 top-1/2 h-px w-2.5 -translate-y-1/2 bg-sea/65" />
            <span className="absolute right-0 top-1/2 h-px w-2.5 -translate-y-1/2 bg-sea/65" />
          </div>

          <div className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-surface/95 via-[#0E151B] to-slatebase/95 p-3 shadow-[0_32px_90px_-28px_rgba(0,0,0,0.9),0_0_60px_-30px_rgba(90,162,168,0.22)]">
            <span className="pointer-events-none absolute right-6 top-6 z-20 rounded-md border border-sea/25 bg-obsidian/75 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.2em] text-sea backdrop-blur-sm">
              FF · DIV 01
            </span>
            <PlaceholderFrame
              src={settings.logoUrl || undefined}
              alt="Pirates Esports official branding artwork"
              aspectClass="aspect-[4/5] rounded-xl"
              slotLabel="TEAM / KEY ART SLOT"
              hint="UPLOAD VIA ADMIN CMS"
              variant="portrait"
            />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2 rounded-xl border border-brass/25 bg-obsidian/88 px-3 py-2.5 backdrop-blur-md sm:bottom-6 sm:left-6 sm:right-6 sm:px-4 sm:py-3">
              <div className="flex items-center gap-3">
                <PiratesMark className="h-7 w-7" />
                <div className="leading-none">
                  <p className="font-display text-xs font-medium uppercase tracking-[0.16em] text-mist">
                    Official Division
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-pewter">
                    {settings.gameTitle} Competitive
                  </p>
                </div>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-brass">
                EST. TBD
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Subtle maritime horizon hairline */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 28"
        preserveAspectRatio="none"
        className="pointer-events-none block h-5 w-full opacity-55"
      >
        <defs>
          <linearGradient id="horizon-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(90,162,168,0)" />
            <stop offset="32%" stopColor="rgba(90,162,168,0.55)" />
            <stop offset="68%" stopColor="rgba(200,169,120,0.55)" />
            <stop offset="100%" stopColor="rgba(200,169,120,0)" />
          </linearGradient>
        </defs>
        <path
          d="M0,18 Q240,4 480,16 T960,14 T1440,18"
          fill="none"
          stroke="url(#horizon-grad)"
          strokeWidth="1"
        />
      </svg>
    </section>
  );
};
