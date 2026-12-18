import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  Timestamp,
  writeBatch,
} from 'firebase/firestore/lite';
import { db, handleFirestoreError, OperationType } from './firebase';
import { splitAudioBase64 } from './audio';
import {
  BirthdayDraft,
  CakeFlavor,
  DEFAULT_DRAFT,
  GIFT_LIMITS,
  GiftPhoto,
  LocalSavedGift,
  PublishedGift,
  sanitizeDraft,
  sanitizeMusicMode,
  validateDraftForPublish,
} from './types';

const DRAFT_STORAGE_KEY = 'ourmoments_birthday_draft_v1';
const MY_GIFTS_STORAGE_KEY = 'ourmoments_my_gifts_v1';

export function generateGiftId(length = 18): string {
  const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

export function loadDraft(): BirthdayDraft {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DRAFT, balloons: [...DEFAULT_DRAFT.balloons], photos: [] };
    const parsed = JSON.parse(raw) as Partial<BirthdayDraft>;
    const musicMode = sanitizeMusicMode(parsed.musicMode);
    const customAudioBase64 =
      typeof parsed.customAudioBase64 === 'string' ? parsed.customAudioBase64 : '';
    const customAudioMime =
      typeof parsed.customAudioMime === 'string' ? parsed.customAudioMime : '';
    return {
      recipientName: typeof parsed.recipientName === 'string' ? parsed.recipientName : '',
      senderName: typeof parsed.senderName === 'string' ? parsed.senderName : '',
      turningAge: typeof parsed.turningAge === 'string' ? parsed.turningAge : '',
      birthdayDate: typeof parsed.birthdayDate === 'string' ? parsed.birthdayDate : '',
      cakeFlavor:
        parsed.cakeFlavor === 'chocolate' ||
        parsed.cakeFlavor === 'strawberry' ||
        parsed.cakeFlavor === 'vanilla'
          ? parsed.cakeFlavor
          : 'strawberry',
      balloons:
        Array.isArray(parsed.balloons) && parsed.balloons.length > 0
          ? parsed.balloons
              .filter((b): b is string => typeof b === 'string')
              .slice(0, GIFT_LIMITS.BALLOON_MAX_COUNT)
          : [...DEFAULT_DRAFT.balloons],
      photos: Array.isArray(parsed.photos)
        ? parsed.photos
            .filter(
              (p): p is GiftPhoto =>
                Boolean(p) &&
                typeof p === 'object' &&
                typeof (p as GiftPhoto).dataUrl === 'string' &&
                (p as GiftPhoto).dataUrl.startsWith('data:image/'),
            )
            .slice(0, GIFT_LIMITS.PHOTO_MAX_COUNT)
            .map((p, idx) => ({
              id: p.id || `photo-${idx}`,
              index: idx,
              dataUrl: p.dataUrl,
              caption: typeof p.caption === 'string' ? p.caption : '',
            }))
        : [],
      musicMode: musicMode === 'custom' && !customAudioBase64 ? 'musicbox' : musicMode,
      musicTitle: typeof parsed.musicTitle === 'string' ? parsed.musicTitle : '',
      customAudioMime: customAudioBase64 ? customAudioMime : '',
      customAudioBase64,
      letter: typeof parsed.letter === 'string' ? parsed.letter : '',
    };
  } catch {
    return { ...DEFAULT_DRAFT, balloons: [...DEFAULT_DRAFT.balloons], photos: [] };
  }
}

export function saveDraft(draft: BirthdayDraft): void {
  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // If custom audio pushes the draft past localStorage quota, still persist text and photos
    try {
      const compact: BirthdayDraft = {
        ...draft,
        customAudioBase64: '',
        customAudioMime: '',
      };
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Ignore if storage is disabled or full
    }
  }
}

