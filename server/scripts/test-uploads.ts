import {
  ALLOWED_UPLOAD_FOLDERS,
  CLOUDINARY_ROOT_FOLDER,
} from '../src/config/cloudinary.js';
import {
  buildOptimizedUrl,
  hasValidImageMagicBytes,
  resolveSafeFolder,
  validatePublicId,
} from '../src/services/cloudinaryUpload.js';
import { imageAssetArraySchema, imageAssetInputSchema } from '../src/validators/schemas.js';

function assert(cond: boolean, label: string) {
  if (!cond) throw new Error(`FAIL: ${label}`);
  console.log(`PASS: ${label}`);
}

function expectThrows(fn: () => unknown, label: string) {
  let threw = false;
  try {
    fn();
  } catch {
    threw = true;
  }
  assert(threw, label);
}

console.log('\n--- Cloudinary Upload Security & Transform Tests ---');

// 1. Magic-byte validation
const fakeJpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
const fakePng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const fakeWebp = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBP')]);
const badSvg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
assert(hasValidImageMagicBytes(fakeJpeg), 'Accepts authentic JPEG magic bytes');
assert(hasValidImageMagicBytes(fakePng), 'Accepts authentic PNG magic bytes');
assert(hasValidImageMagicBytes(fakeWebp), 'Accepts authentic WEBP magic bytes');
assert(!hasValidImageMagicBytes(badSvg), 'Rejects non-image SVG payload');

// 2. Folder allow-list
for (const [category, expected] of Object.entries(ALLOWED_UPLOAD_FOLDERS)) {
  assert(resolveSafeFolder(category) === expected, `Maps folder "${category}" → "${expected}"`);
}
expectThrows(() => resolveSafeFolder('../../etc'), 'Rejects path traversal folder');
expectThrows(() => resolveSafeFolder('arbitrary/folder'), 'Rejects unknown upload folder');

// 3. Public ID validation
assert(
  validatePublicId(`${CLOUDINARY_ROOT_FOLDER}/players/viper-123`) ===
    `${CLOUDINARY_ROOT_FOLDER}/players/viper-123`,
  'Accepts valid pirates-esports public_id'
);
expectThrows(() => validatePublicId('other-app/players/x'), 'Rejects foreign public_id');
expectThrows(() => validatePublicId(`${CLOUDINARY_ROOT_FOLDER}/../secret`), 'Rejects traversal public_id');

// 4. Optimization URL transforms (f_auto,q_auto)
const sampleUrl = 'https://res.cloudinary.com/demo/image/upload/v1/pirates-esports/players/p1.png';
assert(
  buildOptimizedUrl(sampleUrl, 'player').includes('/upload/f_auto,q_auto,c_fill,g_face,w_640,h_800/'),
  'Injects f_auto,q_auto player crop transform'
);
assert(
  buildOptimizedUrl(sampleUrl, 'jersey').includes('/upload/f_auto,q_auto,c_limit,w_800,h_1000/'),
  'Injects f_auto,q_auto jersey preset'
);
assert(
  buildOptimizedUrl('https://example.com/a.png', 'news') === 'https://example.com/a.png',
  'Leaves non-Cloudinary URLs untouched'
);

// 5. Zod backward compatibility
const parsedStr = imageAssetInputSchema.parse('https://example.com/old.jpg');
assert(
  parsedStr.secure_url === 'https://example.com/old.jpg' && parsedStr.public_id === '',
  'Normalizes legacy string image URL → { secure_url, public_id }'
);
const parsedObj = imageAssetInputSchema.parse({
  secure_url: sampleUrl,
  public_id: `${CLOUDINARY_ROOT_FOLDER}/players/p1`,
});
assert(parsedObj.public_id === `${CLOUDINARY_ROOT_FOLDER}/players/p1`, 'Preserves image object fields');
assert(
  imageAssetArraySchema.parse(['https://example.com/1.png', { secure_url: sampleUrl, public_id: 'pirates-esports/media/m1' }]).length === 2,
  'Normalizes mixed array of legacy strings and image objects'
);

console.log('🏁 All Cloudinary unit & security checks passed.');
