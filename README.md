# Pirates Esports — Full-Stack Platform (MongoDB Atlas + Cloudinary)

- **`apps/website/`** — Public Pirates Esports website (`http://localhost:5173`) — minimal dark identity, official crest, interactive footer spotlight, `f_auto,q_auto` responsive images, lazy loading, and graceful fallbacks.
- **`apps/admin/`** — Private Control Centre (`http://localhost:5174`) — isolated dark CMS with drag-and-drop Cloudinary image uploaders, progress bars, replace/delete workflows, `noindex`, and `robots.txt`.
- **`server/`** — Node.js + Express.js + TypeScript + MongoDB Atlas (`pirates_esports`) + official Cloudinary SDK.

---

## 1. Environment Configuration

Copy `.env.example` to `server/.env`:

```powershell
Copy-Item .env.example server\.env
```

Required backend variables (never exposed to any frontend):

```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/pirates_esports?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
ADMIN_URL=http://localhost:5174
JWT_SECRET=<64-char-random-secret>

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

`.env` is gitignored. Never commit credentials or expose `CLOUDINARY_API_SECRET` in browser bundles.

---

## 2. Cloudinary Folder Organisation

Uploads are validated strictly against a server-side allow-list under `pirates-esports/`:

```
pirates-esports/
├── branding/logos/
├── branding/banners/
├── players/
├── management/
├── jerseys/
│   ├── home/
│   ├── away/
│   └── special-edition/
├── achievements/
├── tournaments/
├── sponsors/
├── news/
└── media/
```

Arbitrary client folder strings or traversal attempts (`..`) are rejected with `400 Bad Request`.

---

## 3. Secure Upload API Endpoints

All endpoints require:
1. Valid HTTP-only admin session cookie (`requireAuth`)
2. Double-submit CSRF header (`X-CSRF-Token`)
3. Upload permission (`SUPER_ADMIN`, `ADMIN`, or `EDITOR`)
4. Upload rate limiter (`uploadLimiter`: 40 requests / 15 min)
5. Server-side MIME **and** magic-byte validation (**JPG/JPEG, PNG, WEBP only**, max **5 MB** per image)

| Method & Route | Description |
| --- | --- |
| `POST /api/admin/uploads/image` | Single upload (`image`, `category`, optional `label`). Returns `{ image: { secure_url, public_id, width, height, format, bytes } }`. |
| `POST /api/admin/uploads/multiple` | Multiple upload (up to 10 files under `images`, `category`, optional `label`). Rolls back uploaded batch if any file fails. |
| `POST /api/admin/uploads/replace` | Safe replace: uploads the **new** asset first; only removes `oldPublicId` if upload succeeds **and** no other DB record references it. |
| `DELETE /api/admin/uploads/:publicId` (or `/*`) | Validates `public_id` starts with `pirates-esports/`, checks MongoDB for references (returns `409 Conflict` if still used), then deletes from Cloudinary with CDN invalidation. |

---

## 4. MongoDB Image Schema

MongoDB stores **metadata references only** (never binary image data):

```json
{
  "secure_url": "https://res.cloudinary.com/.../image/upload/.../asset.webp",
  "public_id": "pirates-esports/players/player-01-abc123"
}
```

Legacy string URLs are accepted by Zod validators and normalized automatically for backward compatibility.

---

## 5. Image Optimisation (`f_auto,q_auto`)

The public website automatically injects Cloudinary transforms inside [PlaceholderFrame.tsx](apps/website/src/components/Brand/PlaceholderFrame.tsx) and [cloudinary.ts](apps/website/src/utils/cloudinary.ts):

- **Players / Management:** `f_auto,q_auto,c_fill,g_face,w_640,h_800`
- **Jerseys:** `f_auto,q_auto,c_limit,w_800,h_1000`
- **News thumbnails:** `f_auto,q_auto,c_fill,w_800,h_500`
- **Logos:** `f_auto,q_auto,c_fit,w_400,h_240`
- **Gallery:** `f_auto,q_auto,c_limit,w_1600`

All images use `loading="lazy"`, `decoding="async"`, and graceful `onError` fallback to the branded placeholder frame (never showing broken image icons).

For YouTube and Instagram items in the Media module, store the external URL in `mediaUrl` rather than uploading videos to Cloudinary.

---

## 6. Verification & Local Commands

```powershell
# Compile backend, public website, and admin portal
npm run build

# Verify 12 Mongoose schemas (+ live Atlas CRUD when MONGODB_URI is set)
npm --prefix server run test:db

# Verify magic-byte filter, folder allow-list, public_id guard, and f_auto/q_auto transforms
npm --prefix server run test:uploads

# Seed initial SUPER_ADMIN & optional placeholder data
npm run seed:admin
npm run seed:data

# Start all 3 services
npm run dev:server
npm run dev:website
npm run dev:admin
```

---

## 7. Troubleshooting

- **`503 Cloudinary is not configured`**: Ensure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` are set in `server/.env` and restart `server`.
- **`400 Invalid image file signature`**: Only genuine JPG/JPEG, PNG, and WEBP files pass magic-byte verification (SVGs or renamed non-image files are blocked).
- **`409 Cannot delete image because it is still referenced`**: Remove the image from all listed MongoDB records first, then retry deletion.
- **`403 Invalid or missing CSRF token`**: Ensure `withCredentials: true` / `credentials: 'include'` is enabled and CORS allows your admin origin.