export function clearDraft(): void {
  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function listLocalGifts(): LocalSavedGift[] {
  try {
    const raw = window.localStorage.getItem(MY_GIFTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((g): g is LocalSavedGift => Boolean(g && typeof g.id === 'string' && typeof g.recipientName === 'string'))
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch {
    return [];
  }
}

function recordLocalGift(gift: LocalSavedGift): void {
  try {
    const existing = listLocalGifts().filter((g) => g.id !== gift.id);
    window.localStorage.setItem(
      MY_GIFTS_STORAGE_KEY,
      JSON.stringify([gift, ...existing].slice(0, 50)),
    );
  } catch {
    // Ignore
  }
}

export function removeLocalGift(giftId: string): void {
  try {
    const next = listLocalGifts().filter((g) => g.id !== giftId);
    window.localStorage.setItem(MY_GIFTS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
}

function mapGiftDoc(
  id: string,
  data: Record<string, unknown>,
  photos?: GiftPhoto[],
  customAudioBase64?: string,
): PublishedGift {
  const createdTs = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
  const expiresTs =
    data.expiresAt instanceof Timestamp
      ? data.expiresAt.toMillis()
      : createdTs + GIFT_LIMITS.TTL_DAYS * 24 * 60 * 60 * 1000;
  const flavor = data.cakeFlavor;
  const cakeFlavor: CakeFlavor =
    flavor === 'chocolate' || flavor === 'strawberry' || flavor === 'vanilla'
      ? flavor
      : 'strawberry';
  const musicMode = sanitizeMusicMode(data.musicMode);

  return {
    id,
    template: 'birthday',
    recipientName: typeof data.recipientName === 'string' ? data.recipientName : 'Friend',
    senderName: typeof data.senderName === 'string' ? data.senderName : 'Someone who loves you',
    turningAge: typeof data.turningAge === 'string' ? data.turningAge : '',
    birthdayDate: typeof data.birthdayDate === 'string' ? data.birthdayDate : '',
    cakeFlavor,
    balloons: Array.isArray(data.balloons)
      ? data.balloons.filter((b): b is string => typeof b === 'string')
      : [],
    letter: typeof data.letter === 'string' ? data.letter : '',
    photoCount: typeof data.photoCount === 'number' ? data.photoCount : 0,
    musicMode: musicMode === 'custom' && !customAudioBase64 && typeof data.audioChunkCount === 'number' && data.audioChunkCount === 0
      ? 'musicbox'
      : musicMode,
    musicTitle: typeof data.musicTitle === 'string' ? data.musicTitle : '',
    audioMime: typeof data.audioMime === 'string' ? data.audioMime : '',
    audioChunkCount: typeof data.audioChunkCount === 'number' ? data.audioChunkCount : 0,
    createdAtMs: createdTs,
    expiresAtMs: expiresTs,
    photos,
    customAudioBase64: customAudioBase64 || '',
  };
}

export async function publishBirthdayGift(draft: BirthdayDraft): Promise<PublishedGift> {
  const validationError = validateDraftForPublish(draft);
  if (validationError) {
    throw new Error(validationError);
  }

  const clean = sanitizeDraft(draft);
  const audioChunks =
    clean.musicMode === 'custom' && clean.customAudioBase64
      ? splitAudioBase64(clean.customAudioBase64)
      : [];
  const giftId = generateGiftId(18);
  const nowMs = Date.now();
  const expiresAtDate = new Date(nowMs + GIFT_LIMITS.TTL_DAYS * 24 * 60 * 60 * 1000);
  const giftPath = `gifts/${giftId}`;

  try {
    const batch = writeBatch(db);
    const giftRef = doc(db, 'gifts', giftId);
    batch.set(giftRef, {
      template: 'birthday',
      recipientName: clean.recipientName,
      senderName: clean.senderName,
      turningAge: clean.turningAge,
      birthdayDate: clean.birthdayDate,
      cakeFlavor: clean.cakeFlavor,
      balloons: clean.balloons,
      letter: clean.letter,
      photoCount: clean.photos.length,
      musicMode: clean.musicMode,
      musicTitle: clean.musicTitle,
      audioMime: audioChunks.length > 0 ? clean.customAudioMime : '',
      audioChunkCount: audioChunks.length,
      createdAt: serverTimestamp(),
      expiresAt: Timestamp.fromDate(expiresAtDate),
    });

    clean.photos.forEach((photo, idx) => {
      const photoRef = doc(db, 'gifts', giftId, 'photos', String(idx));
      batch.set(photoRef, {
        index: idx,
        dataUrl: photo.dataUrl,
        caption: photo.caption,
        createdAt: serverTimestamp(),
      });
    });

    audioChunks.forEach((chunk, idx) => {
      const chunkRef = doc(db, 'gifts', giftId, 'audio', String(idx));
      batch.set(chunkRef, {
        index: idx,
        data: chunk,
        createdAt: serverTimestamp(),
      });
    });

    await batch.commit();

    recordLocalGift({
      id: giftId,
      recipientName: clean.recipientName,
      cakeFlavor: clean.cakeFlavor,
      photoCount: clean.photos.length,
      musicMode: clean.musicMode,
      musicTitle: clean.musicTitle,
      createdAtMs: nowMs,
      expiresAtMs: expiresAtDate.getTime(),
    });

    return {
      id: giftId,
      template: 'birthday',
      recipientName: clean.recipientName,
      senderName: clean.senderName,
      turningAge: clean.turningAge,
      birthdayDate: clean.birthdayDate,
      cakeFlavor: clean.cakeFlavor,
      balloons: clean.balloons,
      letter: clean.letter,
      photoCount: clean.photos.length,
      musicMode: clean.musicMode,
      musicTitle: clean.musicTitle,
      audioMime: audioChunks.length > 0 ? clean.customAudioMime : '',
      audioChunkCount: audioChunks.length,
      createdAtMs: nowMs,
      expiresAtMs: expiresAtDate.getTime(),
      photos: clean.photos,
      customAudioBase64: clean.customAudioBase64,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, giftPath);
  }
}

function normalizeGiftId(raw: string): string {
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    decoded = raw;
  }
  return decoded
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .trim()
    .replace(/[.,!?;:)\]}"']+$/g, '');
}

export async function fetchPublishedGift(giftId: string): Promise<PublishedGift | null> {
  const trimmed = normalizeGiftId(giftId);
  if (
    trimmed.length < GIFT_LIMITS.ID_MIN ||
    trimmed.length > GIFT_LIMITS.ID_MAX ||
    !GIFT_LIMITS.ID_PATTERN.test(trimmed)
  ) {
    return null;
  }

  const giftPath = `gifts/${trimmed}`;
  try {
    const snap = await getDoc(doc(db, 'gifts', trimmed));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    const photoCount =
      typeof data.photoCount === 'number'
        ? Math.min(GIFT_LIMITS.PHOTO_MAX_COUNT, Math.max(0, Math.floor(data.photoCount)))
        : 0;
    const audioChunkCount =
      typeof data.audioChunkCount === 'number'
        ? Math.min(GIFT_LIMITS.AUDIO_MAX_CHUNKS, Math.max(0, Math.floor(data.audioChunkCount)))
        : 0;

    const [photoSnaps, audioSnaps] = await Promise.all([
      photoCount > 0
        ? Promise.all(
            Array.from({ length: photoCount }, (_, idx) =>
              getDoc(doc(db, 'gifts', trimmed, 'photos', String(idx))),
            ),
          )
        : Promise.resolve([]),
      audioChunkCount > 0
        ? Promise.all(
            Array.from({ length: audioChunkCount }, (_, idx) =>
              getDoc(doc(db, 'gifts', trimmed, 'audio', String(idx))),
            ),
          )
        : Promise.resolve([]),
    ]);

    const photos: GiftPhoto[] = photoSnaps
      .map((ps, idx) => {
        if (!ps.exists()) return null;
        const pd = ps.data() as Record<string, unknown>;
        if (typeof pd.dataUrl !== 'string' || !pd.dataUrl.startsWith('data:image/')) return null;
        return {
          id: ps.id,
          index: typeof pd.index === 'number' ? pd.index : idx,
          dataUrl: pd.dataUrl,
          caption: typeof pd.caption === 'string' ? pd.caption : '',
        };
      })
      .filter((p): p is GiftPhoto => p !== null)
      .sort((a, b) => a.index - b.index);

    let customAudioBase64 = '';
    if (audioSnaps.length > 0 && audioSnaps.every((s) => s.exists())) {
      const parts = audioSnaps
        .map((s) => {
          const ad = s.data() as Record<string, unknown>;
          return {
            index: typeof ad.index === 'number' ? ad.index : 0,
            data: typeof ad.data === 'string' ? ad.data : '',
          };
        })
        .sort((a, b) => a.index - b.index);
      customAudioBase64 = parts.map((p) => p.data).join('');
    }

    return mapGiftDoc(snap.id, data, photos, customAudioBase64);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, giftPath);
  }
}

export async function joinWaitlist(
  email: string,
  product: 'rakshabandhan' = 'rakshabandhan',
): Promise<void> {
  const cleanEmail = email.trim().toLowerCase().slice(0, GIFT_LIMITS.EMAIL_MAX);
  if (!GIFT_LIMITS.EMAIL_PATTERN.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  const entryId = generateGiftId(20);
  const path = `waitlist/${entryId}`;
  try {
    await setDoc(doc(db, 'waitlist', entryId), {
      product,
      email: cleanEmail,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitSupportMessage(payload: {
  name: string;
  contact: string;
  message: string;
}): Promise<void> {
  const name = payload.name.trim().slice(0, GIFT_LIMITS.SUPPORT_NAME_MAX);
  const contact = payload.contact.trim().slice(0, GIFT_LIMITS.SUPPORT_CONTACT_MAX);
  const message = payload.message.trim().slice(0, GIFT_LIMITS.SUPPORT_MESSAGE_MAX);
  if (name.length < 1) throw new Error('Please enter your name.');
  if (contact.length < 3) throw new Error('Please enter your email or WhatsApp number.');
  if (message.length < GIFT_LIMITS.SUPPORT_MESSAGE_MIN) {
    throw new Error('Please write a short message so we can help.');
  }
  const messageId = generateGiftId(20);
  const path = `supportMessages/${messageId}`;
  try {
    await setDoc(doc(db, 'supportMessages', messageId), {
      name,
      contact,
      message,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function buildShareUrl(giftId: string): string {
  return `${window.location.origin}/s/${giftId}`;
}

export function buildWhatsAppUrl(giftId: string, recipientName: string): string {
  const url = buildShareUrl(giftId);
  const text = `Hey ${recipientName}, I made a little birthday surprise for you. Open it when you have a quiet minute: ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
