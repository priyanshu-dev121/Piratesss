import React, { useEffect, useState } from 'react';
import { Check, Loader2, Save } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { ImageUploader } from '../components/ImageUploader';

interface SectionVisibility {
  about: boolean;
  management: boolean;
  players: boolean;
  girlsRoster?: boolean;
  achievements: boolean;
  hallOfFame: boolean;
  playerOfTheMonth: boolean;
  jerseys: boolean;
  roadmap: boolean;
  news: boolean;
  media: boolean;
  sponsors: boolean;
  recruitment: boolean;
  contact: boolean;
}

interface SettingsState {
  organisationName: string;
  logoUrl: string;
  tagline: string;
  heroHeading: string[];
  heroDescription: string;
  aboutDescription: string;
  vision?: string;
  mission?: string;
  philosophyStatement?: string;
  contactEmail: string;
  whatsappNumber?: string;
  footerDescription: string;
  homepageStatistics: { id: string; label: string; value: string; note: string }[];
  socialLinks: { label: string; platform: string; url: string }[];
  sectionVisibility: SectionVisibility;
}

const VISIBILITY_ITEMS: { key: keyof SectionVisibility; label: string }[] = [
  { key: 'about', label: 'About' },
  { key: 'management', label: 'Management' },
  { key: 'players', label: 'Players (Boys)' },
  { key: 'girlsRoster', label: 'Girls Lineup' },
  { key: 'achievements', label: 'Achievements' },
  { key: 'hallOfFame', label: 'Hall of Fame' },
  { key: 'playerOfTheMonth', label: 'Player of the Month' },
  { key: 'jerseys', label: 'Jerseys & Merch' },
  { key: 'roadmap', label: 'Roadmap' },
  { key: 'news', label: 'News' },
  { key: 'media', label: 'Media' },
  { key: 'sponsors', label: 'Sponsors' },
  { key: 'recruitment', label: 'Recruitment' },
  { key: 'contact', label: 'Contact Enquiries' },
];

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<SettingsState | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<{ settings: SettingsState }>('/admin/settings')
      .then((res) => setSettings(res.settings))
      .catch((err) => setError((err as Error).message));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setSaved(false);
    setError('');
    try {
      const res = await apiRequest<{ settings: SettingsState }>('/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      setSettings(res.settings);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2600);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return (
      <div className="flex h-64 items-center justify-center">
        {error ? <p className="text-sm text-red-200">{error}</p> : <Loader2 className="h-6 w-6 animate-spin text-tidal" />}
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-tidal">
            Global Configuration
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-medium text-mist">Website Settings</h1>
          <p className="mt-1 text-sm text-pewter">
            Control section visibility, brand copy, hero headings, stats, and contact email.
          </p>
        </div>

        <button type="submit" disabled={saving} className="admin-btn-primary">
          {saved ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Saved</span>
            </>
          ) : (
            <>
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Saving…' : 'Save Settings'}</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      {/* Website Section Visibility */}
      <div className="admin-card space-y-4 p-6">
        <div>
          <h2 className="font-display text-xl text-mist">Section Visibility</h2>
          <p className="mt-1 text-xs text-pewter">
            Hiding a section removes it from the public website and navigation without deleting its data.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {VISIBILITY_ITEMS.map(({ key, label }) => {
            const checked =
              settings.sectionVisibility?.[key] ?? (key === 'girlsRoster' ? false : true);
            return (
              <label
                key={key}
                className="flex cursor-pointer items-center justify-between border border-hairline bg-obsidian/50 px-4 py-3"
              >
                <span className="text-sm text-mist/90">{label}</span>
                <span className="flex items-center gap-2">
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-pewter">
                    {checked ? 'Visible' : 'Hidden'}
                  </span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        sectionVisibility: {
                          ...settings.sectionVisibility,
                          [key]: e.target.checked,
                        },
                      })
                    }
                    className="h-4 w-4 accent-[#C8A978]"
                  />
                </span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="admin-card space-y-5 p-6">
        <h2 className="font-display text-xl text-mist">Organisation &amp; Hero</h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="admin-label">Organisation Name</label>
            <input
              className="admin-input"
              value={settings.organisationName}
              onChange={(e) => setSettings({ ...settings, organisationName: e.target.value })}
            />
          </div>
          <div>
            <label className="admin-label">Contact Email</label>
            <input
              className="admin-input"
              value={settings.contactEmail}
              onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
            />
          </div>
          <div>
            <label className="admin-label">WhatsApp Enquiry Number (digits with country code)</label>
            <input
              className="admin-input"
              placeholder="e.g. 919876543210"
              value={settings.whatsappNumber ?? ''}
              onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label className="admin-label">Tagline</label>
          <input
            className="admin-input"
            value={settings.tagline}
            onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
          />
        </div>
        <div>
          <label className="admin-label">Hero Heading Lines (one per line)</label>
          <textarea
            rows={3}
            className="admin-input"
            value={settings.heroHeading.join('\n')}
            onChange={(e) =>
              setSettings({
                ...settings,
                heroHeading: e.target.value.split('\n').filter(Boolean),
              })
            }
          />
        </div>
        <div>
          <label className="admin-label">Hero Description</label>
          <textarea
            rows={2}
            className="admin-input"
            value={settings.heroDescription}
            onChange={(e) => setSettings({ ...settings, heroDescription: e.target.value })}
          />
        </div>
        <ImageUploader
          label="Hero Key Art / Team Roster Poster"
          category="branding/banners"
          labelHint="Shown in the website Hero right-side frame (recommended 4:5 or 3:4 portrait)"
          value={{ secure_url: settings.logoUrl || '', public_id: '' }}
          onChange={(asset) => setSettings({ ...settings, logoUrl: asset.secure_url })}
        />
      </div>

      <div className="admin-card space-y-5 p-6">
        <h2 className="font-display text-xl text-mist">About &amp; Footer</h2>
        <div>
          <label className="admin-label">About Description</label>
          <textarea
            rows={3}
            className="admin-input"
            value={settings.aboutDescription}
            onChange={(e) => setSettings({ ...settings, aboutDescription: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="admin-label">Vision</label>
            <textarea
              rows={2}
              className="admin-input"
              value={settings.vision ?? ''}
              onChange={(e) => setSettings({ ...settings, vision: e.target.value })}
            />
          </div>
          <div>
            <label className="admin-label">Mission</label>
            <textarea
              rows={2}
              className="admin-input"
              value={settings.mission ?? ''}
              onChange={(e) => setSettings({ ...settings, mission: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label className="admin-label">Competitive Philosophy</label>
          <textarea
            rows={2}
            className="admin-input"
            value={settings.philosophyStatement ?? ''}
            onChange={(e) => setSettings({ ...settings, philosophyStatement: e.target.value })}
          />
        </div>
        <div>
          <label className="admin-label">Footer Description</label>
          <textarea
            rows={2}
            className="admin-input"
            value={settings.footerDescription}
            onChange={(e) => setSettings({ ...settings, footerDescription: e.target.value })}
          />
        </div>
      </div>

      <div className="admin-card space-y-4 p-6">
        <h2 className="font-display text-xl text-mist">Homepage Statistics</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {settings.homepageStatistics.map((stat, idx) => (
            <div key={stat.id} className="grid grid-cols-2 gap-3 border border-hairline p-4">
              <div>
                <label className="admin-label">Label</label>
                <input
                  className="admin-input py-1.5 text-xs"
                  value={stat.label}
                  onChange={(e) => {
                    const next = [...settings.homepageStatistics];
                    next[idx] = { ...stat, label: e.target.value };
                    setSettings({ ...settings, homepageStatistics: next });
                  }}
                />
              </div>
              <div>
                <label className="admin-label">Value</label>
                <input
                  className="admin-input py-1.5 text-xs"
                  value={stat.value}
                  onChange={(e) => {
                    const next = [...settings.homepageStatistics];
                    next[idx] = { ...stat, value: e.target.value };
                    setSettings({ ...settings, homepageStatistics: next });
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
};
