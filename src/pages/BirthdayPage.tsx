import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Loader2,
  Music,
  PencilLine,
  Play,
  Plus,
  Scissors,
  Square,
  Trash2,
  Upload,
  VolumeX,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { CakeIllustration } from '../components/CakeIllustration';
import { BirthdayViewer } from '../components/BirthdayViewer';
import { ShareReadyModal } from '../components/ShareReadyModal';
import { useToast } from '../components/Toast';
import {
  base64ToBlobUrl,
  DecodedAudioForTrim,
  formatSeconds,
  inspectAudioFile,
  MAX_TRIM_CLIP_SEC,
  renderTrimmedClip,
} from '../lib/audio';
import { compressImageFile } from '../lib/image';
import { clearDraft, loadDraft, publishBirthdayGift, saveDraft } from '../lib/giftService';
import { Link, useRouter } from '../lib/router';
import { sound } from '../lib/sound';
import {
  BirthdayDraft,
  CakeFlavor,
  GIFT_LIMITS,
  GiftPhoto,
  MusicMode,
  validateDraftForPublish,
} from '../lib/types';
import { isNetworkError, isQuotaError } from '../lib/firebase';

const BALLOON_SPARKS = [
  'How you make even boring errands fun',
  'Your awful jokes that still make me laugh',
  'Always showing up when it matters most',
  'The warmest hugs in the world',
  'How fiercely you care for your people',
  'Our endless shared playlists and road trips',
];

const CAPTION_SPARKS = [
  'Best day ever',
  'Still makes me laugh',
  'Core memory',
  'My favourite person',
  'Take me back',
];

const LETTER_SPARKS = [
  "Happy birthday! Another year of watching you grow, laugh, and brighten every room you walk into. Thank you for being my favorite person to call with good news, bad news, and absolutely no news at all. May this year bring you everything you've been quietly wishing for.",
  "I'm not always great at saying this out loud, so I tucked it inside this little page instead. You mean more to me than words ever manage to hold. Here's to late-night drives, loud laughs, and a year that treats you as kindly as you treat everyone else.",
  "Wishing the happiest birthday to the person who makes ordinary days feel like memories worth keeping. Stay exactly as curious, stubborn, and wonderfully kind as you are today.",
];

const CAKES: Array<{ id: CakeFlavor; name: string; desc: string }> = [
  { id: 'chocolate', name: 'Midnight Chocolate', desc: 'Rich, dark & dreamy' },
  { id: 'strawberry', name: 'Strawberry Blush', desc: 'Soft, sweet & rosy' },
  { id: 'vanilla', name: 'Vanilla Gold', desc: 'Classic, warm & glowing' },
];

const MUSIC_PRESETS: Array<{
  id: 'musicbox' | 'lullaby' | 'warm';
  name: string;
  desc: string;
}> = [
  { id: 'musicbox', name: 'Music box — Happy Birthday', desc: 'Soft tinkling birthday melody' },
  { id: 'lullaby', name: 'Starry lullaby', desc: 'Gentle, dreamy & slow' },
  { id: 'warm', name: 'Warm acoustic chime', desc: 'Cozy, glowing chords' },
];

type BuilderStep = 1 | 2 | 3 | 4 | 5 | 6;

