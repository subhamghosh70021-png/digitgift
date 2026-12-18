export type CakeFlavor = 'chocolate' | 'strawberry' | 'vanilla';
export type MusicMode = 'musicbox' | 'lullaby' | 'warm' | 'custom' | 'none';

export interface GiftPhoto {
  id: string;
  index: number;
  dataUrl: string;
  caption: string;
}

export interface BirthdayDraft {
  recipientName: string;
  senderName: string;
  turningAge: string;
  birthdayDate: string; // YYYY-MM-DD or ''
  cakeFlavor: CakeFlavor;
  balloons: string[];
  photos: GiftPhoto[];
  musicMode: MusicMode;
  musicTitle: string;
  customAudioMime: string;
  customAudioBase64: string;
  letter: string;
}

export interface PublishedGift {
  id: string;
  template: 'birthday';
  recipientName: string;
  senderName: string;
  turningAge: string;
  birthdayDate: string;
  cakeFlavor: CakeFlavor;
  balloons: string[];
  letter: string;
  photoCount: number;
  musicMode: MusicMode;
  musicTitle: string;
  audioMime: string;
  audioChunkCount: number;
  createdAtMs: number;
  expiresAtMs: number;
  photos?: GiftPhoto[];
  customAudioBase64?: string;
}

export interface LocalSavedGift {
  id: string;
  recipientName: string;
  cakeFlavor: CakeFlavor;
  photoCount: number;
  musicMode: MusicMode;
  musicTitle: string;
  createdAtMs: number;
  expiresAtMs: number;
}

/**
 * Shared validation constants synchronized verbatim with firebase-blueprint.json
 * and firestore.rules.
 */
export const GIFT_LIMITS = {
  ID_MIN: 12,
  ID_MAX: 64,
  NAME_MIN: 1,
  NAME_MAX: 40,
  AGE_MAX: 3,
  DATE_MAX: 10,
  DATE_PATTERN: /^(\d{4}-\d{2}-\d{2})?$/,
  AGE_PATTERN: /^(\d{1,3})?$/,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  BALLOON_MIN_COUNT: 1,
  BALLOON_MAX_COUNT: 6,
  BALLOON_MAX_LEN: 120,
  LETTER_MIN: 1,
  LETTER_MAX: 500,
  PHOTO_MAX_COUNT: 5,
  PHOTO_CAPTION_MAX: 80,
  PHOTO_DATAURL_MAX: 180_000,
  MUSIC_TITLE_MAX: 80,
  AUDIO_MAX_CHUNKS: 10,
  AUDIO_CHUNK_SIZE: 160_000,
  AUDIO_CHUNK_MAX: 180_000,
  AUDIO_MAX_RAW_BYTES: 1_150_000,
  AUDIO_MAX_UPLOAD_BYTES: 20 * 1024 * 1024,
  ALLOWED_AUDIO_MIMES: [
    'audio/mpeg',
    'audio/mp4',
    'audio/wav',
    'audio/ogg',
    'audio/webm',
    'audio/aac',
  ] as const,
  EMAIL_MAX: 120,
  SUPPORT_NAME_MAX: 80,
  SUPPORT_CONTACT_MAX: 120,
  SUPPORT_MESSAGE_MIN: 5,
  SUPPORT_MESSAGE_MAX: 1000,
  TTL_DAYS: 90,
} as const;

export const DEFAULT_DRAFT: BirthdayDraft = {
  recipientName: '',
  senderName: '',
  turningAge: '',
  birthdayDate: '',
  cakeFlavor: 'strawberry',
  balloons: [
    'Your laugh instantly fixes any bad day',
    'The way you remember tiny details about everyone',
    'Every late-night talk feels like home',
  ],
  photos: [],
  musicMode: 'musicbox',
  musicTitle: '',
  customAudioMime: '',
  customAudioBase64: '',
  letter: '',
};

export function sanitizeMusicMode(raw: unknown): MusicMode {
  if (raw === 'musicbox' || raw === 'lullaby' || raw === 'warm' || raw === 'custom' || raw === 'none') {
    return raw;
  }
  return 'musicbox';
}

