import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Copy, Send } from 'lucide-react';
import { useContent } from '../../context/ContentContext';
import { submitPublicApplication } from '../../services/api';
import { SectionHeading } from '../Brand/SectionHeading';
import { defaultViewport, fadeUp } from '../../animations/motion';

const categories = [
  { id: 'Players', desc: 'Active or substitute Free Fire roster applicants.' },
  { id: 'Management', desc: 'Operations, coaching, and team coordination.' },
  { id: 'Content Creators', desc: 'Streamers, video editors, and storytellers.' },
  { id: 'Designers', desc: 'Brand, motion, and matchday graphic designers.' },
  { id: 'Community Team', desc: 'Moderators and grassroots community leads.' },
] as const;

type FormState = {
  fullName: string;
  ign: string;
  age: string;
  preferredRole: string;
  experience: string;
  gameId: string;
  socialProfile: string;
  gameplayLink: string;
};

const initialForm: FormState = {
  fullName: '',
  ign: '',
  age: '',
  preferredRole: 'Players',
  experience: '',
  gameId: '',
  socialProfile: '',
  gameplayLink: '',
};

type FormErrors = Partial<Record<keyof FormState, string>>;

function isValidUrl(val: string): boolean {
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const Recruitment: React.FC = () => {
  const { settings: siteConfig, isLiveApi } = useContent();
  const [form, setForm] = useState<FormState>(initialForm);
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [validatedDraft, setValidatedDraft] = useState<FormState | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [copied, setCopied] = useState(false);

  const updateField = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
    if (validatedDraft) setValidatedDraft(null);
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      next.fullName = 'Enter your full name.';
    }
    if (!form.ign.trim()) {
      next.ign = 'Enter your in-game name or handle.';
    }
    const ageNum = Number(form.age);
    if (!form.age.trim() || Number.isNaN(ageNum) || ageNum < 13 || ageNum > 65) {
      next.age = 'Enter a valid age (13–65).';
    }
    if (!form.preferredRole.trim()) {
      next.preferredRole = 'Select a preferred role.';
    }
    if (!form.experience.trim() || form.experience.trim().length < 15) {
      next.experience = 'Share a brief summary (minimum 15 characters).';
    }
    if (form.preferredRole === 'Players' && !form.gameId.trim()) {
      next.gameId = 'Game ID is required for player applicants.';
    }
    if (!form.socialProfile.trim()) {
      next.socialProfile = 'Provide a social media handle or URL.';
    }
    if (form.gameplayLink.trim() && !isValidUrl(form.gameplayLink.trim())) {
      next.gameplayLink = 'Enter a valid URL starting with https:// or http://';
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError('');
    setSubmittedMessage('');
    setCopied(false);

    try {
      const res = await submitPublicApplication({
        fullName: form.fullName.trim(),
        ign: form.ign.trim(),
        age: Number(form.age),
        gameId: form.gameId.trim(),
        preferredRole: form.preferredRole,
        experience: form.experience.trim(),
        socialMedia: form.socialProfile.trim(),
        gameplayLink: form.gameplayLink.trim(),
        website: honeypot,
      });
      setSubmittedMessage(res.message);
      setValidatedDraft(null);
      setForm(initialForm);
    } catch (err) {
      // If backend server isn't reachable yet, keep honest validated draft fallback
      setSubmitError((err as Error).message || 'Could not reach recruitment server.');
      setValidatedDraft(form);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyDraft = async () => {
    if (!validatedDraft) return;
    const summary = [
      'PIRATES ESPORTS — APPLICATION DRAFT',
      `Full Name: ${validatedDraft.fullName}`,
      `IGN / Handle: ${validatedDraft.ign}`,
      `Age: ${validatedDraft.age}`,
      `Preferred Role: ${validatedDraft.preferredRole}`,
      `Game ID: ${validatedDraft.gameId || 'N/A'}`,
      `Social Profile: ${validatedDraft.socialProfile}`,
      `Gameplay / Portfolio Link: ${validatedDraft.gameplayLink || 'N/A'}`,
      `Experience: ${validatedDraft.experience}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const inputClass = (hasError?: boolean) =>
    `w-full border bg-obsidian/70 px-3.5 py-2.5 text-base text-mist placeholder:text-pewter/50 transition-colors focus:border-tidal focus:outline-none sm:px-4 sm:py-3 sm:text-sm ${
      hasError ? 'border-red-400/60' : 'border-hairline hover:border-white/20'
    }`;

  return (
    <section
      id="join"
      className="section-padding relative border-t border-hairline bg-slatebase"
    >
      <div className="editorial-container">
        <SectionHeading
          eyebrow="09 / JOIN THE CREW"
          title={['EVERY LEGACY', 'STARTS SOMEWHERE.']}
          description={
            isLiveApi
              ? 'Select a category and submit your application directly to the Pirates Esports recruitment team.'
              : 'Select a category and prepare your application. If the recruitment server is temporarily offline, you can copy a validated summary.'
          }
        />

        <div className="grid grid-cols-1 gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Recruitment Categories */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
            className="lg:col-span-5"
          >
            <span className="meta-label mb-3.5 block text-mist sm:mb-5">Open Categories</span>
            <div className="divide-y divide-hairline border-y border-hairline">
              {categories.map((cat, idx) => {
                const active = form.preferredRole === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => updateField('preferredRole', cat.id)}
                    className={`flex w-full items-start justify-between gap-3 py-3.5 text-left transition-colors sm:gap-4 sm:py-5 ${
                      active ? 'text-mist' : 'text-pewter hover:text-mist'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2.5 sm:gap-3">
                        <span className="font-mono text-[10px] text-tidal sm:text-[10.5px]">
                          0{idx + 1}
                        </span>
                        <span className="font-display text-base font-medium sm:text-xl">
                          {cat.id}
                        </span>
                      </div>
                      <p className="mt-1 pl-6 text-xs leading-relaxed text-pewter sm:mt-1.5 sm:pl-7">
                        {cat.desc}
                      </p>
                    </div>
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full transition-colors sm:mt-2 ${
                        active ? 'bg-tidal' : 'bg-white/15'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="mt-5 border border-hairline bg-obsidian/45 p-4 sm:mt-8 sm:p-5">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-tidal" />
                <p className="text-xs leading-relaxed text-pewter">
                  <strong className="font-medium text-mist">Submission Status:</strong>{' '}
                  {isLiveApi
                    ? 'Connected to the Pirates Esports recruitment database. Applications are securely stored for review.'
                    : 'Waiting for backend API connection. When offline, submitting validates locally and prepares a copyable summary.'}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Application Form */}
          <motion.div
            variants={fadeUp}
            custom={0.08}
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              noValidate
              className="border border-hairline bg-surface/45 p-4 sm:p-8 lg:p-10"
            >
              {/* Hidden honeypot field against automated spam */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                aria-hidden="true"
                className="hidden"
              />
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="fullName" className="meta-label mb-2 block">
                    Full Name *
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="Your full name"
                    className={inputClass(Boolean(errors.fullName))}
                  />
                  {errors.fullName && (
                    <p className="mt-1.5 text-xs text-red-300">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="ign" className="meta-label mb-2 block">
                    IGN / Handle *
                  </label>
                  <input
                    id="ign"
                    type="text"
                    value={form.ign}
                    onChange={(e) => updateField('ign', e.target.value)}
                    placeholder="In-game name or alias"
                    className={inputClass(Boolean(errors.ign))}
                  />
                  {errors.ign && (
                    <p className="mt-1.5 text-xs text-red-300">{errors.ign}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="age" className="meta-label mb-2 block">
                    Age *
                  </label>
                  <input
                    id="age"
                    type="number"
                    min={13}
                    max={65}
                    value={form.age}
                    onChange={(e) => updateField('age', e.target.value)}
                    placeholder="e.g. 19"
                    className={inputClass(Boolean(errors.age))}
                  />
                  {errors.age && (
                    <p className="mt-1.5 text-xs text-red-300">{errors.age}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="preferredRole" className="meta-label mb-2 block">
                    Preferred Role *
                  </label>
                  <select
                    id="preferredRole"
                    value={form.preferredRole}
                    onChange={(e) => updateField('preferredRole', e.target.value)}
                    className={inputClass(Boolean(errors.preferredRole))}
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id} className="bg-obsidian">
                        {cat.id}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="gameId" className="meta-label mb-2 block">
                    Game ID {form.preferredRole === 'Players' ? '*' : '(Optional)'}
                  </label>
                  <input
                    id="gameId"
                    type="text"
                    value={form.gameId}
                    onChange={(e) => updateField('gameId', e.target.value)}
                    placeholder="Free Fire UID"
                    className={inputClass(Boolean(errors.gameId))}
                  />
                  {errors.gameId && (
                    <p className="mt-1.5 text-xs text-red-300">{errors.gameId}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="socialProfile" className="meta-label mb-2 block">
                    Social Media Profile *
                  </label>
                  <input
                    id="socialProfile"
                    type="text"
                    value={form.socialProfile}
                    onChange={(e) => updateField('socialProfile', e.target.value)}
                    placeholder="@handle or profile URL"
                    className={inputClass(Boolean(errors.socialProfile))}
                  />
                  {errors.socialProfile && (
                    <p className="mt-1.5 text-xs text-red-300">{errors.socialProfile}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="gameplayLink" className="meta-label mb-2 block">
                    Gameplay / Portfolio Link (Optional)
                  </label>
                  <input
                    id="gameplayLink"
                    type="url"
                    value={form.gameplayLink}
                    onChange={(e) => updateField('gameplayLink', e.target.value)}
                    placeholder="https://youtube.com/..."
                    className={inputClass(Boolean(errors.gameplayLink))}
                  />
                  {errors.gameplayLink && (
                    <p className="mt-1.5 text-xs text-red-300">{errors.gameplayLink}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="experience" className="meta-label mb-2 block">
                    Experience &amp; Background *
                  </label>
                  <textarea
                    id="experience"
                    rows={4}
                    value={form.experience}
                    onChange={(e) => updateField('experience', e.target.value)}
                    placeholder="Share previous teams, tournament experience, creative work, or why you want to join Pirates Esports."
                    className={inputClass(Boolean(errors.experience))}
                  />
                  {errors.experience && (
                    <p className="mt-1.5 text-xs text-red-300">{errors.experience}</p>
                  )}
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-mist px-5 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-obsidian transition-colors hover:bg-tidal disabled:opacity-60 sm:w-auto sm:gap-2.5 sm:px-7 sm:py-3.5 sm:text-[11px] sm:tracking-[0.2em]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{submitting ? 'Submitting…' : 'Submit Application'}</span>
                </button>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-pewter">
                  {isLiveApi ? 'Secured via API' : 'Offline validation fallback'}
                </span>
              </div>

              {submittedMessage && (
                <div className="mt-8 border border-emerald-400/35 bg-emerald-500/10 p-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                    <div>
                      <p className="text-sm font-medium text-mist">Application Received</p>
                      <p className="mt-1 text-xs leading-relaxed text-mist/80">
                        {submittedMessage}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {submitError && (
                <div className="mt-6 border border-red-400/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">
                  {submitError}
                </div>
              )}

              {validatedDraft && (
                <div className="mt-8 border border-tidal/35 bg-obsidian/80 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-tidal" />
                      <div>
                        <p className="text-sm font-medium text-mist">
                          Application Validated — Not Yet Submitted
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-pewter">
                          The recruitment API could not be reached right now. Copy this summary
                          and send it to{' '}
                          <span className="text-mist">{siteConfig.contactEmail}</span>, or try
                          submitting again once the server is back online.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleCopyDraft}
                      className="inline-flex items-center gap-2 rounded-full border border-hairline bg-white/[0.03] px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-mist transition-colors hover:border-tidal/60"
                    >
                      <Copy className="h-3.5 w-3.5 text-tidal" />
                      <span>{copied ? 'Copied to Clipboard' : 'Copy Summary'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setValidatedDraft(null);
                        setForm(initialForm);
                      }}
                      className="rounded-full px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-pewter transition-colors hover:text-mist"
                    >
                      Reset Form
                    </button>
                  </div>
                </div>
              )}
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
