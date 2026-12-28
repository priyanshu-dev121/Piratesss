import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AdminLayout } from './components/AdminLayout';
import { ResourceCrudPage } from './components/ResourceCrudPage';
import { LoginPage } from './pages/LoginPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { OverviewPage } from './pages/OverviewPage';
import { RecruitmentPage } from './pages/RecruitmentPage';
import { MessagesPage } from './pages/MessagesPage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { ActivityLogsPage } from './pages/ActivityLogsPage';
import { SecurityPage } from './pages/SecurityPage';
import { MyProfilePage } from './pages/MyProfilePage';
import type { FieldConfig } from './components/ResourceCrudPage';

const PUBLISH_FIELDS: FieldConfig[] = [
  {
    key: 'publishStatus',
    label: 'Publish State',
    type: 'select',
    defaultValue: 'published',
    options: [
      { value: 'draft', label: 'Draft (Hidden)' },
      { value: 'published', label: 'Published (Live)' },
      { value: 'archived', label: 'Archived' },
    ],
  },
  {
    key: 'scheduledPublishAt',
    label: 'Schedule ISO Date (optional)',
    type: 'text',
    placeholder: 'e.g. 2027-01-15T12:00:00Z',
  },
];

function thumbUrl(raw: unknown): string {
  if (typeof raw === 'string') return raw;
  if (raw && typeof raw === 'object' && 'secure_url' in raw) {
    return String((raw as { secure_url?: string }).secure_url || '');
  }
  return '';
}

function renderThumb(raw: unknown, label: string) {
  const url = thumbUrl(raw);
  if (!url) {
    return <div className="h-9 w-9 border border-hairline bg-obsidian/60" />;
  }
  return (
    <img
      src={url}
      alt={label}
      loading="lazy"
      className="h-9 w-9 border border-hairline object-cover"
    />
  );
}

function resolveJerseyFolder(form: Record<string, unknown>): string {
  const cat = String(form.category || '').toLowerCase();
  const name = String(form.productName || '').toLowerCase();
  if (cat.includes('away') || name.includes('away')) return 'jerseys/away';
  if (cat.includes('special') || name.includes('special')) return 'jerseys/special-edition';
  return 'jerseys/home';
}

