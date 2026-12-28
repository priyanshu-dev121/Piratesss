import React, { useEffect, useState } from 'react';
import { Check, Loader2, Save, X } from 'lucide-react';
import { apiRequest, type ImageAsset } from '../lib/api';
import { ImageUploader } from '../components/ImageUploader';
import { MultiImageUploader } from '../components/MultiImageUploader';
import { VideoClipsField } from '../components/VideoClipsField';

interface SocialRow {
  label: string;
  platform: string;
  url: string;
}

interface PlayerProfileData {
  _id: string;
  ign: string;
  realName: string;
  division?: 'boys' | 'girls';
  role: 'IGL' | 'Rusher' | 'Support' | 'Sniper' | 'Substitute';
  jerseyNumber: string;
  tenure: string;
  biography: string;
  profileImage: ImageAsset;
  galleryImages: ImageAsset[];
  gameplayVideos: string[];
  profileNotes: string[];
  socialLinks: SocialRow[];
}

export const MyProfilePage: React.FC = () => {
  const [profile, setProfile] = useState<PlayerProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<{ item: PlayerProfileData }>('/admin/my-profile')
      .then((res) => {
        const it = res.item;
        setProfile({
          ...it,
          tenure: it.tenure || '',
          biography: it.biography || '',
          profileImage: it.profileImage?.secure_url
            ? it.profileImage
            : { secure_url: '', public_id: '' },
          galleryImages: Array.isArray(it.galleryImages) ? it.galleryImages : [],
          gameplayVideos: Array.isArray(it.gameplayVideos) ? it.gameplayVideos : [],
          profileNotes: Array.isArray(it.profileNotes) ? it.profileNotes : [],
          socialLinks: Array.isArray(it.socialLinks) ? it.socialLinks : [],
        });
      })
      .catch((err) => setError((err as Error).message || 'Failed to load your profile.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setSaved(false);
    setError('');
    try {
      const res = await apiRequest<{ item: PlayerProfileData }>('/admin/my-profile', {
        method: 'PUT',
        body: JSON.stringify({
          ign: profile.ign,
          realName: profile.realName,
          role: profile.role,
          jerseyNumber: profile.jerseyNumber,
          tenure: profile.tenure,
          biography: profile.biography,
          profileImage: profile.profileImage,
          galleryImages: profile.galleryImages,
          gameplayVideos: profile.gameplayVideos,
          profileNotes: profile.profileNotes,
          socialLinks: profile.socialLinks,
        }),
      });
      setProfile({
        ...res.item,
        tenure: res.item.tenure || '',
        biography: res.item.biography || '',
        profileImage: res.item.profileImage?.secure_url
          ? res.item.profileImage
          : { secure_url: '', public_id: '' },
        galleryImages: Array.isArray(res.item.galleryImages) ? res.item.galleryImages : [],
        gameplayVideos: Array.isArray(res.item.gameplayVideos) ? res.item.gameplayVideos : [],
        profileNotes: Array.isArray(res.item.profileNotes) ? res.item.profileNotes : [],
        socialLinks: Array.isArray(res.item.socialLinks) ? res.item.socialLinks : [],
      });
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2600);
    } catch (err) {
      setError((err as Error).message || 'Could not save profile changes.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-tidal" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="border border-red-400/30 bg-red-500/10 p-6 text-sm text-red-200">
        {error || 'No player profile is linked to your account.'}
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-brass">
            Player Self-Service · {profile.division === 'girls' ? 'Girls Lineup' : 'Boys Lineup'}
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-medium text-mist">
            {profile.ign} Profile
          </h1>
          <p className="mt-1 text-sm text-pewter">
            Update your portrait, gallery pics (max 2.5 MB each), gameplay videos (max 3 clips, ≤40 MB), bio, and social links.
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
              <span>{saving ? 'Saving…' : 'Save My Profile'}</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      {/* Identity */}
      <div className="admin-card grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
        <div>
          <label className="admin-label">In-Game Name (IGN) *</label>
          <input
            required
            value={profile.ign}
            onChange={(e) => setProfile({ ...profile, ign: e.target.value })}
            className="admin-input"
          />
        </div>
        <div>
          <label className="admin-label">Real Name *</label>
          <input
            required
            value={profile.realName}
            onChange={(e) => setProfile({ ...profile, realName: e.target.value })}
            className="admin-input"
          />
        </div>
        <div>
          <label className="admin-label">Role</label>
          <select
            value={profile.role}
            onChange={(e) =>
              setProfile({
                ...profile,
                role: e.target.value as PlayerProfileData['role'],
              })
            }
            className="admin-input"
          >
            {(['IGL', 'Rusher', 'Support', 'Sniper', 'Substitute'] as const).map((r) => (
              <option key={r} value={r} className="bg-obsidian">
                {r}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="admin-label">Jersey #</label>
          <input
            value={profile.jerseyNumber}
            onChange={(e) => setProfile({ ...profile, jerseyNumber: e.target.value })}
            className="admin-input"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="admin-label">Roster Tenure / Tag</label>
          <input
            value={profile.tenure}
            placeholder="e.g. Active Roster · Since 2025"
            onChange={(e) => setProfile({ ...profile, tenure: e.target.value })}
            className="admin-input"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="admin-label">Biography</label>
          <textarea
            rows={3}
            value={profile.biography}
            onChange={(e) => setProfile({ ...profile, biography: e.target.value })}
            className="admin-input"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="admin-label">Profile Notes / Specs (one per line)</label>
          <textarea
            rows={3}
            value={profile.profileNotes.join('\n')}
            placeholder={'Signature Weapon: MP40\nHUD: 4-Finger Claw'}
            onChange={(e) =>
              setProfile({
                ...profile,
                profileNotes: e.target.value
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            className="admin-input"
          />
        </div>
      </div>

      {/* Media: Portrait, Gallery Pics, Gameplay Videos */}
      <div className="admin-card space-y-6 p-5 sm:p-6">
        <ImageUploader
          label="Main Portrait Photograph"
          category="players"
          labelHint={profile.ign}
          value={profile.profileImage}
          onChange={(asset) => setProfile({ ...profile, profileImage: asset })}
        />

        <MultiImageUploader
          label="Player Gallery Pics (shown first on your profile)"
          category="players"
          labelHint={profile.ign}
          value={profile.galleryImages}
          onChange={(assets) => setProfile({ ...profile, galleryImages: assets })}
        />

        <VideoClipsField
          label="Gameplay Highlights / Videos"
          category="players"
          labelHint={profile.ign}
          maxClips={3}
          value={profile.gameplayVideos}
          onChange={(next) => setProfile({ ...profile, gameplayVideos: next })}
        />
      </div>

      {/* Social Links */}
      <div className="admin-card space-y-3 p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <label className="admin-label mb-0">Social Links (Instagram, YouTube, etc.)</label>
          <button
            type="button"
            onClick={() =>
              setProfile({
                ...profile,
                socialLinks: [
                  ...profile.socialLinks,
                  { label: 'Instagram', platform: 'instagram', url: 'https://' },
                ],
              })
            }
            className="font-mono text-[10px] uppercase tracking-[0.16em] text-tidal hover:text-mist"
          >
            + Add Link
          </button>
        </div>

        {profile.socialLinks.map((row, idx) => (
          <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
            <input
              type="text"
              value={row.label}
              placeholder="Label"
              onChange={(e) => {
                const next = [...profile.socialLinks];
                next[idx] = { ...row, label: e.target.value };
                setProfile({ ...profile, socialLinks: next });
              }}
              className="admin-input py-1.5 text-xs sm:col-span-3"
            />
            <select
              value={row.platform}
              onChange={(e) => {
                const next = [...profile.socialLinks];
                next[idx] = { ...row, platform: e.target.value };
                setProfile({ ...profile, socialLinks: next });
              }}
              className="admin-input py-1.5 text-xs sm:col-span-3"
            >
              {['instagram', 'youtube', 'x', 'discord', 'linkedin', 'mail', 'website'].map((p) => (
                <option key={p} value={p} className="bg-obsidian">
                  {p}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={row.url}
              placeholder="https://..."
              onChange={(e) => {
                const next = [...profile.socialLinks];
                next[idx] = { ...row, url: e.target.value };
                setProfile({ ...profile, socialLinks: next });
              }}
              className="admin-input py-1.5 text-xs sm:col-span-5"
            />
            <button
              type="button"
              onClick={() =>
                setProfile({
                  ...profile,
                  socialLinks: profile.socialLinks.filter((_, i) => i !== idx),
                })
              }
              aria-label="Remove social link"
              className="inline-flex items-center justify-center rounded-lg border border-hairline py-2 text-pewter hover:text-red-300 sm:col-span-1"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </form>
  );
};
