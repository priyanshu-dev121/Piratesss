import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PiratesMark } from '../Brand/PiratesLogo';
import { TypewriterText } from '../Brand/TypewriterText';
import { useContent } from '../../context/ContentContext';
import { optimizeCloudinaryUrl } from '../../utils/cloudinary';
import heroRosterArt from '../../assets/images/team-roster-key-art.jpg';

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
  const [imgFailed, setImgFailed] = useState(false);
  const artStageRef = useRef<HTMLDivElement>(null);

  const heroArtSrc =
    (!imgFailed && optimizeCloudinaryUrl(settings.logoUrl || undefined, 'gallery')) ||
    heroRosterArt;

  const handleArtPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !artStageRef.current) return;
    const rect = artStageRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    const rx = ((50 - py) / 50) * 3.5;
    const ry = ((px - 50) / 50) * 3.5;
    artStageRef.current.style.setProperty('--hx', `${px.toFixed(1)}%`);
    artStageRef.current.style.setProperty('--hy', `${py.toFixed(1)}%`);
    artStageRef.current.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    artStageRef.current.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
  };

  const handleArtPointerLeave = () => {
    if (!artStageRef.current) return;
    artStageRef.current.style.setProperty('--rx', '0deg');
    artStageRef.current.style.setProperty('--ry', '0deg');
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-hairline bg-transparent pt-[60px] sm:pt-[72px]"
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

      <div className="editorial-container relative z-10 grid grid-cols-1 items-center gap-6 pb-4 pt-8 sm:gap-10 sm:pt-16 lg:grid-cols-12 lg:items-end lg:gap-8 lg:pb-0 lg:pt-12">
        {/* Left Editorial Stack */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-20 lg:col-span-6 lg:self-center lg:pb-20 lg:pt-6"
        >
          {/* Corner-anchor badge with steel + sea + brass corners */}
          <div className="relative mb-5 inline-flex items-center gap-2 border border-white/10 bg-slatebase/90 px-2.5 py-1 backdrop-blur-sm sm:mb-7 sm:gap-2.5 sm:px-3.5 sm:py-1.5">
            <span className="pointer-events-none absolute -left-[2px] -top-[2px] h-1.5 w-1.5 border-l border-t border-brass" />
            <span className="pointer-events-none absolute -right-[2px] -top-[2px] h-1.5 w-1.5 border-r border-t border-sea" />
            <span className="pointer-events-none absolute -bottom-[2px] -left-[2px] h-1.5 w-1.5 border-b border-l border-sea" />
            <span className="pointer-events-none absolute -bottom-[2px] -right-[2px] h-1.5 w-1.5 border-b border-r border-brass" />
            <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brass/55" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brass sm:h-2 sm:w-2" />
            </span>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.15em] text-mist/90 sm:text-[11px] sm:tracking-[0.2em]">
              {settings.orgName} <span className="text-pewter">·</span>{' '}
              <span className="text-sea">{settings.gameTitle}</span>
            </span>
          </div>

          <h1 className="font-display text-[clamp(1.85rem,7.8vw,2.65rem)] font-medium uppercase leading-[1.04] tracking-[-0.035em] text-mist sm:text-[clamp(2.3rem,4.5vw,4.25rem)] sm:leading-[1.03]">
            <span className="block">We don&apos;t follow</span>
            <span className="block text-mist/90">the current.</span>
            <span className="mt-1 block">
              We command the <span className="steel-brass-text">waves.</span>
            </span>
          </h1>

          {/* Smooth Typewriter Effect */}
          <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.15em] sm:mt-6 sm:gap-3 sm:text-xs sm:tracking-[0.22em]">
            <span className="h-px w-4 bg-gradient-to-r from-sea to-brass sm:w-7" />
            <span className="text-pewter">PIRATES ESPORTS —</span>
            <TypewriterText
              phrases={HERO_TYPEWRITER_PHRASES}
              className="text-brass"
            />
          </div>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-pewter sm:mt-5 sm:text-[15.5px]">
            {settings.heroDescription}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-9 sm:flex-row sm:gap-3">
            <Link to="/roster" className="btn-primary whitespace-nowrap px-4 py-2 text-xs sm:w-auto sm:px-6 sm:py-3 sm:text-sm">
              <span>Explore the Roster</span>
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Link>
            <Link to="/about" className="btn-secondary whitespace-nowrap px-4 py-2 text-xs sm:w-auto sm:px-6 sm:py-3 sm:text-sm">
              <span>Our Journey</span>
            </Link>
          </div>
        </motion.div>

        {/* Right Borderless Seamlessly Merged Team Key Art */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="group/heroart relative z-10 flex items-end justify-center lg:col-span-6 lg:-ml-4"
        >
          {/* Ambient behind-roster depth glow that blooms gently on hover */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(76,161,173,0.16),rgba(200,169,120,0.08)_45%,transparent_72%)] opacity-60 blur-2xl transition-all duration-700 group-hover/heroart:scale-110 group-hover/heroart:opacity-100 sm:h-[420px] sm:w-[420px]"
          />

          {/* Subtle rotating naval compass arcs orbiting behind the team */}
          <div
            aria-hidden="true"
            className="animate-compass-slow pointer-events-none absolute left-1/2 top-1/2 hidden h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-sea/[0.16] transition-all duration-700 group-hover/heroart:scale-[1.04] group-hover/heroart:border-sea/[0.34] sm:block lg:h-[520px] lg:w-[520px]"
          >
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-brass/80 shadow-[0_0_12px_rgba(200,169,120,0.85)]" />
          </div>
          <div
            aria-hidden="true"
            className="animate-compass-reverse pointer-events-none absolute left-1/2 top-1/2 hidden h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brass/[0.1] transition-all duration-700 group-hover/heroart:scale-[1.03] group-hover/heroart:border-brass/[0.25] lg:block"
          >
            <span className="absolute left-1/2 top-0 h-2.5 w-px -translate-x-1/2 bg-brass/55" />
            <span className="absolute bottom-0 left-1/2 h-2.5 w-px -translate-x-1/2 bg-brass/55" />
            <span className="absolute left-0 top-1/2 h-px w-2.5 -translate-y-1/2 bg-sea/55" />
            <span className="absolute right-0 top-1/2 h-px w-2.5 -translate-y-1/2 bg-sea/55" />
          </div>

          <div
            ref={artStageRef}
            onPointerMove={handleArtPointerMove}
            onPointerLeave={handleArtPointerLeave}
            style={
              {
                '--hx': '50%',
                '--hy': '42%',
                '--rx': '0deg',
                '--ry': '0deg',
                transform: 'perspective(1100px) rotateX(var(--rx)) rotateY(var(--ry))',
                transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
              } as React.CSSProperties
            }
            className="relative w-full max-w-[460px] will-change-transform sm:max-w-[520px] lg:max-w-[600px]"
          >
            <Link to="/roster" aria-label="View full Pirates Esports roster" className="block">
              <div
                className="relative aspect-[4/5] w-full overflow-hidden"
                style={{
                  WebkitMaskImage:
                    'radial-gradient(ellipse 88% 92% at 50% 46%, #000 62%, rgba(0,0,0,0.75) 80%, transparent 99%)',
                  maskImage:
                    'radial-gradient(ellipse 88% 92% at 50% 46%, #000 62%, rgba(0,0,0,0.75) 80%, transparent 99%)',
                }}
              >
                <img
                  src={heroArtSrc}
                  alt="Pirates Esports competitive team roster"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover object-top transition-all duration-700 ease-out group-hover/heroart:scale-[1.045] group-hover/heroart:brightness-[1.07] group-hover/heroart:contrast-[1.03]"
                />

                {/* Minimal silk flag wave ripple across dark obsidian backdrop */}
                <div
                  aria-hidden="true"
                  className="animate-flag-silk pointer-events-none absolute -inset-x-10 inset-y-4 opacity-40 mix-blend-screen transition-opacity duration-700 group-hover/heroart:opacity-85"
                  style={{
                    background:
                      'linear-gradient(108deg, transparent 14%, rgba(255,153,51,0.065) 26%, rgba(142,181,201,0.09) 38%, transparent 50%, rgba(242,241,236,0.075) 62%, rgba(76,161,173,0.085) 74%, rgba(19,136,8,0.06) 84%, transparent 94%)',
                  }}
                />

                {/* Subtle waving banner edge fold highlight */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 400 500"
                  preserveAspectRatio="none"
                  className="animate-flag-silk pointer-events-none absolute inset-0 h-full w-full opacity-35 mix-blend-screen transition-opacity duration-700 group-hover/heroart:opacity-75"
                  style={{ animationDelay: '-2.8s', animationDuration: '9.5s' }}
                >
                  <defs>
                    <linearGradient id="hero-flag-fold" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="rgba(255,153,51,0.16)" />
                      <stop offset="48%" stopColor="rgba(242,241,236,0.14)" />
                      <stop offset="100%" stopColor="rgba(19,136,8,0.16)" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M-20,90 C90,40 160,150 280,105 C350,78 395,115 430,95"
                    fill="none"
                    stroke="url(#hero-flag-fold)"
                    strokeWidth="1.25"
                    opacity="0.7"
                  />
                  <path
                    d="M-20,126 C85,78 165,184 285,138 C355,110 398,148 430,128"
                    fill="none"
                    stroke="rgba(142,181,201,0.18)"
                    strokeWidth="0.9"
                  />
                </svg>

                {/* Cursor-following champagne brass & sea-teal spotlight aura */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-500 group-hover/heroart:opacity-100"
                  style={{
                    background:
                      'radial-gradient(280px circle at var(--hx, 50%) var(--hy, 42%), rgba(200,169,120,0.22), rgba(76,161,173,0.16) 44%, transparent 74%)',
                  }}
                />

                {/* Diagonal editorial sheen sweep on hover */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.12] to-transparent opacity-0 transition-all duration-1000 ease-out group-hover/heroart:translate-x-[320%] group-hover/heroart:opacity-100"
                />

                {/* Edge feather gradients so there is zero visible frame edge */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#070B14] via-[#070B14]/60 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-[#070B14]/80 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-14 bg-gradient-to-l from-[#070B14]/80 to-transparent"
                />
              </div>
            </Link>

            {/* Restrained division badge floating cleanly in lower fade */}
            <Link
              to="/roster"
              className="absolute bottom-3 left-4 right-4 z-20 flex items-center justify-between gap-2 overflow-hidden rounded-xl border border-brass/20 bg-obsidian/75 px-3.5 py-2 backdrop-blur-md transition-all duration-500 group-hover/heroart:-translate-y-0.5 group-hover/heroart:border-brass/45 group-hover/heroart:bg-obsidian/88 group-hover/heroart:shadow-[0_14px_38px_-14px_rgba(200,169,120,0.35)] sm:bottom-6 sm:left-8 sm:right-8 sm:px-4 sm:py-2.5"
            >
              {/* Minimalist tricolour hairline ribbon along bottom edge of pill */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] opacity-55 transition-opacity duration-500 group-hover/heroart:opacity-95"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(255,153,51,0.85) 0%, rgba(242,241,236,0.85) 50%, rgba(19,136,8,0.85) 100%)',
                }}
              />
              <div className="flex items-center gap-2.5 sm:gap-3">
                <PiratesMark className="h-6 w-6 transition-transform duration-500 group-hover/heroart:scale-105 sm:h-7 sm:w-7" />
                <div className="leading-none">
                  <p className="font-display text-[11px] font-medium uppercase tracking-[0.14em] text-mist sm:text-xs sm:tracking-[0.16em]">
                    Official Division
                  </p>
                  <p className="mt-0.5 font-mono text-[9.5px] text-pewter sm:mt-1 sm:text-[10px]">
                    {settings.gameTitle} Competitive
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-sea transition-colors duration-300 group-hover/heroart:text-brass sm:text-[10px]">
                {/* Tiny minimal waving tricolour flag icon */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 18 12"
                  className="h-2.5 w-3.5 shrink-0 opacity-85 transition-transform duration-500 group-hover/heroart:scale-110"
                >
                  <path d="M1 1.5 Q5.5 0.3 9 1.5 T17 1.5 V4.5 Q13.5 3.3 9 4.5 T1 4.5 Z" fill="#FF9933" />
                  <path d="M1 4.5 Q5.5 3.3 9 4.5 T17 4.5 V7.5 Q13.5 6.3 9 7.5 T1 7.5 Z" fill="#F2F1EC" />
                  <circle cx="9" cy="6" r="1.05" fill="#1D4ED8" />
                  <path d="M1 7.5 Q5.5 6.3 9 7.5 T17 7.5 V10.5 Q13.5 9.3 9 10.5 T1 10.5 Z" fill="#138808" />
                </svg>
                <span>FF · DIV 01</span>
                <ArrowRight className="h-3 w-3 -translate-x-1 opacity-0 transition-all duration-300 group-hover/heroart:translate-x-0 group-hover/heroart:opacity-100" />
              </span>
            </Link>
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
