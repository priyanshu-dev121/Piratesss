import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Send } from 'lucide-react';
import { SectionHeading } from '../Brand/SectionHeading';
import { defaultViewport, fadeUp } from '../../animations/motion';

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ||
  'http://localhost:5000/api';

const CATEGORIES = [
  'General Enquiry',
  'Partnership',
  'Recruitment',
  'Merchandise',
  'Media',
  'Other',
];

export const Contact: React.FC = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    type: 'General Enquiry',
    message: '',
  });
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch(`${API_BASE}/public/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, website: honeypot }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Unable to send enquiry.');
      setFeedback({
        kind: 'ok',
        text: data?.message || 'Enquiry received. Our team will respond shortly.',
      });
      setForm({ name: '', email: '', subject: '', type: 'General Enquiry', message: '' });
    } catch (err) {
      setFeedback({
        kind: 'err',
        text: (err as Error).message || 'Could not reach server. Please email us directly.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="section-padding relative border-t border-hairline bg-slatebase"
    >
      <div className="editorial-container">
        <SectionHeading
          eyebrow="CONTACT ENQUIRIES"
          title="GET IN TOUCH."
          description="Reach out for partnerships, media requests, merchandise enquiries, or general organisation communication."
        />

        <motion.form
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          onSubmit={handleSubmit}
          className="mx-auto max-w-3xl border border-hairline bg-obsidian/55 p-4 sm:p-10"
        >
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
            <div>
              <label htmlFor="c-name" className="meta-label mb-1.5 block sm:mb-2">Name *</label>
              <input
                id="c-name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your name"
                className="w-full border border-hairline bg-slatebase px-3.5 py-2.5 text-base text-mist placeholder:text-pewter/50 focus:border-tidal focus:outline-none sm:px-4 sm:py-3 sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="c-email" className="meta-label mb-1.5 block sm:mb-2">Email *</label>
              <input
                id="c-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full border border-hairline bg-slatebase px-3.5 py-2.5 text-base text-mist placeholder:text-pewter/50 focus:border-tidal focus:outline-none sm:px-4 sm:py-3 sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="c-subject" className="meta-label mb-1.5 block sm:mb-2">Subject *</label>
              <input
                id="c-subject"
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Enquiry subject"
                className="w-full border border-hairline bg-slatebase px-3.5 py-2.5 text-base text-mist placeholder:text-pewter/50 focus:border-tidal focus:outline-none sm:px-4 sm:py-3 sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="c-type" className="meta-label mb-1.5 block sm:mb-2">Category *</label>
              <select
                id="c-type"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full border border-hairline bg-slatebase px-3.5 py-2.5 text-base text-mist focus:border-tidal focus:outline-none sm:px-4 sm:py-3 sm:text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-obsidian">{c}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="c-message" className="meta-label mb-1.5 block sm:mb-2">Message *</label>
              <textarea
                id="c-message"
                required
                minLength={10}
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Share details of your enquiry."
                className="w-full border border-hairline bg-slatebase px-3.5 py-2.5 text-base text-mist placeholder:text-pewter/50 focus:border-tidal focus:outline-none sm:px-4 sm:py-3 sm:text-sm"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 sm:mt-7">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-mist px-5 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-obsidian transition-colors hover:bg-tidal disabled:opacity-60 sm:w-auto sm:gap-2.5 sm:px-7 sm:py-3.5 sm:text-[11px] sm:tracking-[0.2em]"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{submitting ? 'Sending…' : 'Send Enquiry'}</span>
            </button>
          </div>

          {feedback && (
            <div
              className={`mt-6 flex items-center gap-2.5 border px-4 py-3 text-xs ${
                feedback.kind === 'ok'
                  ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
                  : 'border-red-400/30 bg-red-500/10 text-red-200'
              }`}
            >
              {feedback.kind === 'ok' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
              <span>{feedback.text}</span>
            </div>
          )}
        </motion.form>
      </div>
    </section>
  );
};
