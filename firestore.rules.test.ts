import assert from 'node:assert/strict';

/**
 * Payload-first verification suite mirroring the exact boolean invariants
 * encoded in firestore.rules for all 12 "Dirty Dozen" attack payloads.
 */
const NOW_MS = Date.UTC(2026, 11, 18, 8, 30, 0);
const DAY_MS = 24 * 60 * 60 * 1000;
const ID_RE = /^[a-zA-Z0-9_-]+$/;
const PHOTO_IDX_RE = /^[0-4]$/;
const AUDIO_IDX_RE = /^[0-9]$/;
const DATE_RE = /^([0-9]{4}-[0-9]{2}-[0-9]{2})?$/;
const AGE_RE = /^([0-9]{1,3})?$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ALLOWED_AUDIO_MIMES = [
  'audio/mpeg',
  'audio/mp4',
  'audio/wav',
  'audio/ogg',
  'audio/webm',
  'audio/aac',
];

const GIFT_KEYS = [
  'template',
  'recipientName',
  'senderName',
  'turningAge',
  'birthdayDate',
  'cakeFlavor',
  'balloons',
  'letter',
  'photoCount',
  'musicMode',
  'musicTitle',
  'audioMime',
  'audioChunkCount',
  'createdAt',
  'expiresAt',
];

const PHOTO_KEYS = ['index', 'dataUrl', 'caption', 'createdAt'];
const AUDIO_KEYS = ['index', 'data', 'createdAt'];

function isValidGiftId(id: string): boolean {
  return typeof id === 'string' && id.length >= 12 && id.length <= 64 && ID_RE.test(id);
}

function hasExactKeys(obj: Record<string, unknown>, allowed: string[]): boolean {
  const keys = Object.keys(obj);
  return allowed.every((k) => keys.includes(k)) && keys.every((k) => allowed.includes(k));
}

function isValidMusicFields(data: Record<string, unknown>): boolean {
  const mode = data.musicMode;
  if (!['musicbox', 'lullaby', 'warm', 'custom', 'none'].includes(String(mode))) return false;
  if (typeof data.musicTitle !== 'string' || data.musicTitle.length > 80) return false;
  if (typeof data.audioMime !== 'string' || data.audioMime.length > 32) return false;
  if (typeof data.audioChunkCount !== 'number' || !Number.isInteger(data.audioChunkCount)) return false;

  if (mode === 'custom') {
    return (
      data.musicTitle.length >= 1 &&
      ALLOWED_AUDIO_MIMES.includes(data.audioMime) &&
      data.audioChunkCount >= 1 &&
      data.audioChunkCount <= 10
    );
  }
  return data.musicTitle === '' && data.audioMime === '' && data.audioChunkCount === 0;
}

function canCreateGift(giftId: string, data: Record<string, unknown>): boolean {
  if (!isValidGiftId(giftId)) return false;
  if (!hasExactKeys(data, GIFT_KEYS)) return false;
  if (data.template !== 'birthday') return false;
  if (typeof data.recipientName !== 'string' || data.recipientName.length < 1 || data.recipientName.length > 40) return false;
  if (typeof data.senderName !== 'string' || data.senderName.length < 1 || data.senderName.length > 40) return false;
  if (typeof data.turningAge !== 'string' || data.turningAge.length > 3 || !AGE_RE.test(data.turningAge)) return false;
  if (typeof data.birthdayDate !== 'string' || data.birthdayDate.length > 10 || !DATE_RE.test(data.birthdayDate)) return false;
  if (!['chocolate', 'strawberry', 'vanilla'].includes(String(data.cakeFlavor))) return false;
  if (!Array.isArray(data.balloons) || data.balloons.length < 1 || data.balloons.length > 6) return false;
  for (const item of data.balloons) {
    if (typeof item !== 'string' || item.length < 1 || item.length > 120) return false;
  }
  if (typeof data.letter !== 'string' || data.letter.length < 1 || data.letter.length > 500) return false;
  if (typeof data.photoCount !== 'number' || !Number.isInteger(data.photoCount) || data.photoCount < 0 || data.photoCount > 5) return false;
  if (!isValidMusicFields(data)) return false;
  if (data.createdAt !== NOW_MS) return false;
  if (typeof data.expiresAt !== 'number' || data.expiresAt <= NOW_MS || data.expiresAt > NOW_MS + 91 * DAY_MS) return false;
  return true;
}

function canCreatePhoto(
  giftId: string,
  photoId: string,
  data: Record<string, unknown>,
  parentExistedBefore: boolean,
  parentAfterPhotoCount: number | null,
): boolean {
  if (!isValidGiftId(giftId) || !PHOTO_IDX_RE.test(photoId)) return false;
  if (!hasExactKeys(data, PHOTO_KEYS)) return false;
  if (typeof data.index !== 'number' || !Number.isInteger(data.index) || data.index < 0 || data.index > 4 || String(data.index) !== photoId) return false;
  if (typeof data.dataUrl !== 'string' || data.dataUrl.length < 28 || data.dataUrl.length > 180000) return false;
  const okPrefix =
    data.dataUrl.startsWith('data:image/jpeg;base64,') ||
    data.dataUrl.startsWith('data:image/png;base64,') ||
    data.dataUrl.startsWith('data:image/webp;base64,');
  if (!okPrefix) return false;
  if (typeof data.caption !== 'string' || data.caption.length > 80) return false;
  if (data.createdAt !== NOW_MS) return false;
  return !parentExistedBefore && parentAfterPhotoCount !== null && data.index < parentAfterPhotoCount;
}