export function sanitizeDraft(draft: BirthdayDraft): BirthdayDraft {
  const cleanBalloons = draft.balloons
    .map((b) => b.trim().slice(0, GIFT_LIMITS.BALLOON_MAX_LEN))
    .filter((b) => b.length > 0)
    .slice(0, GIFT_LIMITS.BALLOON_MAX_COUNT);

  const cleanPhotos = draft.photos
    .slice(0, GIFT_LIMITS.PHOTO_MAX_COUNT)
    .filter((p) => typeof p.dataUrl === 'string' && p.dataUrl.startsWith('data:image/'))
    .map((p, idx) => ({
      id: p.id || `photo-${idx}`,
      index: idx,
      dataUrl: p.dataUrl.slice(0, GIFT_LIMITS.PHOTO_DATAURL_MAX),
      caption: (p.caption || '').trim().slice(0, GIFT_LIMITS.PHOTO_CAPTION_MAX),
    }));

  const rawAge = draft.turningAge.replace(/\D/g, '').slice(0, GIFT_LIMITS.AGE_MAX);
  const rawDate = GIFT_LIMITS.DATE_PATTERN.test(draft.birthdayDate.trim())
    ? draft.birthdayDate.trim()
    : '';

  const validFlavor: CakeFlavor =
    draft.cakeFlavor === 'chocolate' ||
    draft.cakeFlavor === 'strawberry' ||
    draft.cakeFlavor === 'vanilla'
      ? draft.cakeFlavor
      : 'strawberry';

  let musicMode = sanitizeMusicMode(draft.musicMode);
  const validMime = (GIFT_LIMITS.ALLOWED_AUDIO_MIMES as readonly string[]).includes(draft.customAudioMime)
    ? draft.customAudioMime
    : '';
  const hasCustomAudio =
    musicMode === 'custom' &&
    validMime.length > 0 &&
    typeof draft.customAudioBase64 === 'string' &&
    draft.customAudioBase64.length >= 16;

  if (musicMode === 'custom' && !hasCustomAudio) {
    musicMode = 'musicbox';
  }

  return {
    recipientName: draft.recipientName.trim().slice(0, GIFT_LIMITS.NAME_MAX),
    senderName: draft.senderName.trim().slice(0, GIFT_LIMITS.NAME_MAX),
    turningAge: rawAge,
    birthdayDate: rawDate,
    cakeFlavor: validFlavor,
    balloons: cleanBalloons,
    photos: cleanPhotos,
    musicMode,
    musicTitle: hasCustomAudio
      ? (draft.musicTitle || '').trim().slice(0, GIFT_LIMITS.MUSIC_TITLE_MAX) || 'Custom song'
      : '',
    customAudioMime: hasCustomAudio ? validMime : '',
    customAudioBase64: hasCustomAudio ? draft.customAudioBase64 : '',
    letter: draft.letter.trim().slice(0, GIFT_LIMITS.LETTER_MAX),
  };
}

export function validateDraftForPublish(draft: BirthdayDraft): string | null {
  const clean = sanitizeDraft(draft);
  if (clean.recipientName.length < GIFT_LIMITS.NAME_MIN) {
    return 'Please enter their name.';
  }
  if (clean.senderName.length < GIFT_LIMITS.NAME_MIN) {
    return 'Please enter your name.';
  }
  if (clean.balloons.length < GIFT_LIMITS.BALLOON_MIN_COUNT) {
    return 'Add at least one reason they are loved for the balloons.';
  }
  if (clean.letter.length < GIFT_LIMITS.LETTER_MIN) {
    return 'Please write a short birthday letter before publishing.';
  }
  for (const photo of clean.photos) {
    if (photo.dataUrl.length > GIFT_LIMITS.PHOTO_DATAURL_MAX) {
      return 'One of the photos is too large. Please remove and re-add it.';
    }
  }
  if (clean.musicMode === 'custom') {
    const chunkCount = Math.ceil(clean.customAudioBase64.length / GIFT_LIMITS.AUDIO_CHUNK_SIZE);
    if (chunkCount > GIFT_LIMITS.AUDIO_MAX_CHUNKS) {
      return 'Your custom song clip is slightly too large. Please re-upload and choose a 30-second clip.';
    }
  }
  return null;
}