export function BirthdayPage() {
  const { search, navigate } = useRouter();
  const { showToast } = useToast();

  const [draft, setDraft] = useState<BirthdayDraft>(() => {
    const existing = loadDraft();
    const params = new URLSearchParams(search);
    const heroName = params.get('name')?.trim();
    if (heroName) {
      return { ...existing, recipientName: heroName.slice(0, GIFT_LIMITS.NAME_MAX) };
    }
    return existing;
  });

  const [step, setStep] = useState<BuilderStep>(1);
  const [stepError, setStepError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [focusedPhotoIdx, setFocusedPhotoIdx] = useState<number | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishedId, setPublishedId] = useState<string | null>(null);

  // Music step state
  const [playingPreset, setPlayingPreset] = useState<'musicbox' | 'lullaby' | 'warm' | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [pendingTrim, setPendingTrim] = useState<DecodedAudioForTrim | null>(null);
  const [trimStart, setTrimStart] = useState(0);
  const [trimRendering, setTrimRendering] = useState(false);
  const [trimPlaying, setTrimPlaying] = useState(false);
  const [customPreviewUrl, setCustomPreviewUrl] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const customAudioRef = useRef<HTMLAudioElement | null>(null);
  const trimCtxRef = useRef<AudioContext | null>(null);
  const trimSrcRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    document.title = 'Send a Birthday Surprise | OurMoments';
    return () => {
      document.title = 'OurMoments — Personalized Digital Gifts That Feel Real';
    };
  }, []);

  // Auto-save draft locally (debounced)
  useEffect(() => {
    if (publishedId) return;
    const t = window.setTimeout(() => saveDraft(draft), 350);
    return () => window.clearTimeout(t);
  }, [draft, publishedId]);

  // Build and clean up Blob URL for custom audio preview
  useEffect(() => {
    if (!draft.customAudioBase64) {
      setCustomPreviewUrl('');
      return;
    }
    try {
      const url = base64ToBlobUrl(draft.customAudioBase64, draft.customAudioMime);
      setCustomPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } catch {
      setCustomPreviewUrl('');
      return undefined;
    }
  }, [draft.customAudioBase64, draft.customAudioMime]);

  const stopTrimPreview = useCallback(() => {
    if (trimSrcRef.current) {
      try {
        trimSrcRef.current.onended = null;
        trimSrcRef.current.stop();
        trimSrcRef.current.disconnect();
      } catch {
        // ignore
      }
      trimSrcRef.current = null;
    }
    if (trimCtxRef.current) {
      void trimCtxRef.current.close().catch(() => {});
      trimCtxRef.current = null;
    }
    setTrimPlaying(false);
  }, []);

  const stopAllAudioPreviews = useCallback(() => {
    sound.stopMelody();
    setPlayingPreset(null);
    stopTrimPreview();
    if (customAudioRef.current) {
      customAudioRef.current.pause();
    }
  }, [stopTrimPreview]);

  useEffect(() => {
    if (step !== 5 || previewing) {
      stopAllAudioPreviews();
    }
  }, [step, previewing, stopAllAudioPreviews]);

  useEffect(() => {
    return () => stopAllAudioPreviews();
  }, [stopAllAudioPreviews]);

  const updateField = <K extends keyof BirthdayDraft>(key: K, value: BirthdayDraft[K]) => {
    setStepError(null);
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const selectMusicMode = (mode: MusicMode) => {
    setStepError(null);
    if (mode !== playingPreset) {
      sound.stopMelody();
      setPlayingPreset(null);
    }
    if (mode !== 'custom') {
      stopTrimPreview();
      if (customAudioRef.current) customAudioRef.current.pause();
    }
    setDraft((prev) => ({ ...prev, musicMode: mode }));
  };

  const togglePresetPreview = (mode: 'musicbox' | 'lullaby' | 'warm') => {
    stopTrimPreview();
    if (customAudioRef.current) customAudioRef.current.pause();
    if (playingPreset === mode) {
      sound.stopMelody();
      setPlayingPreset(null);
      return;
    }
    sound.setMuted(false);
    sound.playPreset(mode);
    setPlayingPreset(mode);
    setDraft((prev) => ({ ...prev, musicMode: mode }));
  };

  const handleAudioFile = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    setStepError(null);
    stopAllAudioPreviews();
    setPendingTrim(null);
    setAudioLoading(true);
    try {
      const result = await inspectAudioFile(file);
      if ('ready' in result) {
        setDraft((prev) => ({
          ...prev,
          musicMode: 'custom',
          musicTitle: result.ready.title,
          customAudioMime: result.ready.mime,
          customAudioBase64: result.ready.base64,
        }));
        showToast('Custom song added');
      } else {
        setDraft((prev) => ({ ...prev, musicMode: 'custom' }));
        setPendingTrim(result.needsTrim);
        setTrimStart(0);
      }
    } catch (err) {
      setStepError(err instanceof Error ? err.message : 'Could not load that audio file.');
    } finally {
      setAudioLoading(false);
      if (audioInputRef.current) audioInputRef.current.value = '';
    }
  };

  const toggleTrimPreview = () => {
    if (!pendingTrim) return;
    if (trimPlaying) {
      stopTrimPreview();
      return;
    }
    sound.stopMelody();
    setPlayingPreset(null);
    if (customAudioRef.current) customAudioRef.current.pause();
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const src = ctx.createBufferSource();
      src.buffer = pendingTrim.buffer;
      src.connect(ctx.destination);
      const len = Math.max(1, Math.min(MAX_TRIM_CLIP_SEC, pendingTrim.durationSec - trimStart));
      src.onended = () => {
        setTrimPlaying(false);
        trimSrcRef.current = null;
        if (trimCtxRef.current === ctx) {
          void ctx.close().catch(() => {});
          trimCtxRef.current = null;
        }
      };
      trimCtxRef.current = ctx;
      trimSrcRef.current = src;
      src.start(0, trimStart, len);
      setTrimPlaying(true);
    } catch {
      setStepError('Could not preview this clip in your browser.');
    }
  };

  const handleConfirmTrim = async () => {
    if (!pendingTrim) return;
    setStepError(null);
    stopTrimPreview();
    setTrimRendering(true);
    try {
      const clip = await renderTrimmedClip(pendingTrim, trimStart, MAX_TRIM_CLIP_SEC);
      setDraft((prev) => ({
        ...prev,
        musicMode: 'custom',
        musicTitle: clip.title,
        customAudioMime: clip.mime,
        customAudioBase64: clip.base64,
      }));
      setPendingTrim(null);
      showToast('Custom song clip ready');
    } catch (err) {
      setStepError(err instanceof Error ? err.message : 'Could not trim that audio clip.');
    } finally {
      setTrimRendering(false);
    }
  };

  const handleNext = () => {
    setStepError(null);
    if (step === 1) {
      if (!draft.recipientName.trim()) {
        setStepError('Please enter their name.');
        return;
      }
      if (!draft.senderName.trim()) {
        setStepError('Please enter your name.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else if (step === 3) {
      const filled = draft.balloons.filter((b) => b.trim().length > 0);
      if (filled.length < 1) {
        setStepError('Write at least one reason they are loved.');
        return;
      }
      setStep(4);
    } else if (step === 4) {
      setStep(5);
    } else if (step === 5) {
      if (pendingTrim) {
        setStepError('Tap "Use this clip" to finish trimming your song, or cancel it.');
        return;
      }
      if (draft.musicMode === 'custom' && !draft.customAudioBase64) {
        setStepError('Upload a song file or pick one of the built-in tracks.');
        return;
      }
      stopAllAudioPreviews();
      setStep(6);
    } else if (step === 6) {
      if (!draft.letter.trim()) {
        setStepError('Write a short birthday letter before previewing.');
        return;
      }
      stopAllAudioPreviews();
      setPublishError(null);
      setPreviewing(true);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setStepError(null);
    const remaining = GIFT_LIMITS.PHOTO_MAX_COUNT - draft.photos.length;
    if (remaining <= 0) {
      setStepError(`You can hang up to ${GIFT_LIMITS.PHOTO_MAX_COUNT} photos.`);
      return;
    }

    setUploading(true);
    try {
      const slice = Array.from(files).slice(0, remaining);
      const added: GiftPhoto[] = [];
      for (const file of slice) {
        const dataUrl = await compressImageFile(file);
        added.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          index: draft.photos.length + added.length,
          dataUrl,
          caption: '',
        });
      }
      setDraft((prev) => ({
        ...prev,
        photos: [...prev.photos, ...added].slice(0, GIFT_LIMITS.PHOTO_MAX_COUNT),
      }));
      if (files.length > remaining) {
        showToast(`Added ${remaining} photo${remaining === 1 ? '' : 's'} (limit is 5)`);
      }
    } catch (err) {
      setStepError(err instanceof Error ? err.message : 'Could not add that photo.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handlePublish = async () => {
    setPublishError(null);
    const err = validateDraftForPublish(draft);
    if (err) {
      setPublishError(err);
      return;
    }

    setPublishing(true);
    try {
      const created = await publishBirthdayGift(draft);
      clearDraft();
      setPublishedId(created.id);
      showToast('Your private birthday link is live!');
    } catch (e) {
      if (isQuotaError(e)) {
        setPublishError('Daily cloud database quota reached. Please try again after midnight Pacific.');
      } else if (isNetworkError(e)) {
        setPublishError(
          'Could not reach the server. Please check your internet connection (or any VPN/ad-blocker blocking Firebase) and try again. Your draft is still safe.',
        );
      } else {
        setPublishError('Something went wrong while creating your link. Your draft is still safe.');
      }
    } finally {
      setPublishing(false);
    }
  };

  if (previewing) {
    return (
      <>
        <BirthdayViewer
          data={draft}
          mode="preview"
          onBackToEdit={() => setPreviewing(false)}
          onPublish={handlePublish}
          publishing={publishing}
          publishError={publishError}
        />
        {publishedId && (
          <ShareReadyModal
            giftId={publishedId}
            recipientName={draft.recipientName.trim() || 'them'}
            onClose={() => setPublishedId(null)}
            onOpenLive={() => navigate(`/s/${publishedId}`)}
          />
        )}
      </>
    );
  }

  return (
    <div className="om-dots flex min-h-screen flex-col">
      {/* Compact builder header */}
      <header className="sticky top-0 z-30 border-b border-[#F5DDE5] bg-[#FFF9FB]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[58px] max-w-[720px] items-center justify-between gap-4 px-5">
          <Link to="/" aria-label="OurMoments home" className="shrink-0">
            <BrandMark size="sm" />
          </Link>
          <span className="text-[13px] font-semibold text-[#C2185B] tabular-nums">
            Step {step} of 6
          </span>
          <Link
            to="/"
            className="text-[13.5px] font-medium text-[#666685] transition-colors hover:text-[#1A1A2E]"
          >
            Exit
          </Link>
        </div>
        {/* Progress bar */}
        <div className="h-[3px] w-full bg-[#F5DDE5]">
          <div
            className="h-full bg-[#E91E63] transition-all duration-300"
            style={{ width: `${(step / 6) * 100}%` }}
          />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[600px] flex-1 flex-col justify-center px-5 py-8 sm:py-12">
        <div className="om-paper relative rounded-2xl border border-[#F5DDE5] p-6 sm:p-9">
          <span aria-hidden="true" className="om-tape -rotate-2" />

          {/* STEP 1 */}
          {step === 1 && (
            <div className="om-fade-up">
              <h1 className="font-display text-[30px] leading-tight font-normal text-balance text-[#1A1A2E] sm:text-[36px]">
                Who&apos;s the birthday star?
              </h1>
              <p className="mt-2 text-[15px] text-[#4A4A6A]">
                You&apos;re about to make someone&apos;s day unforgettable.
              </p>

              <div className="mt-6 space-y-5">
                <label className="block">
                  <span className="block text-[12px] font-semibold tracking-wider text-[#4A4A6A] uppercase">
                    Their name
                  </span>
                  <input
                    type="text"
                    value={draft.recipientName}
                    onChange={(e) => updateField('recipientName', e.target.value.slice(0, GIFT_LIMITS.NAME_MAX))}
                    placeholder="e.g. Ananya"
                    maxLength={GIFT_LIMITS.NAME_MAX}
                    className="mt-1.5 w-full rounded-xl border border-[#F0C8D4] bg-[#FFF9FB] px-4 py-3 text-[16px] text-[#1A1A2E] placeholder:text-[#8A8AA3] focus:border-[#E91E63] focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="block text-[12px] font-semibold tracking-wider text-[#4A4A6A] uppercase">
                    Your name
                  </span>
                  <input
                    type="text"
                    value={draft.senderName}
                    onChange={(e) => updateField('senderName', e.target.value.slice(0, GIFT_LIMITS.NAME_MAX))}
                    placeholder="e.g. Rahul"
                    maxLength={GIFT_LIMITS.NAME_MAX}
                    className="mt-1.5 w-full rounded-xl border border-[#F0C8D4] bg-[#FFF9FB] px-4 py-3 text-[16px] text-[#1A1A2E] placeholder:text-[#8A8AA3] focus:border-[#E91E63] focus:bg-white focus:outline-none"
                  />
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="block text-[12px] font-semibold tracking-wider text-[#4A4A6A] uppercase">
                      Turning age <span className="font-normal text-[#666685] lowercase">(optional)</span>
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={draft.turningAge}
                      onChange={(e) =>
                        updateField('turningAge', e.target.value.replace(/\D/g, '').slice(0, 3))
                      }
                      placeholder="e.g. 24"
                      className="mt-1.5 w-full rounded-xl border border-[#F0C8D4] bg-[#FFF9FB] px-4 py-3 text-[16px] text-[#1A1A2E] tabular-nums placeholder:text-[#8A8AA3] focus:border-[#E91E63] focus:bg-white focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-[12px] font-semibold tracking-wider text-[#4A4A6A] uppercase">
                      Their birthday <span className="font-normal text-[#666685] lowercase">(optional)</span>
                    </span>
                    <input
                      type="date"
                      value={draft.birthdayDate}
                      onChange={(e) => updateField('birthdayDate', e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#F0C8D4] bg-[#FFF9FB] px-4 py-3 text-[15px] text-[#1A1A2E] tabular-nums focus:border-[#E91E63] focus:bg-white focus:outline-none"
                    />
                  </label>
                </div>
                <p className="text-[12.5px] text-[#666685]">
                  If they open early, a countdown holds the surprise until 12:00 AM.
                </p>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="om-fade-up">
              <h1 className="font-display text-[30px] leading-tight font-normal text-balance text-[#1A1A2E] sm:text-[36px]">
                Pick their cake
              </h1>
              <p className="mt-2 text-[15px] text-[#4A4A6A]">
                They&apos;ll light it, wish on it, and cut it.
              </p>

              <div className="mt-6 grid gap-3.5 sm:grid-cols-3">
                {CAKES.map((cake) => {
                  const selected = draft.cakeFlavor === cake.id;
                  return (
                    <button
                      key={cake.id}
                      type="button"
                      onClick={() => updateField('cakeFlavor', cake.id)}
                      aria-pressed={selected}
                      className={`flex cursor-pointer flex-col items-center rounded-2xl border-2 px-3 pt-4 pb-5 text-center transition-all ${
                        selected
                          ? 'border-[#E91E63] bg-[#FFF5F7] shadow-sm'
                          : 'border-[#F5DDE5] bg-white hover:border-[#FFD1DC]'
                      }`}
                    >
                      <div className="flex h-[130px] items-center justify-center overflow-hidden">
                        <CakeIllustration flavor={cake.id} lit={selected} size="sm" />
                      </div>
                      <span className="mt-2 font-sans text-[15px] font-semibold text-[#1A1A2E]">
                        {cake.name}
                      </span>
                      <span className="mt-0.5 text-[12px] text-[#666685]">{cake.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="om-fade-up">
              <h1 className="font-display text-[30px] leading-tight font-normal text-balance text-[#1A1A2E] sm:text-[36px]">
                Fill the balloons
              </h1>
              <p className="mt-2 text-[15px] text-[#4A4A6A]">
                Each balloon hides one reason they&apos;re loved. They&apos;ll pop them one by one.
              </p>

              <div className="mt-6 space-y-3">
                {draft.balloons.map((val, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-5 shrink-0 text-center font-display text-[15px] text-[#E91E63] tabular-nums">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => {
                        const next = [...draft.balloons];
                        next[idx] = e.target.value.slice(0, GIFT_LIMITS.BALLOON_MAX_LEN);
                        updateField('balloons', next);
                      }}
                      placeholder="Write a sweet reason…"
                      maxLength={GIFT_LIMITS.BALLOON_MAX_LEN}
                      aria-label={`Balloon reason ${idx + 1}`}
                      className="w-full rounded-xl border border-[#F0C8D4] bg-[#FFF9FB] px-3.5 py-2.5 text-[15px] text-[#1A1A2E] placeholder:text-[#8A8AA3] focus:border-[#E91E63] focus:bg-white focus:outline-none"
                    />
                    {draft.balloons.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateField(
                            'balloons',
                            draft.balloons.filter((_, i) => i !== idx),
                          )
                        }
                        aria-label={`Remove balloon ${idx + 1}`}
                        className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#666685] hover:bg-[#FFF5F7] hover:text-[#C2185B]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {draft.balloons.length < GIFT_LIMITS.BALLOON_MAX_COUNT && (
                <button
                  type="button"
                  onClick={() => updateField('balloons', [...draft.balloons, ''])}
                  className="mt-3 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-[14px] font-semibold text-[#C2185B] hover:underline"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add another balloon</span>
                </button>
              )}

              <div className="mt-6 border-t border-[#F5DDE5] pt-4">
                <p className="text-[11px] font-semibold tracking-[0.14em] text-[#666685] uppercase">
                  Need a spark? Tap to use
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {BALLOON_SPARKS.map((spark) => (
                    <button
                      key={spark}
                      type="button"
                      onClick={() => {
                        const emptyIdx = draft.balloons.findIndex((b) => b.trim() === '');
                        if (emptyIdx !== -1) {
                          const next = [...draft.balloons];
                          next[emptyIdx] = spark;
                          updateField('balloons', next);
                        } else if (draft.balloons.length < GIFT_LIMITS.BALLOON_MAX_COUNT) {
                          updateField('balloons', [...draft.balloons, spark]);
                        } else {
                          showToast('All 6 balloons are filled — edit or remove one first');
                        }
                      }}
                      className="cursor-pointer rounded-lg border border-[#FFD1DC] bg-[#FFF9FB] px-3 py-1.5 text-left text-[12.5px] font-medium text-[#4A4A6A] transition-colors hover:bg-[#FFF5F7] hover:text-[#C2185B]"
                    >
                      + {spark}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <div className="om-fade-up">
              <h1 className="font-display text-[30px] leading-tight font-normal text-balance text-[#1A1A2E] sm:text-[36px]">
                Hang up some memories
              </h1>
              <p className="mt-2 text-[15px] text-[#4A4A6A]">
                Up to 5 photos, shown as a swipeable Polaroid carousel. Add a personal caption under
                each photo.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => void handleAddFiles(e.target.files)}
                className="sr-only"
                id="bday-photo-input"
              />

              {draft.photos.length < GIFT_LIMITS.PHOTO_MAX_COUNT && (
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    void handleAddFiles(e.dataTransfer.files);
                  }}
                  className="mt-6 flex w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#F0B5C7] bg-[#FFF9FB] px-4 py-8 text-center transition-colors hover:border-[#E91E63] hover:bg-[#FFF5F7] disabled:opacity-60"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-7 w-7 animate-spin text-[#E91E63]" aria-hidden="true" />
                      <span className="mt-2 text-[14px] font-semibold text-[#1A1A2E]">
                        Preparing photos…
                      </span>
                    </>
                  ) : (
                    <>
                      <ImagePlus className="h-7 w-7 text-[#E91E63]" aria-hidden="true" />
                      <span className="mt-2 text-[15px] font-semibold text-[#1A1A2E]">
                        Tap to add photos
                      </span>
                      <span className="mt-0.5 text-[12.5px] text-[#666685]">
                        JPG or PNG · up to {GIFT_LIMITS.PHOTO_MAX_COUNT - draft.photos.length} left
                      </span>
                    </>
                  )}
                </button>
              )}

              {draft.photos.length > 0 && (
                <>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    {draft.photos.map((photo, idx) => {
                      const movePhoto = (dir: -1 | 1) => {
                        const target = idx + dir;
                        if (target < 0 || target >= draft.photos.length) return;
                        const next = [...draft.photos];
                        const [item] = next.splice(idx, 1);
                        next.splice(target, 0, item);
                        updateField(
                          'photos',
                          next.map((p, i) => ({ ...p, index: i })),
                        );
                        setFocusedPhotoIdx(target);
                      };

                      return (
                        <div
                          key={photo.id}
                          className="rounded-xl border border-[#F5DDE5] bg-white p-3 shadow-xs"
                        >
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <span className="text-[11.5px] font-semibold tracking-wider text-[#666685] uppercase tabular-nums">
                              Photo {idx + 1}
                            </span>
                            <div className="flex items-center gap-1">
                              {draft.photos.length > 1 && (
                                <>
                                  <button
                                    type="button"
                                    disabled={idx === 0}
                                    onClick={() => movePhoto(-1)}
                                    aria-label={`Move photo ${idx + 1} earlier`}
                                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#666685] hover:bg-[#FFF5F7] hover:text-[#1A1A2E] disabled:cursor-not-allowed disabled:opacity-30"
                                  >
                                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={idx === draft.photos.length - 1}
                                    onClick={() => movePhoto(1)}
                                    aria-label={`Move photo ${idx + 1} later`}
                                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#666685] hover:bg-[#FFF5F7] hover:text-[#1A1A2E] disabled:cursor-not-allowed disabled:opacity-30"
                                  >
                                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  const next = draft.photos
                                    .filter((_, i) => i !== idx)
                                    .map((p, i) => ({ ...p, index: i }));
                                  updateField('photos', next);
                                  setFocusedPhotoIdx((cur) =>
                                    cur === null ? null : cur === idx ? null : cur > idx ? cur - 1 : cur,
                                  );
                                }}
                                aria-label={`Remove photo ${idx + 1}`}
                                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#666685] hover:bg-[#FFF5F7] hover:text-[#C2185B]"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          <div className="aspect-[4/3] overflow-hidden rounded-lg bg-[#FFF5F7]">
                            <img
                              src={photo.dataUrl}
                              alt={photo.caption || `Uploaded memory ${idx + 1}`}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          </div>

                          <div className="mt-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <label
                                htmlFor={`photo-caption-${photo.id}`}
                                className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#4A4A6A]"
                              >
                                <PencilLine className="h-3 w-3 text-[#C2185B]" aria-hidden="true" />
                                <span>Caption</span>
                              </label>
                              <span className="text-[11px] text-[#666685] tabular-nums">
                                {photo.caption.length}/{GIFT_LIMITS.PHOTO_CAPTION_MAX}
                              </span>
                            </div>
                            <input
                              id={`photo-caption-${photo.id}`}
                              type="text"
                              value={photo.caption}
                              onFocus={() => setFocusedPhotoIdx(idx)}
                              onChange={(e) => {
                                const next = [...draft.photos];
                                next[idx] = {
                                  ...next[idx],
                                  caption: e.target.value.slice(0, GIFT_LIMITS.PHOTO_CAPTION_MAX),
                                };
                                updateField('photos', next);
                              }}
                              placeholder="e.g. Goa, 2023 — best sunset"
                              maxLength={GIFT_LIMITS.PHOTO_CAPTION_MAX}
                              className="mt-1 w-full rounded-lg border border-[#F0C8D4] bg-[#FFF9FB] px-2.5 py-2 font-hand text-[14px] text-[#1A1A2E] placeholder:text-[#8A8AA3] focus:border-[#E91E63] focus:bg-white focus:outline-none"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-5 border-t border-[#F5DDE5] pt-4">
                    <p className="text-[11px] font-semibold tracking-[0.14em] text-[#666685] uppercase">
                      Caption ideas · tap to add
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {CAPTION_SPARKS.map((spark) => (
                        <button
                          key={spark}
                          type="button"
                          onClick={() => {
                            const targetIdx =
                              focusedPhotoIdx !== null && focusedPhotoIdx < draft.photos.length
                                ? focusedPhotoIdx
                                : draft.photos.findIndex((p) => p.caption.trim() === '');
                            if (targetIdx === -1) {
                              showToast('Tap any photo caption box first to replace it');
                              return;
                            }
                            const next = [...draft.photos];
                            next[targetIdx] = {
                              ...next[targetIdx],
                              caption: spark.slice(0, GIFT_LIMITS.PHOTO_CAPTION_MAX),
                            };
                            updateField('photos', next);
                            setFocusedPhotoIdx(targetIdx);
                          }}
                          className="cursor-pointer rounded-lg border border-[#FFD1DC] bg-[#FFF9FB] px-3 py-1.5 text-[12.5px] font-medium text-[#4A4A6A] transition-colors hover:bg-[#FFF5F7] hover:text-[#C2185B]"
                        >
                          + {spark}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* STEP 5: Background music */}
          {step === 5 && (
            <div className="om-fade-up">
              <h1 className="font-display text-[30px] leading-tight font-normal text-balance text-[#1A1A2E] sm:text-[36px]">
                Set the background music
              </h1>
              <p className="mt-2 text-[15px] text-[#4A4A6A]">
                Starts playing softly when they unwrap the gift — pick a built-in melody or add
                their favourite song.
              </p>

              <input
                ref={audioInputRef}
                type="file"
                accept="audio/*,.mp3,.m4a,.wav,.ogg,.webm,.aac"
                onChange={(e) => void handleAudioFile(e.target.files)}
                className="sr-only"
                id="bday-audio-input"
              />

              <div className="mt-6 space-y-2.5">
                {MUSIC_PRESETS.map((preset) => {
                  const selected = draft.musicMode === preset.id;
                  const isPlaying = playingPreset === preset.id;
                  return (
                    <div
                      key={preset.id}
                      className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-2.5 py-2 transition-all ${
                        selected
                          ? 'border-[#E91E63] bg-[#FFF5F7]'
                          : 'border-[#F5DDE5] bg-white hover:border-[#FFD1DC]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => selectMusicMode(preset.id)}
                        aria-pressed={selected}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-xl px-1.5 py-1.5 text-left"
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            selected ? 'bg-[#E91E63] text-white' : 'bg-[#FFF5F7] text-[#C2185B]'
                          }`}
                        >
                          <Music className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[14.5px] font-semibold text-[#1A1A2E]">
                            {preset.name}
                          </span>
                          <span className="block text-[12.5px] text-[#666685]">{preset.desc}</span>
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePresetPreview(preset.id)}
                        aria-label={isPlaying ? `Stop ${preset.name}` : `Preview ${preset.name}`}
                        className={`inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-colors ${
                          isPlaying
                            ? 'border-[#E91E63] bg-[#E91E63] text-white'
                            : 'border-[#F0C8D4] bg-white text-[#1A1A2E] hover:border-[#E91E63] hover:text-[#C2185B]'
                        }`}
                      >
                        {isPlaying ? (
                          <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        ) : (
                          <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  );
                })}

                {/* Custom song option */}
                <div
                  className={`rounded-2xl border-2 px-4 py-3.5 transition-all ${
                    draft.musicMode === 'custom'
                      ? 'border-[#E91E63] bg-[#FFF5F7]'
                      : 'border-[#F5DDE5] bg-white hover:border-[#FFD1DC]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      selectMusicMode('custom');
                      if (!draft.customAudioBase64 && !pendingTrim && !audioLoading) {
                        audioInputRef.current?.click();
                      }
                    }}
                    aria-pressed={draft.musicMode === 'custom'}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          draft.musicMode === 'custom'
                            ? 'bg-[#E91E63] text-white'
                            : 'bg-[#FFF5F7] text-[#C2185B]'
                        }`}
                      >
                        <Upload className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[14.5px] font-semibold text-[#1A1A2E]">
                          Upload your own song
                        </p>
                        <p className="text-[12.5px] text-[#666685]">
                          MP3, M4A, WAV, OGG or WebM · up to 20 MB
                        </p>
                      </div>
                    </div>
                  </button>

                  {draft.musicMode === 'custom' && (
                    <div className="mt-3.5 border-t border-[#F0C8D4] pt-3.5">
                      {audioLoading && (
                        <div className="flex items-center justify-center gap-2 py-5 text-[14px] font-medium text-[#1A1A2E]">
                          <Loader2 className="h-5 w-5 animate-spin text-[#E91E63]" aria-hidden="true" />
                          <span>Reading your song…</span>
                        </div>
                      )}

                      {!audioLoading && pendingTrim && (
                        <div className="rounded-xl border border-[#F0C8D4] bg-white p-4">
                          <div className="flex items-start gap-2.5">
                            <Scissors className="mt-0.5 h-4 w-4 shrink-0 text-[#C2185B]" aria-hidden="true" />
                            <div className="min-w-0">
                              <p className="truncate text-[14px] font-semibold text-[#1A1A2E]">
                                {pendingTrim.title}
                              </p>
                              <p className="mt-0.5 text-[12.5px] leading-snug text-[#4A4A6A]">
                                {pendingTrim.durationSec > MAX_TRIM_CLIP_SEC
                                  ? `Pick the ${MAX_TRIM_CLIP_SEC}-second part you want to loop softly inside the gift.`
                                  : 'This clip will be prepared as a seamless loop so the link opens fast.'}
                              </p>
                            </div>
                          </div>

                          {pendingTrim.durationSec > MAX_TRIM_CLIP_SEC && (
                            <div className="mt-4">
                              <div className="flex items-center justify-between text-[12px] font-semibold text-[#4A4A6A] tabular-nums">
                                <span>
                                  {formatSeconds(trimStart)} –{' '}
                                  {formatSeconds(
                                    Math.min(pendingTrim.durationSec, trimStart + MAX_TRIM_CLIP_SEC),
                                  )}
                                </span>
                                <span className="font-normal text-[#666685]">
                                  of {formatSeconds(pendingTrim.durationSec)}
                                </span>
                              </div>
                              <input
                                type="range"
                                min={0}
                                max={Math.max(0, Math.ceil(pendingTrim.durationSec - MAX_TRIM_CLIP_SEC))}
                                step={1}
                                value={trimStart}
                                aria-label="Clip start time in seconds"
                                onChange={(e) => {
                                  stopTrimPreview();
                                  setTrimStart(Number(e.target.value));
                                }}
                                className="mt-2 w-full accent-[#E91E63]"
                              />
                            </div>
                          )}

                          <div className="mt-4 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={toggleTrimPreview}
                              disabled={trimRendering}
                              className="om-btn-ghost !min-h-[38px] !px-3.5 !text-[13px]"
                            >
                              {trimPlaying ? (
                                <>
                                  <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                                  <span>Stop preview</span>
                                </>
                              ) : (
                                <>
                                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                                  <span>Preview clip</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleConfirmTrim()}
                              disabled={trimRendering}
                              className="om-btn !min-h-[38px] !px-4 !text-[13px]"
                            >
                              {trimRendering ? (
                                <>
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                  <span>Preparing clip…</span>
                                </>
                              ) : (
                                <span>Use this clip</span>
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={trimRendering}
                              onClick={() => {
                                stopTrimPreview();
                                setPendingTrim(null);
                              }}
                              className="ml-auto inline-flex min-h-[38px] cursor-pointer items-center px-2 text-[13px] font-medium text-[#666685] hover:text-[#1A1A2E]"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}

                      {!audioLoading && !pendingTrim && draft.customAudioBase64 && (
                        <div className="rounded-xl border border-[#F0C8D4] bg-white p-3.5">
                          <label className="block">
                            <span className="block text-[11px] font-semibold tracking-wider text-[#666685] uppercase">
                              Song title
                            </span>
                            <input
                              type="text"
                              value={draft.musicTitle}
                              onChange={(e) =>
                                updateField(
                                  'musicTitle',
                                  e.target.value.slice(0, GIFT_LIMITS.MUSIC_TITLE_MAX),
                                )
                              }
                              maxLength={GIFT_LIMITS.MUSIC_TITLE_MAX}
                              placeholder="e.g. Our song"
                              className="mt-1 w-full rounded-lg border border-[#F0C8D4] bg-[#FFF9FB] px-3 py-2 text-[14px] text-[#1A1A2E] focus:border-[#E91E63] focus:bg-white focus:outline-none"
                            />
                          </label>
                          {customPreviewUrl && (
                            <audio
                              ref={customAudioRef}
                              controls
                              loop
                              src={customPreviewUrl}
                              onPlay={() => {
                                sound.stopMelody();
                                setPlayingPreset(null);
                                stopTrimPreview();
                              }}
                              className="mt-3 h-10 w-full"
                            />
                          )}
                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => audioInputRef.current?.click()}
                              className="inline-flex min-h-[36px] cursor-pointer items-center text-[13px] font-semibold text-[#C2185B] hover:underline"
                            >
                              Change song
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (customAudioRef.current) customAudioRef.current.pause();
                                setDraft((prev) => ({
                                  ...prev,
                                  musicTitle: '',
                                  customAudioMime: '',
                                  customAudioBase64: '',
                                }));
                              }}
                              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 text-[13px] font-medium text-[#666685] hover:text-[#C2185B]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {!audioLoading && !pendingTrim && !draft.customAudioBase64 && (
                        <button
                          type="button"
                          onClick={() => audioInputRef.current?.click()}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            void handleAudioFile(e.dataTransfer.files);
                          }}
                          className="flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#F0B5C7] bg-white px-4 py-6 text-center transition-colors hover:border-[#E91E63]"
                        >
                          <Upload className="h-6 w-6 text-[#E91E63]" aria-hidden="true" />
                          <span className="mt-2 text-[14px] font-semibold text-[#1A1A2E]">
                            Tap to choose an audio file
                          </span>
                          <span className="mt-0.5 text-[12px] text-[#666685]">
                            Files under 1.1 MB stay full quality; longer songs let you pick a 30s
                            loop.
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* No music option */}
                <button
                  type="button"
                  onClick={() => selectMusicMode('none')}
                  aria-pressed={draft.musicMode === 'none'}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-all ${
                    draft.musicMode === 'none'
                      ? 'border-[#E91E63] bg-[#FFF5F7]'
                      : 'border-[#F5DDE5] bg-white hover:border-[#FFD1DC]'
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      draft.musicMode === 'none'
                        ? 'bg-[#E91E63] text-white'
                        : 'bg-[#FFF5F7] text-[#666685]'
                    }`}
                  >
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[14.5px] font-semibold text-[#1A1A2E]">
                      No background music
                    </p>
                    <p className="text-[12.5px] text-[#666685]">Keep only gentle tap sounds</p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* STEP 6: Letter */}
          {step === 6 && (
            <div className="om-fade-up">
              <h1 className="font-display text-[30px] leading-tight font-normal text-balance text-[#1A1A2E] sm:text-[36px]">
                Write your birthday letter
              </h1>
              <p className="mt-2 text-[15px] text-[#4A4A6A]">
                This is the part they&apos;ll read twice — and remember forever.
              </p>

              <div className="mt-6">
                <label htmlFor="bday-letter" className="sr-only">
                  Birthday letter
                </label>
                <textarea
                  id="bday-letter"
                  rows={6}
                  value={draft.letter}
                  onChange={(e) =>
                    updateField('letter', e.target.value.slice(0, GIFT_LIMITS.LETTER_MAX))
                  }
                  maxLength={GIFT_LIMITS.LETTER_MAX}
                  placeholder={`Dear ${draft.recipientName.trim() || 'Ananya'}, …`}
                  className="w-full resize-none rounded-2xl border border-[#F0C8D4] bg-[#FFF9FB] p-4 font-hand text-[15.5px] leading-relaxed text-[#1A1A2E] placeholder:text-[#8A8AA3] focus:border-[#E91E63] focus:bg-white focus:outline-none"
                />
                <div className="mt-1.5 text-right text-[12.5px] text-[#666685] tabular-nums">
                  {draft.letter.length} / {GIFT_LIMITS.LETTER_MAX}
                </div>
              </div>

              <div className="mt-5 border-t border-[#F5DDE5] pt-4">
                <p className="text-[11px] font-semibold tracking-[0.14em] text-[#666685] uppercase">
                  Need a spark? Tap to use
                </p>
                <div className="mt-2.5 grid gap-2">
                  {LETTER_SPARKS.map((spark, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => updateField('letter', spark.slice(0, GIFT_LIMITS.LETTER_MAX))}
                      className="cursor-pointer rounded-xl border border-[#FFD1DC] bg-[#FFF9FB] px-3.5 py-2.5 text-left text-[13px] leading-snug text-[#4A4A6A] transition-colors hover:bg-[#FFF5F7] hover:text-[#1A1A2E]"
                    >
                      &ldquo;{spark.slice(0, 118)}…&rdquo;
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Validation error */}
          {stepError && (
            <div
              role="alert"
              className="mt-5 flex items-center gap-2 rounded-xl border border-[#E91E63]/30 bg-[#FFF0F5] px-3.5 py-2.5 text-[13.5px] font-medium text-[#C2185B]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{stepError}</span>
            </div>
          )}

          {/* Navigation footer inside card */}
          <div className="mt-7 flex items-center justify-between gap-3 border-t border-[#F5DDE5] pt-5">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setStepError(null);
                  stopAllAudioPreviews();
                  setStep((s) => (s - 1) as BuilderStep);
                }}
                aria-label="Previous step"
                className="om-btn-ghost !px-4"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              {step === 4 && draft.photos.length === 0 && (
                <button
                  type="button"
                  onClick={() => setStep(5)}
                  className="inline-flex min-h-[44px] cursor-pointer items-center px-3 text-[13.5px] font-medium text-[#666685] hover:text-[#1A1A2E]"
                >
                  Skip photos for now
                </button>
              )}
              <button
                type="button"
                onClick={handleNext}
                disabled={uploading || audioLoading || trimRendering}
                className="om-btn"
              >
                {step === 1 ? "Let's begin" : step === 6 ? 'Bake the magic' : 'Continue'}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