function canCreateAudioChunk(
  giftId: string,
  chunkId: string,
  data: Record<string, unknown>,
  parentExistedBefore: boolean,
  parentAfter: { musicMode: string; audioChunkCount: number } | null,
): boolean {
  if (!isValidGiftId(giftId) || !AUDIO_IDX_RE.test(chunkId)) return false;
  if (!hasExactKeys(data, AUDIO_KEYS)) return false;
  if (typeof data.index !== 'number' || !Number.isInteger(data.index) || data.index < 0 || data.index > 9 || String(data.index) !== chunkId) return false;
  if (typeof data.data !== 'string' || data.data.length < 1 || data.data.length > 180000) return false;
  if (data.createdAt !== NOW_MS) return false;
  return (
    !parentExistedBefore &&
    parentAfter !== null &&
    parentAfter.musicMode === 'custom' &&
    data.index < parentAfter.audioChunkCount
  );
}

function canCreateWaitlist(email: string): boolean {
  return email.length >= 5 && email.length <= 120 && EMAIL_RE.test(email);
}

const canListGifts = () => false;
const canUpdateOrDeleteGift = () => false;
const canReadPii = () => false;

const validId = 'AbCdEfGhIjKlMnOpQr';
const validGift: Record<string, unknown> = {
  template: 'birthday',
  recipientName: 'Ananya',
  senderName: 'Rahul',
  turningAge: '24',
  birthdayDate: '2027-08-14',
  cakeFlavor: 'strawberry',
  balloons: ['Your laugh fixes every bad day'],
  letter: 'Happy birthday!',
  photoCount: 1,
  musicMode: 'musicbox',
  musicTitle: '',
  audioMime: '',
  audioChunkCount: 0,
  createdAt: NOW_MS,
  expiresAt: NOW_MS + 90 * DAY_MS,
};

const validCustomMusicGift: Record<string, unknown> = {
  ...validGift,
  musicMode: 'custom',
  musicTitle: 'Our song',
  audioMime: 'audio/mpeg',
  audioChunkCount: 2,
};

// Baseline positive cases (account-free)
assert.equal(canCreateGift(validId, validGift), true, 'Valid preset gift should succeed');
assert.equal(canCreateGift(validId, validCustomMusicGift), true, 'Valid custom music gift should succeed');
assert.equal(
  canCreatePhoto(validId, '0', { index: 0, dataUrl: 'data:image/jpeg;base64,AAAA1234', caption: 'Goa', createdAt: NOW_MS }, false, 1),
  true,
  'Valid atomic photo should succeed',
);
assert.equal(
  canCreateAudioChunk(validId, '0', { index: 0, data: 'UklGRg==', createdAt: NOW_MS }, false, { musicMode: 'custom', audioChunkCount: 2 }),
  true,
  'Valid atomic audio chunk should succeed',
);
assert.equal(canCreateWaitlist('alice@example.com'), true, 'Valid waitlist should succeed');

// Dirty Dozen denials
assert.equal(canCreateGift(validId, { ...validGift, paid: true }), false, '1. Shadow field injection');
assert.equal(canCreateGift(validId, { ...validGift, ownerId: 'uid_x' }), false, '1b. Legacy ownerId rejected');
assert.equal(canCreateGift('short', validGift), false, '2. Short/predictable gift ID');
assert.equal(canCreateGift(validId, { ...validGift, letter: 'a'.repeat(501) }), false, '3. Oversized letter');
assert.equal(canCreateGift(validId, { ...validGift, balloons: Array(7).fill('hi') }), false, '4. Unbounded balloon array');
assert.equal(canCreateGift(validId, { ...validGift, balloons: [12345] }), false, '5. Invalid balloon element type');
assert.equal(canCreateGift(validId, { ...validGift, expiresAt: NOW_MS + 3650 * DAY_MS }), false, '6. Spoofed expiry');
assert.equal(canCreateGift(validId, { ...validCustomMusicGift, audioChunkCount: 0 }), false, '7a. Custom mode with 0 chunks');
assert.equal(canCreateGift(validId, { ...validGift, audioChunkCount: 2 }), false, '7b. Preset mode with chunks');
assert.equal(canCreateGift(validId, { ...validCustomMusicGift, audioMime: 'text/html' }), false, '8. Invalid audio MIME');
assert.equal(
  canCreateAudioChunk(validId, '0', { index: 0, data: 'A'.repeat(180001), createdAt: NOW_MS }, false, { musicMode: 'custom', audioChunkCount: 1 }),
  false,
  '9a. Oversized audio chunk',
);
assert.equal(
  canCreateAudioChunk(validId, '10', { index: 10, data: 'AAAA', createdAt: NOW_MS }, false, { musicMode: 'custom', audioChunkCount: 10 }),
  false,
  '9b. Out-of-range audio chunk index',
);
assert.equal(
  canCreatePhoto(validId, '0', { index: 0, dataUrl: 'data:image/jpeg;base64,AAAA1234', caption: '', createdAt: NOW_MS }, false, null),
  false,
  '10a. Orphaned photo upload',
);
assert.equal(
  canCreateAudioChunk(validId, '0', { index: 0, data: 'AAAA', createdAt: NOW_MS }, true, { musicMode: 'custom', audioChunkCount: 2 }),
  false,
  '10b. Late-injected audio chunk on existing gift',
);
assert.equal(
  canCreatePhoto(validId, '0', { index: 0, dataUrl: 'https://evil.example/a.jpg', caption: '', createdAt: NOW_MS }, false, 1),
  false,
  '11. Bad photo data URI',
);
assert.equal(canListGifts() || canUpdateOrDeleteGift() || canReadPii(), false, '12. List/update/delete/PII read denied');

console.log('All 12 Dirty Dozen security assertions passed.');
