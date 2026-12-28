import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { PlaceholderFrame } from '../components/Brand/PlaceholderFrame';
import { SocialIcon } from '../components/Brand/SocialIcon';
import { EDITORIAL_EASE } from '../animations/motion';

export const PlayerDetails: React.FC = () => {
  const { players } = useContent();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [id]);

  const currentIndex = players.findIndex((p) => p.id === id);
  const player = currentIndex >= 0 ? players[currentIndex] : undefined;

  if (!player) {
    return (
      <main className="flex min-h-[78vh] items-center justify-center bg-obsidian pt-24">
        <div className="editorial-container max-w-xl text-center">
          <span className="meta-label text-tidal">Profile Not Found</span>
          <h1 className="mt-4 font-display text-4xl font-medium text-mist">
            This roster entry could not be located.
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

  const prevPlayer = players[(currentIndex - 1 + players.length) % players.length];
  const nextPlayer = players[(currentIndex + 1) % players.length];

  const handleBackToRoster = () => {
    navigate('/roster');
  };

  return (
    <main className="min-h-screen bg-obsidian pb-24 pt-28 sm:pt-32">
      <div className="editorial-container">
        <button
          type="button"
          onClick={handleBackToRoster}
          className="mb-10 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-pewter transition-colors hover:text-mist"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-tidal" />
          <span>Back to Roster</span>
        </button>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
          className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16"
        >
          {/* Portrait Column */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden border border-hairline bg-surface">
              <PlaceholderFrame
                src={player.image}
                alt={`${player.ign} official portrait placeholder`}
                aspectClass="aspect-[4/5]"
                slotLabel={player.slot}
                hint="REPLACE IN src/data/players.ts"
                variant="portrait"
              />
              <span className="absolute right-5 top-5 font-display text-4xl font-medium tracking-[-0.04em] text-mist/85">
                {player.jerseyNumber === '—' ? 'AL' : `#${player.jerseyNumber}`}
              </span>
            </div>
          </div>

          {/* Info Column */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-tidal/40 bg-tidal/10 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-tidal">
                {player.status}
              </span>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-pewter">
                {player.tenure}
              </span>
            </div>

            <h1 className="mt-6 font-display text-[clamp(2.8rem,6vw,5rem)] font-medium leading-[0.98] tracking-[-0.04em] text-mist">
              {player.ign}
            </h1>
            <p className="mt-2 text-lg text-pewter">{player.realName}</p>

            {/* Metadata strip */}
            <div className="mt-8 grid grid-cols-2 gap-6 border-y border-hairline py-6 sm:grid-cols-3">
              <div>
                <span className="meta-label block">Role</span>
                <span className="mt-2 block text-base font-medium text-mist">
                  {player.role}
                </span>
              </div>
              <div>
                <span className="meta-label block">Jersey</span>
                <span className="mt-2 block text-base font-medium text-mist">
                  {player.jerseyNumber === '—' ? 'Alumni' : `#${player.jerseyNumber}`}
                </span>
              </div>
              <div>
                <span className="meta-label block">Division</span>
                <span className="mt-2 block text-base font-medium text-mist">
                  Free Fire
                </span>
              </div>
            </div>

            <p className="mt-8 max-w-2xl text-[16px] leading-relaxed text-pewter">
              {player.bio}
            </p>

            {/* Editable profile notes */}
            {player.notes.length > 0 && (
              <div className="mt-8 border border-hairline bg-slatebase/70 p-6">
                <span className="meta-label text-tidal">Profile Notes</span>
                <ul className="mt-4 space-y-2.5">
                  {player.notes.map((note) => (
                    <li key={note} className="flex items-center gap-3 text-sm text-pewter">
                      <span className="h-px w-3 bg-tidal/60" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Social links */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {player.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.url}
                  className="inline-flex items-center gap-2.5 rounded-full border border-hairline bg-white/[0.02] px-5 py-2.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-mist transition-colors hover:border-tidal/60 hover:bg-tidal/10"
                >
                  <SocialIcon platform={social.platform} className="h-3.5 w-3.5 text-tidal" />
                  <span>{social.label}</span>
                </a>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Prev / Next Player Navigation */}
        <div className="mt-20 grid grid-cols-1 gap-4 border-t border-hairline pt-10 sm:grid-cols-2">
          <Link
            to={`/players/${prevPlayer.id}`}
            className="group flex items-center justify-between border border-hairline bg-surface/35 p-6 transition-colors hover:border-tidal/40"
          >
            <div>
              <span className="meta-label block">Previous</span>
              <span className="mt-1.5 block font-display text-xl font-medium text-mist transition-colors group-hover:text-tidal">
                {prevPlayer.ign}
              </span>
            </div>
            <ArrowLeft className="h-4 w-4 text-pewter transition-transform group-hover:-translate-x-1 group-hover:text-tidal" />
          </Link>

          <Link
            to={`/players/${nextPlayer.id}`}
            className="group flex items-center justify-between border border-hairline bg-surface/35 p-6 transition-colors hover:border-tidal/40"
          >
            <div>
              <span className="meta-label block">Next</span>
              <span className="mt-1.5 block font-display text-xl font-medium text-mist transition-colors group-hover:text-tidal">
                {nextPlayer.ign}
              </span>
            </div>
            <ArrowRight className="h-4 w-4 text-pewter transition-transform group-hover:translate-x-1 group-hover:text-tidal" />
          </Link>
        </div>
      </div>
    </main>
  );
};