const ProtectedRoutes: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian">
        <Loader2 className="h-6 w-6 animate-spin text-tidal" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === 'PLAYER') {
    return (
      <AdminLayout>
        <Routes>
          <Route path="/" element={<MyProfilePage />} />
          <Route path="/security" element={<SecurityPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AdminLayout>
    );
  }

  const canDelete = user.role === 'SUPER_ADMIN' || user.role === 'ADMIN';

  return (
    <AdminLayout>
      <Routes>
        <Route path="/" element={<OverviewPage />} />
        <Route
          path="/players"
          element={
            <ResourceCrudPage
              title="Players"
              subtitle="Manage active, substitute, and former Free Fire roster profiles."
              endpoint="players"
              canDelete={canDelete}
              columns={[
                { key: 'profileImage', label: 'Photo', render: (it) => renderThumb(it.profileImage, String(it.ign || '')) },
                { key: 'ign', label: 'IGN' },
                { key: 'realName', label: 'Name' },
                {
                  key: 'division',
                  label: 'Lineup',
                  render: (it) => (
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] ${
                        it.division === 'girls'
                          ? 'border-brass/45 bg-brass/10 text-brass'
                          : 'border-sea/40 bg-sea/10 text-sea'
                      }`}
                    >
                      {it.division === 'girls' ? 'Girls' : 'Boys'}
                    </span>
                  ),
                },
                { key: 'role', label: 'Role' },
                { key: 'jerseyNumber', label: 'Jersey' },
                { key: 'rosterType', label: 'Roster' },
                { key: 'status', label: 'Status' },
              ]}
              fields={[
                { key: 'ign', label: 'IGN', type: 'text', required: true },
                { key: 'realName', label: 'Real Name', type: 'text', required: true },
                {
                  key: 'division',
                  label: 'Lineup / Division',
                  type: 'select',
                  defaultValue: 'boys',
                  options: [
                    { value: 'boys', label: 'Boys Lineup' },
                    { value: 'girls', label: 'Girls Lineup' },
                  ],
                },
                {
                  key: 'role',
                  label: 'Role',
                  type: 'select',
                  defaultValue: 'Rusher',
                  options: ['IGL', 'Rusher', 'Support', 'Sniper', 'Substitute'].map((v) => ({ value: v, label: v })),
                },
                {
                  key: 'rosterType',
                  label: 'Roster Type',
                  type: 'select',
                  defaultValue: 'active',
                  options: [
                    { value: 'active', label: 'Active' },
                    { value: 'substitute', label: 'Substitute' },
                    { value: 'former', label: 'Former' },
                  ],
                },
                { key: 'jerseyNumber', label: 'Jersey #', type: 'text', defaultValue: '01' },
                { key: 'tenure', label: 'Roster Tenure / Tag', type: 'text', placeholder: 'e.g. Active Roster · Since 2025' },
                {
                  key: 'status',
                  label: 'Visibility Status',
                  type: 'select',
                  defaultValue: 'active',
                  options: [
                    { value: 'active', label: 'Active' },
                    { value: 'inactive', label: 'Inactive' },
                  ],
                },
                { key: 'displayOrder', label: 'Display Order', type: 'number', defaultValue: 0 },
                { key: 'profileImage', label: 'Main Portrait Photograph', type: 'image', folder: 'players' },
                { key: 'galleryImages', label: 'Player Gallery Pics (shown first on profile)', type: 'images', folder: 'players', colSpan: 2 },
                {
                  key: 'gameplayVideos',
                  label: 'Gameplay Highlights / Videos (shown after pics)',
                  type: 'videos',
                  folder: 'players',
                  colSpan: 2,
                },
                { key: 'biography', label: 'Biography', type: 'textarea' },
                {
                  key: 'profileNotes',
                  label: 'Profile Notes / Specs (optional)',
                  type: 'lines',
                  placeholder: 'Signature Weapon: MP40\nHUD: 4-Finger Claw',
                },
                { key: 'socialLinks', label: 'Social Links (Instagram, YouTube, etc.)', type: 'socials' },
                ...PUBLISH_FIELDS,
              ]}
            />
          }
        />
        <Route
          path="/hall-of-fame"
          element={
            <ResourceCrudPage
              title="Hall of Fame"
              subtitle="Manually curated legends, former players, and key contributors."
              endpoint="hall-of-fame"
              canDelete={canDelete}
              columns={[
                { key: 'profileImage', label: 'Photo', render: (it) => renderThumb(it.profileImage, String(it.ign || '')) },
                { key: 'ign', label: 'IGN' },
                { key: 'role', label: 'Role' },
                { key: 'activeYears', label: 'Years' },
                { key: 'publishStatus', label: 'State' },
              ]}
              fields={[
                { key: 'ign', label: 'IGN / Name', type: 'text', required: true },
                { key: 'realName', label: 'Real Name', type: 'text' },
                { key: 'role', label: 'Role / Contribution', type: 'text', required: true },
                { key: 'activeYears', label: 'Active Years', type: 'text', placeholder: 'e.g. 2024 – 2026' },
                { key: 'displayOrder', label: 'Display Order', type: 'number', defaultValue: 0 },
                { key: 'profileImage', label: 'Portrait Photograph', type: 'image', folder: 'players' },
                { key: 'biography', label: 'Biography', type: 'textarea' },
                { key: 'notableAchievements', label: 'Notable Achievements', type: 'lines' },
                ...PUBLISH_FIELDS,
              ]}
            />
          }
        />
        <Route
          path="/player-of-the-month"
          element={
            <ResourceCrudPage
              title="Player of the Month"
              subtitle="Monthly recognition winners and archive (unique month/year enforced)."
              endpoint="player-of-the-month"
              canDelete={canDelete}
              columns={[
                { key: 'recognitionImage', label: 'Photo', render: (it) => renderThumb(it.recognitionImage, String(it.ign || '')) },
                { key: 'ign', label: 'Player' },
                { key: 'role', label: 'Role' },
                { key: 'month', label: 'Month' },
                { key: 'year', label: 'Year' },
                { key: 'publishStatus', label: 'State' },
              ]}
              fields={[
                { key: 'ign', label: 'Player IGN', type: 'text', required: true },
                { key: 'role', label: 'In-Game Role', type: 'text', required: true },
                { key: 'month', label: 'Month (1–12)', type: 'number', defaultValue: new Date().getMonth() + 1 },
                { key: 'year', label: 'Year', type: 'number', defaultValue: new Date().getFullYear() },
                { key: 'recognitionImage', label: 'Recognition Photograph', type: 'image', folder: 'players' },
                { key: 'achievementDescription', label: 'Achievement Description', type: 'textarea' },
                { key: 'recognitionReason', label: 'Recognition Reason', type: 'textarea' },
                ...PUBLISH_FIELDS,
              ]}
            />
          }
        />
        <Route
          path="/management"
          element={
            <ResourceCrudPage
              title="Management"
              subtitle="Leadership, coaching, and creative team profiles."
              endpoint="management"
              canDelete={canDelete}
              columns={[
                { key: 'profileImage', label: 'Photo', render: (it) => renderThumb(it.profileImage, String(it.name || '')) },
                { key: 'name', label: 'Name' },
                { key: 'designation', label: 'Designation' },
                { key: 'status', label: 'Status' },
                { key: 'displayOrder', label: 'Order' },
              ]}
              fields={[
                { key: 'name', label: 'Full Name', type: 'text', required: true },
                { key: 'designation', label: 'Designation', type: 'text', required: true },
                {
                  key: 'status',
                  label: 'Status',
                  type: 'select',
                  defaultValue: 'active',
                  options: [
                    { value: 'active', label: 'Active' },
                    { value: 'inactive', label: 'Inactive' },
                  ],
                },
                { key: 'displayOrder', label: 'Display Order', type: 'number', defaultValue: 0 },
                { key: 'profileImage', label: 'Profile Photograph', type: 'image', folder: 'management' },
                { key: 'biography', label: 'Biography', type: 'textarea' },
                { key: 'socialLinks', label: 'Social Links', type: 'socials' },
                ...PUBLISH_FIELDS,
              ]}
            />
          }
        />
        <Route
          path="/achievements"
          element={
            <ResourceCrudPage
              title="Achievements"
              subtitle="Tournament placements, prize money, logos, and event galleries."
              endpoint="achievements"
              canDelete={canDelete}
              columns={[
                { key: 'tournamentLogo', label: 'Logo', render: (it) => renderThumb(it.tournamentLogo, String(it.tournamentName || '')) },
                { key: 'tournamentName', label: 'Tournament' },
                { key: 'tournamentDate', label: 'Date' },
                { key: 'position', label: 'Position' },
                { key: 'prizeMoney', label: 'Prize Money' },
              ]}
              fields={[
                { key: 'tournamentName', label: 'Tournament Name', type: 'text', required: true },
                { key: 'position', label: 'Position', type: 'text', required: true },
                { key: 'prizeMoney', label: 'Prize Money', type: 'text', defaultValue: 'TBD' },
                { key: 'tournamentDate', label: 'Tournament Date', type: 'text', defaultValue: 'YEAR TBD' },
                {
                  key: 'status',
                  label: 'Status',
                  type: 'select',
                  defaultValue: 'published',
                  options: [
                    { value: 'published', label: 'Published' },
                    { value: 'draft', label: 'Draft' },
                  ],
                },
                { key: 'displayOrder', label: 'Display Order', type: 'number', defaultValue: 0 },
                { key: 'featured', label: 'Featured', type: 'boolean', defaultValue: false },
                { key: 'tournamentLogo', label: 'Tournament Logo', type: 'image', folder: 'tournaments' },
                { key: 'eventImages', label: 'Event & Trophy Photographs', type: 'images', folder: 'achievements' },
                { key: 'description', label: 'Description', type: 'textarea' },
                ...PUBLISH_FIELDS,
              ]}
            />
          }
        />
        <Route
          path="/merchandise"
          element={
            <ResourceCrudPage
              title="Merchandise"
              subtitle="Official jerseys organised into home, away, and special-edition folders."
              endpoint="jerseys"
              canDelete={canDelete}
              columns={[
                { key: 'frontImage', label: 'Front', render: (it) => renderThumb(it.frontImage, String(it.productName || '')) },
                { key: 'productName', label: 'Product' },
                { key: 'category', label: 'Edition' },
                { key: 'price', label: 'Price' },
                { key: 'availability', label: 'Availability' },
                { key: 'inventory', label: 'Stock' },
              ]}
              fields={[
                { key: 'productName', label: 'Product Name', type: 'text', required: true },
                { key: 'slug', label: 'Slug (auto if blank)', type: 'text' },
                {
                  key: 'category',
                  label: 'Jersey Folder Category',
                  type: 'select',
                  defaultValue: 'home',
                  options: [
                    { value: 'home', label: 'Home Jersey (jerseys/home)' },
                    { value: 'away', label: 'Away Jersey (jerseys/away)' },
                    { value: 'special-edition', label: 'Special Edition (jerseys/special-edition)' },
                  ],
                },
                { key: 'price', label: 'Price', type: 'text', defaultValue: 'Price TBD' },
                {
                  key: 'availability',
                  label: 'Availability',
                  type: 'select',
                  defaultValue: 'Coming Soon',
                  options: ['Coming Soon', 'In Stock', 'Pre-Order', 'Out of Stock', 'Archive'].map((v) => ({ value: v, label: v })),
                },
                { key: 'inventory', label: 'Inventory Qty', type: 'number', defaultValue: 0 },
                { key: 'displayOrder', label: 'Display Order', type: 'number', defaultValue: 0 },
                { key: 'featured', label: 'Featured', type: 'boolean', defaultValue: false },
                { key: 'availableSizes', label: 'Available Sizes', type: 'tags', defaultValue: ['S', 'M', 'L', 'XL', 'XXL'] },
                { key: 'frontImage', label: 'Front Jersey Image', type: 'image', resolveFolder: resolveJerseyFolder },
                { key: 'backImage', label: 'Back Jersey Image', type: 'image', resolveFolder: resolveJerseyFolder },
                { key: 'additionalImages', label: 'Additional Product Photographs', type: 'images', resolveFolder: resolveJerseyFolder },
                { key: 'description', label: 'Description', type: 'textarea' },
                ...PUBLISH_FIELDS,
              ]}
            />
          }
        />
        <Route
          path="/roadmap"
          element={
            <ResourceCrudPage
              title="Roadmap"
              subtitle="Completed, in-progress, and upcoming milestones."
              endpoint="roadmap"
              canDelete={canDelete}
              columns={[
                { key: 'title', label: 'Milestone' },
                { key: 'date', label: 'Date' },
                { key: 'status', label: 'Status' },
                { key: 'displayOrder', label: 'Order' },
              ]}
              fields={[
                { key: 'title', label: 'Title', type: 'text', required: true },
                { key: 'date', label: 'Date / Timeframe', type: 'text', defaultValue: 'Planned' },
                {
                  key: 'status',
                  label: 'Status',
                  type: 'select',
                  defaultValue: 'upcoming',
                  options: [
                    { value: 'completed', label: 'Completed' },
                    { value: 'in-progress', label: 'In Progress' },
                    { value: 'upcoming', label: 'Upcoming' },
                  ],
                },
                { key: 'displayOrder', label: 'Display Order', type: 'number', defaultValue: 0 },
                { key: 'description', label: 'Description', type: 'textarea' },
                ...PUBLISH_FIELDS,
              ]}
            />
          }
        />
        <Route
          path="/media"
          element={
            <ResourceCrudPage
              title="Media"
              subtitle="Gallery photos via Cloudinary; YouTube/Instagram stored as external URLs."
              endpoint="media"
              canDelete={canDelete}
              columns={[
                { key: 'thumbnail', label: 'Thumb', render: (it) => renderThumb(it.thumbnail, String(it.title || '')) },
                { key: 'title', label: 'Title' },
                { key: 'mediaType', label: 'Type' },
                { key: 'category', label: 'Category' },
                { key: 'published', label: 'Published', render: (it) => (it.published ? 'Yes' : 'No') },
              ]}
              fields={[
                { key: 'title', label: 'Title', type: 'text', required: true },
                {
                  key: 'mediaType',
                  label: 'Media Type',
                  type: 'select',
                  defaultValue: 'image',
                  options: ['image', 'video', 'link'].map((v) => ({ value: v, label: v })),
                },
                {
                  key: 'category',
                  label: 'Category',
                  type: 'select',
                  defaultValue: 'highlights',
                  options: ['highlights', 'youtube', 'instagram', 'team', 'bts', 'announcements', 'promo'].map((v) => ({ value: v, label: v })),
                },
                { key: 'displayOrder', label: 'Display Order', type: 'number', defaultValue: 0 },
                { key: 'mediaUrl', label: 'External URL (YouTube / Instagram)', type: 'text', colSpan: 2, placeholder: 'https://youtube.com/...' },
                { key: 'thumbnail', label: 'Thumbnail / Gallery Image', type: 'image', folder: 'media' },
                { key: 'description', label: 'Description', type: 'textarea' },
                { key: 'published', label: 'Published', type: 'boolean', defaultValue: true },
                ...PUBLISH_FIELDS,
              ]}
            />
          }
        />
        <Route
          path="/news"
          element={
            <ResourceCrudPage
              title="News"
              subtitle="Organisation announcements, roster news, and tournament dispatches."
              endpoint="news"
              canDelete={canDelete}
              columns={[
                { key: 'coverImage', label: 'Cover', render: (it) => renderThumb(it.coverImage, String(it.title || '')) },
                { key: 'title', label: 'Title' },
                { key: 'category', label: 'Category' },
                { key: 'published', label: 'Published', render: (it) => (it.published ? 'Yes' : 'Draft') },
              ]}
              fields={[
                { key: 'title', label: 'Headline', type: 'text', required: true, colSpan: 2 },
                { key: 'slug', label: 'Slug (auto if blank)', type: 'text' },
                {
                  key: 'category',
                  label: 'Category',
                  type: 'select',
                  defaultValue: 'Organisation News',
                  options: [
                    'Organisation News',
                    'Player Announcements',
                    'Tournament Updates',
                    'Results',
                    'Recruitment',
                    'Merchandise',
                    'Partnerships',
                  ].map((v) => ({ value: v, label: v })),
                },
                { key: 'coverImage', label: 'Cover Image', type: 'image', folder: 'news' },
                { key: 'description', label: 'Short Description', type: 'textarea' },
                { key: 'content', label: 'Article Paragraphs', type: 'lines' },
                { key: 'published', label: 'Published', type: 'boolean', defaultValue: true },
                ...PUBLISH_FIELDS,
              ]}
            />
          }
        />
        <Route
          path="/sponsors"
          element={
            <ResourceCrudPage
              title="Sponsors"
              subtitle="Official partnerships and sponsor logos."
              endpoint="sponsors"
              canDelete={canDelete}
              columns={[
                { key: 'logo', label: 'Logo', render: (it) => renderThumb(it.logo, String(it.name || '')) },
                { key: 'name', label: 'Sponsor' },
                { key: 'status', label: 'Status' },
                { key: 'displayOrder', label: 'Order' },
              ]}
              fields={[
                { key: 'name', label: 'Sponsor Name', type: 'text', required: true },
                {
                  key: 'status',
                  label: 'Status',
                  type: 'select',
                  defaultValue: 'active',
                  options: [
                    { value: 'active', label: 'Active' },
                    { value: 'inactive', label: 'Inactive' },
                  ],
                },
                { key: 'website', label: 'Website URL', type: 'text', colSpan: 2 },
                { key: 'logo', label: 'Sponsor Logo', type: 'image', folder: 'sponsors' },
                { key: 'description', label: 'Description', type: 'textarea' },
                { key: 'displayOrder', label: 'Display Order', type: 'number', defaultValue: 0 },
              ]}
            />
          }
        />
        <Route path="/recruitment" element={<RecruitmentPage />} />
        <Route path="/messages" element={<MessagesPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/security" element={<SecurityPage />} />
        {user.role === 'SUPER_ADMIN' && (
          <Route path="/users" element={<AdminUsersPage />} />
        )}
        <Route path="/logs" element={<ActivityLogsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AdminLayout>
  );
};

export const App: React.FC = () => (
  <AuthProvider>
    <HashRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/*" element={<ProtectedRoutes />} />
      </Routes>
    </HashRouter>
  </AuthProvider>
);

export default App;
