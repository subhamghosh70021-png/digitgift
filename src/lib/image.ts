import { GIFT_LIMITS } from './types';

/**
 * Resize and compress a user-selected image file to a compact JPEG data URL
 * so each photo fits comfortably inside an immutable Firestore subcollection doc.
 */
export async function compressImageFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please pick a JPG, PNG, or WebP photo.');
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('Please choose a photo smaller than 8 MB.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read that image file.'));
      el.src = objectUrl;
    });

    const maxDims = [560, 440, 360];
    const qualities = [0.76, 0.62, 0.48, 0.36];

    for (const maxDim of maxDims) {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Image compression is not supported in this browser.');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      for (const q of qualities) {
        const dataUrl = canvas.toDataURL('image/jpeg', q);
        if (dataUrl.length <= GIFT_LIMITS.PHOTO_DATAURL_MAX - 2000) {
          return dataUrl;
        }
      }
    }

    throw new Error('Photo is still too detailed after compression. Try a smaller image.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
