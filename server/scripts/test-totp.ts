import {
  buildOtpAuthUri,
  generateRecoveryCodes,
  generateTotpCode,
  generateTotpSecret,
  verifyTotpCode,
} from '../src/utils/totp.js';

function assert(cond: boolean, label: string) {
  if (!cond) throw new Error(`FAIL: ${label}`);
  console.log(`PASS: ${label}`);
}

console.log('\n--- TOTP 2FA Unit Verification ---');

// RFC 6238 official SHA-1 test vector secret: "12345678901234567890" in base32
const rfcSecret = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';
assert(
  generateTotpCode(rfcSecret, 59) === '287082',
  'Matches RFC 6238 SHA-1 vector at t=59s (287082)'
);
assert(
  verifyTotpCode(rfcSecret, '287082', 59),
  'Verifies valid TOTP code inside time window'
);
assert(
  verifyTotpCode(rfcSecret, '287082', 89),
  'Accepts +/- 1 step clock drift window'
);
assert(
  !verifyTotpCode(rfcSecret, '000000', 59),
  'Rejects invalid 6-digit code'
);
assert(
  !verifyTotpCode(rfcSecret, '12345', 59),
  'Rejects non-6-digit code'
);

const randomSecret = generateTotpSecret();
assert(randomSecret.length >= 32, 'Generates high-entropy base32 secret');
assert(
  buildOtpAuthUri('admin@piratesesports.com', randomSecret).startsWith('otpauth://totp/'),
  'Builds valid otpauth:// URI'
);

const recovery = generateRecoveryCodes(8);
assert(recovery.length === 8 && recovery.every((c) => /^[A-F0-9]{5}-[A-F0-9]{5}$/.test(c)), 'Generates 8 formatted recovery codes');

console.log('🏁 All TOTP 2FA checks passed.');
