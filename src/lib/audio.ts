import { GIFT_LIMITS } from './types';

export interface LoadedAudioClip {
  mime: string;
  base64: string;
  title: string;
  durationSec: number;
  trimmed: boolean;
}

export interface DecodedAudioForTrim {
  fileName: string;
  title: string;
  durationSec: number;
  buffer: AudioBuffer;
}

export const MAX_TRIM_CLIP_SEC = 30;
const TARGET_SAMPLE_RATE = 16000;

export function formatSeconds(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function cleanAudioTitle(fileName: string): string {
  return fileName
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, GIFT_LIMITS.MUSIC_TITLE_MAX) || 'Custom song';
}

export function normalizeAudioMime(rawMime: string, fileName: string): string {
  const lower = (rawMime || '').toLowerCase().trim();
  if (lower === 'audio/mp3') return 'audio/mpeg';
  if (lower === 'audio/x-m4a' || lower === 'audio/m4a') return 'audio/mp4';
  if (lower === 'audio/x-wav' || lower === 'audio/wave') return 'audio/wav';
  if ((GIFT_LIMITS.ALLOWED_AUDIO_MIMES as readonly string[]).includes(lower)) return lower;

  const ext = fileName.toLowerCase().split('.').pop() || '';
  if (ext === 'mp3') return 'audio/mpeg';
  if (ext === 'm4a' || ext === 'mp4') return 'audio/mp4';
  if (ext === 'wav') return 'audio/wav';
  if (ext === 'ogg' || ext === 'oga') return 'audio/ogg';
  if (ext === 'webm') return 'audio/webm';
  if (ext === 'aac') return 'audio/aac';
  return '';
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function base64ToBlobUrl(base64: string, mime: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mime || 'audio/mpeg' });
  return URL.createObjectURL(blob);
}

export function splitAudioBase64(base64: string): string[] {
  const size = GIFT_LIMITS.AUDIO_CHUNK_SIZE;
  const chunks: string[] = [];
  for (let i = 0; i < base64.length; i += size) {
    chunks.push(base64.slice(i, i + size));
  }
  return chunks;
}

function encodeMonoWav(samples: Float32Array, sampleRate: number): ArrayBuffer {
  const numSamples = samples.length;
  const dataBytes = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // Bits per sample
  writeStr(36, 'data');
  view.setUint32(40, dataBytes, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }
  return buffer;
}

export async function renderTrimmedClip(
  source: DecodedAudioForTrim,
  startSec: number,
  clipLenSec = MAX_TRIM_CLIP_SEC,
): Promise<LoadedAudioClip> {
  const safeStart = Math.max(0, Math.min(source.durationSec - 1, startSec));
  const actualLen = Math.max(1, Math.min(clipLenSec, source.durationSec - safeStart));

  // Ensure the encoded 16-bit mono WAV fits comfortably inside AUDIO_MAX_RAW_BYTES (~1.15 MB)
  const maxRateBySize = Math.floor((GIFT_LIMITS.AUDIO_MAX_RAW_BYTES - 1024) / (2 * actualLen));
  const sampleRate = Math.max(8000, Math.min(TARGET_SAMPLE_RATE, maxRateBySize));
  const frameCount = Math.max(1, Math.ceil(actualLen * sampleRate));

  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;
  if (!OfflineCtx) {
    throw new Error('This browser cannot trim large audio files. Please upload an MP3 under 1.1 MB.');
  }

  const offline = new OfflineCtx(1, frameCount, sampleRate);
  const srcNode = offline.createBufferSource();
  srcNode.buffer = source.buffer;

  // Gentle 0.4s fade-in and 0.6s fade-out so looping sounds smooth
  const gain = offline.createGain();
  gain.gain.setValueAtTime(0.001, 0);
  gain.gain.linearRampToValueAtTime(1, Math.min(0.4, actualLen * 0.15));
  gain.gain.setValueAtTime(1, Math.max(0.4, actualLen - 0.6));
  gain.gain.linearRampToValueAtTime(0.001, actualLen);

  srcNode.connect(gain);
  gain.connect(offline.destination);
  srcNode.start(0, safeStart, actualLen);

  const rendered = await offline.startRendering();
  const mono = rendered.getChannelData(0);
  const wavBuffer = encodeMonoWav(mono, sampleRate);
  const base64 = arrayBufferToBase64(wavBuffer);

  if (splitAudioBase64(base64).length > GIFT_LIMITS.AUDIO_MAX_CHUNKS) {
    throw new Error('Clip is slightly too large to share. Try a shorter audio file.');
  }

  return {
    mime: 'audio/wav',
    base64,
    title: source.title,
    durationSec: actualLen,
    trimmed: true,
  };
}

export async function inspectAudioFile(
  file: File,
): Promise<{ ready: LoadedAudioClip } | { needsTrim: DecodedAudioForTrim }> {
  const mime = normalizeAudioMime(file.type, file.name);
  if (!mime) {
    throw new Error('Please choose an MP3, M4A, WAV, OGG, or WebM audio file.');
  }
  if (file.size > GIFT_LIMITS.AUDIO_MAX_UPLOAD_BYTES) {
    throw new Error('Please choose an audio file under 20 MB.');
  }

  const arrayBuffer = await file.arrayBuffer();
  const title = cleanAudioTitle(file.name);

  // Small files pass straight through at original quality
  if (file.size <= GIFT_LIMITS.AUDIO_MAX_RAW_BYTES) {
    const base64 = arrayBufferToBase64(arrayBuffer);
    if (splitAudioBase64(base64).length <= GIFT_LIMITS.AUDIO_MAX_CHUNKS) {
      let durationSec = 0;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
          durationSec = decoded.duration;
          void ctx.close();
        }
      } catch {
        // Duration metadata is optional for passthrough clips
      }
      return {
        ready: {
          mime,
          base64,
          title,
          durationSec,
          trimmed: false,
        },
      };
    }
  }

  // Larger files get decoded so the user can pick any 30-second highlight clip
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    throw new Error('Please choose an audio clip under 1.1 MB.');
  }

  const ctx = new AudioCtx();
  try {
    const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
    if (decoded.duration <= 0.5) {
      throw new Error('That audio file appears to be empty.');
    }
    return {
      needsTrim: {
        fileName: file.name,
        title,
        durationSec: decoded.duration,
        buffer: decoded,
      },
    };
  } catch (err) {
    if (err instanceof Error && err.message.includes('empty')) throw err;
    throw new Error('Could not decode that audio file. Try an MP3 or WAV file.');
  } finally {
    void ctx.close();
  }
}
