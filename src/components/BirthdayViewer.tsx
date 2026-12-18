import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Gift,
  Link2,
  Loader2,
  Music,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { base64ToBlobUrl } from '../lib/audio';
import { BirthdayDraft } from '../lib/types';
import { BirthdaySkyAnimation } from './BirthdaySkyAnimation';
import { CakeIllustration } from './CakeIllustration';
import { fireConfetti } from '../lib/confetti';
import { sound } from '../lib/sound';
import { Link } from '../lib/router';

type Scene =
  | 'crafting'
  | 'countdown'
  | 'cover'
  | 'bow'
  | 'reveal'
  | 'cake'
  | 'balloons'
  | 'memories'
  | 'letter'
  | 'finale';

interface BirthdayViewerProps {
  data: BirthdayDraft;
  mode: 'preview' | 'live';
  onBackToEdit?: () => void;
  onPublish?: () => void;
  publishing?: boolean;
  publishError?: string | null;
}

const BALLOON_COLORS = ['#E91E63', '#FF6B6B', '#FFD93D', '#A78BFA', '#4ECDC4', '#FF9EBB'];

function getCarouselOffset(index: number, active: number, count: number): number {
  if (count <= 1) return 0;
  if (count === 2) return index - active;
  let diff = index - active;
  if (diff > count / 2) diff -= count;
  if (diff < -count / 2) diff += count;
  return diff;
}

function getMidnightTargetMs(dateStr: string): number | null {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const target = new Date(y, m - 1, d, 0, 0, 0, 0).getTime();
  return Number.isFinite(target) ? target : null;
}

export function BirthdayViewer({
  data,
  mode,
  onBackToEdit,
  onPublish,
  publishing = false,
  publishError = null,
}: BirthdayViewerProps) {
  const recipient = data.recipientName.trim() || 'Ananya';
  const sender = data.senderName.trim() || 'Someone who loves you';
  const balloons = useMemo(
    () =>
      data.balloons
        .map((b) => b.trim())
        .filter((b) => b.length > 0),
    [data.balloons],
  );
  const photos = data.photos || [];

  const targetMs = useMemo(() => getMidnightTargetMs(data.birthdayDate), [data.birthdayDate]);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const isFutureBirthday = Boolean(targetMs && targetMs > nowMs);

  const [scene, setScene] = useState<Scene>('crafting');
  const [muted, setMuted] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [customAudioUrl, setCustomAudioUrl] = useState('');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const musicStartedRef = useRef(false);

  const rawMusicMode = data.musicMode || 'musicbox';
  const effectiveMusicMode =
    rawMusicMode === 'custom' && !data.customAudioBase64 ? 'musicbox' : rawMusicMode;

  // Interactive bow state
  const [bowPull, setBowPull] = useState(0);
  const [bowOpened, setBowOpened] = useState(false);
  const bowDragStartY = useRef<number | null>(null);

  // Cake ritual state
  const [cakeStage, setCakeStage] = useState<'unlit' | 'lit' | 'blown' | 'sliced'>('unlit');

  // Balloon state
  const [popped, setPopped] = useState<Set<number>>(() => new Set());
  const [activeNote, setActiveNote] = useState<string | null>(null);

  // Memory lane carousel state
  const [photoIdx, setPhotoIdx] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [autoPlayPhotos, setAutoPlayPhotos] = useState(false);
  const swipeStartX = useRef<number | null>(null);
  const swipeMoved = useRef(false);

  // Letter envelope state
  const [envelopeOpen, setEnvelopeOpen] = useState(false);

  // Crafting intro
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = window.setTimeout(() => {
      const next: Scene = targetMs && targetMs > Date.now() ? 'countdown' : 'cover';
      setScene(next);
    }, reduced ? 120 : 1050);
    return () => window.clearTimeout(t);
  }, [targetMs]);

  // Countdown tick
  useEffect(() => {
    if (scene !== 'countdown' || !isFutureBirthday) return;
    const id = window.setInterval(() => {
      const cur = Date.now();
      setNowMs(cur);
      if (targetMs && cur >= targetMs) {
        setScene('cover');
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [scene, isFutureBirthday, targetMs]);

  // Twin side confetti bursts when entering the Happy Birthday reveal
  useEffect(() => {
    if (scene !== 'reveal') return;
    const t1 = window.setTimeout(() => fireConfetti(42, 0.42, 0.2), 160);
    const t2 = window.setTimeout(() => fireConfetti(42, 0.36, 0.8), 340);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [scene]);

  // Keyboard & optional auto-play for the photo carousel
  const goPrevPhoto = useCallback(() => {
    if (photos.length <= 1) return;
    setPhotoIdx((i) => (photos.length === 2 ? Math.max(0, i - 1) : (i - 1 + photos.length) % photos.length));
  }, [photos.length]);

  const goNextPhoto = useCallback(() => {
    if (photos.length <= 1) return;
    setPhotoIdx((i) => (photos.length === 2 ? Math.min(1, i + 1) : (i + 1) % photos.length));
  }, [photos.length]);

  useEffect(() => {
    if (scene !== 'memories' || photos.length <= 1) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setAutoPlayPhotos(false);
        goPrevPhoto();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setAutoPlayPhotos(false);
        goNextPhoto();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [scene, photos.length, goPrevPhoto, goNextPhoto]);

  useEffect(() => {
    if (scene !== 'memories' || !autoPlayPhotos || isDragging || photos.length <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      setPhotoIdx((i) => (i + 1) % photos.length);
    }, 4000);
    return () => window.clearInterval(id);
  }, [scene, autoPlayPhotos, isDragging, photos.length]);

  // Prepare and revoke Blob URL for custom background audio
  useEffect(() => {
    if (rawMusicMode !== 'custom' || !data.customAudioBase64) {
      setCustomAudioUrl('');
      return;
    }
    try {
      const url = base64ToBlobUrl(data.customAudioBase64, data.customAudioMime);
      setCustomAudioUrl(url);
      return () => URL.revokeObjectURL(url);
    } catch {
      setCustomAudioUrl('');
      return undefined;
    }
  }, [rawMusicMode, data.customAudioBase64, data.customAudioMime]);

  const clearFade = useCallback(() => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  const stopMusic = useCallback(
    (resetPosition = false) => {
      clearFade();
      sound.stopMelody();
      const el = audioRef.current;
      if (el) {
        el.pause();
        if (resetPosition) {
          try {
            el.currentTime = 0;
          } catch {
            // ignore
          }
        }
      }
    },
    [clearFade],
  );

  const startMusic = useCallback(() => {
    if (effectiveMusicMode === 'none') return;
    if (effectiveMusicMode === 'custom') {
      const el = audioRef.current;
      if (!el || !customAudioUrl) return;
      sound.stopMelody();
      clearFade();
      el.loop = true;
      el.volume = 0.02;
      const playPromise = el.play();
      const runFade = () => {
        setAutoplayBlocked(false);
        const targetVol = 0.72;
        const steps = 20;
        let tick = 0;
        clearFade();
        fadeTimerRef.current = window.setInterval(() => {
          tick += 1;
          const nextVol = Math.min(targetVol, 0.02 + ((targetVol - 0.02) * tick) / steps);
          if (audioRef.current) audioRef.current.volume = nextVol;
          if (tick >= steps) clearFade();
        }, 50);
      };
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(runFade).catch(() => {
          setAutoplayBlocked(true);
          setMuted(true);
          sound.setMuted(true);
        });
      } else {
        runFade();
      }
    } else {
      if (audioRef.current) audioRef.current.pause();
      sound.playPreset(effectiveMusicMode);
    }
  }, [effectiveMusicMode, customAudioUrl, clearFade]);

  // Clean up sound on unmount only so toggling mute never races with playback
  useEffect(() => {
    sound.setMuted(false);
    return () => {
      stopMusic(true);
    };
  }, [stopMusic]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    sound.setMuted(next);
    if (next) {
      stopMusic(false);
    } else {
      setAutoplayBlocked(false);
      if (musicStartedRef.current) {
        startMusic();
      }
    }
  };

  const resetReplay = useCallback(() => {
    stopMusic(true);
    musicStartedRef.current = false;
    setAutoplayBlocked(false);
    setBowPull(0);
    setBowOpened(false);
    setCakeStage('unlit');
    setPopped(new Set());
    setActiveNote(null);
    setPhotoIdx(0);
    setDragX(0);
    setIsDragging(false);
    setAutoPlayPhotos(false);
    setEnvelopeOpen(false);
    setScene('cover');
  }, [stopMusic]);

  const handleUnwrap = () => {
    musicStartedRef.current = true;
    if (!muted) {
      sound.playSparkle();
      startMusic();
    }
    setScene('bow');
  };

  const openBow = useCallback(() => {
    if (bowOpened) return;
    setBowOpened(true);
    setBowPull(96);
    sound.playPop();
    fireConfetti(70, 0.42);
    window.setTimeout(() => setScene('reveal'), 680);
  }, [bowOpened]);

  const onBowPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (bowOpened) return;
    bowDragStartY.current = e.clientY;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const onBowPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (bowDragStartY.current === null || bowOpened) return;
    const dy = Math.max(0, Math.min(110, e.clientY - bowDragStartY.current));
    setBowPull(dy);
  };

  const onBowPointerUp = () => {
    if (bowDragStartY.current === null || bowOpened) return;
    bowDragStartY.current = null;
    if (bowPull >= 46) {
      openBow();
    } else {
      // Gentle tap also unwraps for accessibility/ease
      openBow();
    }
  };

  const handleCakeTap = () => {
    if (cakeStage === 'unlit') {
      setCakeStage('lit');
      sound.playSparkle();
    } else if (cakeStage === 'lit') {
      setCakeStage('blown');
      sound.playBlow();
    } else if (cakeStage === 'blown') {
      setCakeStage('sliced');
      sound.playSparkle();
      fireConfetti(55, 0.52);
    }
  };

  const handlePopBalloon = (idx: number) => {
    if (popped.has(idx)) return;
    const next = new Set(popped);
    next.add(idx);
    setPopped(next);
    setActiveNote(balloons[idx]);
    sound.playPop();
    if (next.size === balloons.length) {
      fireConfetti(42, 0.48);
    }
  };

  const remainingMs = targetMs ? Math.max(0, targetMs - nowMs) : 0;
  const totalSec = Math.floor(remainingMs / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');

  const isDarkScene =
    scene === 'crafting' ||
    scene === 'countdown' ||
    scene === 'cover' ||
    scene === 'reveal' ||
    scene === 'memories' ||
    scene === 'finale';

  return (
    <div
      className={`relative flex min-h-screen flex-col overflow-hidden transition-colors duration-700 ${
        isDarkScene
          ? 'bg-gradient-to-b from-[#1A1A2E] via-[#2A1B3D] to-[#4A1C40] text-white'
          : 'bg-gradient-to-b from-[#FFF9FB] via-[#FFF5F7] to-[#FFE6EE] text-[#1A1A2E]'
      }`}
    >
      {customAudioUrl && (
        <audio ref={audioRef} src={customAudioUrl} loop preload="auto" className="hidden" aria-hidden="true" />
      )}
      {/* Subtle twinkling stars on night scenes */}
      {isDarkScene && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              'radial-gradient(#FFD93D 1.1px, transparent 1.3px), radial-gradient(#FFD1DC 1px, transparent 1.3px)',
            backgroundSize: '64px 64px',
            backgroundPosition: '12px 18px, 44px 48px',
          }}
        />
      )}

      {/* Celebratory fireworks, rising balloons & bunting on Happy Birthday scenes */}
      {scene === 'reveal' && <BirthdaySkyAnimation intensity="reveal" showBunting />}
      {scene === 'finale' && <BirthdaySkyAnimation intensity="finale" />}

      {/* Top utility bar */}
      <header className="relative z-20 flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          {mode === 'preview' && onBackToEdit ? (
            <button
              type="button"
              onClick={() => {
                stopMusic(true);
                onBackToEdit();
              }}
              className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg px-3 text-[13.5px] font-semibold transition-colors ${
                isDarkScene
                  ? 'bg-white/10 text-white hover:bg-white/20'
                  : 'bg-white/85 text-[#1A1A2E] shadow-xs hover:bg-white'
              }`}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back</span>
            </button>
          ) : (
            <Link
              to="/"
              className={`text-[15px] font-bold tracking-tight ${
                isDarkScene ? 'text-white/90 hover:text-white' : 'text-[#1A1A2E]'
              }`}
            >
              Our<span className="text-[#E91E63]">Moments</span>
            </Link>
          )}
          {mode === 'preview' && (
            <span
              className={`text-[11px] font-semibold tracking-[0.14em] uppercase ${
                isDarkScene ? 'text-[#FFD1DC]' : 'text-[#C2185B]'
              }`}
            >
              Preview mode
            </span>
          )}
        </div>

        <div className="flex min-w-0 items-center gap-2.5">
          {autoplayBlocked && scene !== 'crafting' && scene !== 'cover' && scene !== 'countdown' ? (
            <span
              className={`truncate text-[12px] font-medium ${
                isDarkScene ? 'text-[#FFD1DC]' : 'text-[#C2185B]'
              }`}
            >
              Tap for sound
            </span>
          ) : (
            effectiveMusicMode === 'custom' &&
            data.musicTitle.trim() &&
            scene !== 'crafting' && (
              <span
                className={`flex max-w-[140px] items-center gap-1.5 text-[12px] font-medium sm:max-w-[200px] ${
                  isDarkScene ? 'text-white/80' : 'text-[#4A4A6A]'
                }`}
              >
                <Music className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{data.musicTitle.trim()}</span>
              </span>
            )
          )}
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Turn sound on' : 'Mute sound'}
            aria-pressed={!muted}
            className={`inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors ${
              isDarkScene
                ? 'bg-white/10 text-white hover:bg-white/20'
                : 'bg-white/85 text-[#1A1A2E] shadow-xs hover:bg-white'
            }`}
          >
            {muted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Main stage */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 py-8 text-center">
        {/* 1. Crafting */}
        {scene === 'crafting' && (
          <div className="om-fade-up flex flex-col items-center">
            <CakeIllustration flavor={data.cakeFlavor} lit size="sm" />
            <p className="mt-6 font-display text-[26px] text-white">Crafting the surprise…</p>
            <Loader2 className="mt-4 h-5 w-5 animate-spin text-[#FFD1DC]" aria-hidden="true" />
          </div>
        )}

        {/* 2. Midnight Countdown */}
        {scene === 'countdown' && (
          <div className="om-fade-up max-w-md">
            <p className="font-hand text-[16px] text-[#FFD1DC]">For {recipient}</p>
            <h1 className="mt-2 font-display text-[34px] leading-tight text-balance text-white sm:text-[42px]">
              The surprise unlocks at midnight
            </h1>
            <p className="mt-3 text-[15.5px] text-white/80">
              Some things are worth the wait. This is one of them.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-3 tabular-nums">
              {[
                { val: pad(hours), label: 'Hours' },
                { val: pad(minutes), label: 'Minutes' },
                { val: pad(seconds), label: 'Seconds' },
              ].map((u) => (
                <div
                  key={u.label}
                  className="rounded-2xl border border-white/15 bg-white/10 px-3 py-4 backdrop-blur-xs"
                >
                  <div className="font-display text-[36px] leading-none text-[#FFD93D] sm:text-[42px]">
                    {u.val}
                  </div>
                  <div className="mt-1.5 text-[11.5px] font-medium tracking-wider text-white/75 uppercase">
                    {u.label}
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setScene('cover')}
              className="mt-8 inline-flex min-h-[44px] cursor-pointer items-center text-[14px] font-medium text-[#FFD1DC] underline decoration-[#FFD1DC]/50 underline-offset-4 hover:text-white"
            >
              …or peek right now →
            </button>
          </div>
        )}

        {/* 3. Cover */}
        {scene === 'cover' && (
          <div className="om-fade-up max-w-md">
            <svg
              viewBox="0 0 80 80"
              className="om-float mx-auto h-24 w-24 drop-shadow-lg"
              aria-hidden="true"
            >
              <rect x="14" y="34" width="52" height="36" rx="6" fill="#E91E63" />
              <rect x="10" y="25" width="60" height="12" rx="4" fill="#FF6B8B" />
              <rect x="35" y="25" width="10" height="45" fill="#FFD93D" />
              <path
                d="M40 25c-8-13-21-10-18 0 1.4 4 8 0 18 0Zm0 0c8-13 21-10 18 0-1.4 4-8 0-18 0Z"
                fill="#FFD1DC"
              />
            </svg>
            <p className="mt-6 text-[12px] font-semibold tracking-[0.26em] text-[#FFD1DC] uppercase">
              A surprise for
            </p>
            <h1 className="mt-2 font-display text-[44px] leading-tight text-balance text-white sm:text-[54px]">
              {recipient}
            </h1>
            {data.turningAge && (
              <p className="mt-1 font-hand text-[18px] text-[#FFD93D]">
                chapter {data.turningAge}
              </p>
            )}
            <p className="mt-3 font-hand text-[16px] text-[#FFE6EE]/90">
              Someone who loves you made this — just for you.
            </p>
            <button type="button" onClick={handleUnwrap} className="om-btn mt-8 px-8">
              <Gift className="h-4 w-4" aria-hidden="true" />
              <span>Unwrap it</span>
            </button>
            {effectiveMusicMode !== 'none' && (
              <p className="mt-4 text-[12px] text-white/65">Sound on for the full magic</p>
            )}
          </div>
        )}

        {/* 4. Pull & Release Bow */}
        {scene === 'bow' && (
          <div className="om-fade-up flex max-w-md flex-col items-center">
            <p className="font-hand text-[19px] text-[#C2185B]">a little something, for you</p>
            <div className="om-paper relative mt-8 flex h-[280px] w-[260px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#F5DDE5]">
              {/* Crossed satin ribbon bands */}
              <div
                aria-hidden="true"
                className={`absolute inset-x-0 top-1/2 h-8 -translate-y-1/2 bg-[#E91E63] transition-all duration-500 ${
                  bowOpened ? 'scale-y-0 opacity-0' : 'opacity-100'
                }`}
              />
              <div
                aria-hidden="true"
                className={`absolute inset-y-0 left-1/2 w-8 -translate-x-1/2 bg-[#C2185B] transition-all duration-500 ${
                  bowOpened ? 'scale-x-0 opacity-0' : 'opacity-100'
                }`}
              />

              {/* Pullable bow knot */}
              <button
                type="button"
                onPointerDown={onBowPointerDown}
                onPointerMove={onBowPointerMove}
                onPointerUp={onBowPointerUp}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openBow();
                  }
                }}
                aria-label="Pull and release the ribbon bow to open the gift"
                className="relative z-10 cursor-grab touch-none transition-transform duration-300 active:cursor-grabbing"
                style={{
                  transform: `translateY(${bowPull * 0.55}px) scale(${bowOpened ? 1.25 : 1 + bowPull * 0.0015})`,
                  opacity: bowOpened ? 0 : 1,
                }}
              >
                <svg viewBox="0 0 120 120" className="h-28 w-28 drop-shadow-md" aria-hidden="true">
                  {/* Tails */}
                  <path d="M52 60 34 110l14-8 10-38Z" fill="#C2185B" />
                  <path d="M68 60 86 110l-14-8-10-38Z" fill="#C2185B" />
                  {/* Loops */}
                  <path
                    d="M58 54C34 24 8 34 16 58c6 16 28 8 42 0Z"
                    fill="#FF5C8D"
                    stroke="#FFF9FB"
                    strokeWidth="2"
                  />
                  <path
                    d="M62 54c24-30 50-20 42 4-6 16-28 8-42 0Z"
                    fill="#FF5C8D"
                    stroke="#FFF9FB"
                    strokeWidth="2"
                  />
                  {/* Center knot */}
                  <circle cx="60" cy="56" r="12" fill="#E91E63" stroke="#FFF9FB" strokeWidth="2.5" />
                </svg>
              </button>
            </div>
            <p className="mt-6 font-hand text-[16px] text-[#4A4A6A]">pull &amp; release</p>
          </div>
        )}

        {/* 5. Title Reveal */}
        {scene === 'reveal' && (
          <button
            type="button"
            onClick={() => {
              sound.playSparkle();
              setScene('cake');
            }}
            className="relative flex w-full max-w-xl cursor-pointer flex-col items-center px-3 py-14 text-center focus-visible:rounded-2xl"
          >
            {/* Orbiting 4-point twinkling sparkles around the headline */}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="om-sparkle-pop pointer-events-none absolute top-14 left-6 h-5 w-5 text-[#FFD93D] sm:left-12 sm:h-6 sm:w-6"
              style={{ animationDelay: '0.1s' }}
            >
              <path fill="currentColor" d="M12 1l2.4 7.6L22 11l-7.6 2.4L12 21l-2.4-7.6L2 11l7.6-2.4Z" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="om-sparkle-pop pointer-events-none absolute top-24 right-5 h-6 w-6 text-[#FFD1DC] sm:right-10 sm:h-7 sm:w-7"
              style={{ animationDelay: '0.8s' }}
            >
              <path fill="currentColor" d="M12 1l2.4 7.6L22 11l-7.6 2.4L12 21l-2.4-7.6L2 11l7.6-2.4Z" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="om-sparkle-pop pointer-events-none absolute bottom-28 left-10 h-4 w-4 text-[#FFF3B0] sm:left-16"
              style={{ animationDelay: '1.4s' }}
            >
              <path fill="currentColor" d="M12 1l2.4 7.6L22 11l-7.6 2.4L12 21l-2.4-7.6L2 11l7.6-2.4Z" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="om-sparkle-pop pointer-events-none absolute right-12 bottom-32 h-4 w-4 text-[#FFD93D] sm:right-20"
              style={{ animationDelay: '1.9s' }}
            >
              <path fill="currentColor" d="M12 1l2.4 7.6L22 11l-7.6 2.4L12 21l-2.4-7.6L2 11l7.6-2.4Z" />
            </svg>

            <p
              className="om-fade-up font-hand text-[19px] text-[#FFD1DC] sm:text-[21px]"
              style={{ animationDelay: '120ms' }}
            >
              make a wish…
            </p>
            <p
              className="om-kicker-spread mt-5 text-[12px] font-semibold text-[#FFD93D] uppercase"
              style={{ animationDelay: '300ms' }}
            >
              It&apos;s officially your day
            </p>

            <h1 className="mt-3 flex flex-col items-center font-display text-[52px] leading-[1.03] text-balance drop-shadow-[0_10px_28px_rgba(233,30,99,0.45)] sm:text-[68px]">
              <span className="om-word-bloom inline-block" style={{ animationDelay: '440ms' }}>
                <span className="om-shimmer-text">Happy</span>
              </span>
              <span className="om-word-bloom inline-block" style={{ animationDelay: '640ms' }}>
                <span className="om-shimmer-text">Birthday</span>
              </span>
            </h1>

            <div
              className="om-word-bloom relative mt-3 inline-flex flex-col items-center"
              style={{ animationDelay: '880ms' }}
            >
              <p className="font-hand text-[36px] leading-tight text-[#FFD1DC] sm:text-[46px]">
                {recipient}
              </p>
              <svg
                aria-hidden="true"
                viewBox="0 0 260 20"
                className="-mt-0.5 h-4 w-[180px] sm:w-[220px]"
              >
                <path
                  d="M8 13 Q78 2 142 10 T252 8"
                  fill="none"
                  stroke="#FFD93D"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  className="om-draw-flourish"
                />
              </svg>
            </div>

            {data.turningAge && (
              <p
                className="om-pop mt-3 font-sans text-[13px] font-semibold tracking-[0.22em] text-[#FFF3B0] uppercase"
                style={{ animationDelay: '1150ms' }}
              >
                Cheers to {data.turningAge}
              </p>
            )}

            <p
              className="om-fade-up mt-4 max-w-sm text-[15.5px] text-white/85"
              style={{ animationDelay: '1260ms' }}
            >
              Here&apos;s to a year that blooms.
            </p>
            <span
              className="om-fade-up mt-11 inline-flex items-center gap-1.5 text-[13px] font-medium tracking-wide text-white/75"
              style={{ animationDelay: '1600ms' }}
            >
              <span className="om-pulse-soft">tap anywhere to continue</span>
            </span>
          </button>
        )}

        {/* 6. Interactive Cake Ritual */}
        {scene === 'cake' && (
          <div className="om-fade-up flex max-w-md flex-col items-center">
            <h2 className="font-display text-[32px] leading-tight text-[#1A1A2E] sm:text-[38px]">
              First things first
            </h2>
            <p className="mt-2 font-hand text-[16px] text-[#C2185B]">
              {cakeStage === 'unlit' && 'tap the cake to light the candle'}
              {cakeStage === 'lit' && 'make a wish, then tap the flame'}
              {cakeStage === 'blown' && 'wish made — tap to cut your first slice'}
              {cakeStage === 'sliced' && 'the sweetest slice is yours'}
            </p>

            <div className="mt-6">
              <CakeIllustration
                flavor={data.cakeFlavor}
                lit={cakeStage === 'lit'}
                blownOut={cakeStage === 'blown' || cakeStage === 'sliced'}
                sliced={cakeStage === 'sliced'}
                interactive
                onCandleClick={handleCakeTap}
                size="lg"
              />
            </div>

            {cakeStage === 'sliced' ? (
              <button
                type="button"
                onClick={() => {
                  sound.playSparkle();
                  setScene(balloons.length > 0 ? 'balloons' : photos.length > 0 ? 'memories' : 'letter');
                }}
                className="om-btn mt-10"
              >
                Continue
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCakeTap}
                className="om-btn-ghost mt-10"
              >
                {cakeStage === 'unlit'
                  ? 'Light the candle'
                  : cakeStage === 'lit'
                    ? 'Blow out the flame'
                    : 'Cut the cake'}
              </button>
            )}
          </div>
        )}

        {/* 7. Pop the Balloons */}
        {scene === 'balloons' && (
          <div className="om-fade-up w-full max-w-xl">
            <h2 className="font-display text-[32px] leading-tight text-[#1A1A2E] sm:text-[38px]">
              Pop the balloons
            </h2>
            <p className="mt-1.5 text-[14.5px] text-[#4A4A6A] tabular-nums">
              {popped.size} of {balloons.length} popped
            </p>

            <div className="mt-8 grid grid-cols-2 place-items-center gap-6 sm:grid-cols-3">
              {balloons.map((reason, idx) => {
                const isPopped = popped.has(idx);
                const color = BALLOON_COLORS[idx % BALLOON_COLORS.length];
                return (
                  <div key={idx} className="flex min-h-[132px] items-center justify-center">
                    {!isPopped ? (
                      <button
                        type="button"
                        onClick={() => handlePopBalloon(idx)}
                        aria-label={`Pop balloon ${idx + 1}`}
                        className="om-float cursor-pointer transition-transform hover:scale-110 active:scale-90 focus-visible:rounded-full"
                        style={{ animationDelay: `${idx * 240}ms` }}
                      >
                        <svg viewBox="0 0 80 115" className="h-[118px] w-[82px] drop-shadow-md" aria-hidden="true">
                          <path d="M40 84 Q36 98 43 112" fill="none" stroke="#B9937A" strokeWidth="1.6" />
                          <polygon points="36,80 44,80 40,86" fill={color} />
                          <ellipse cx="40" cy="42" rx="31" ry="38" fill={color} />
                          <ellipse cx="29" cy="28" rx="7" ry="13" fill="#FFFFFF" opacity="0.32" transform="rotate(-18 29 28)" />
                        </svg>
                      </button>
                    ) : (
                      <div className="om-paper om-pop relative max-w-[165px] -rotate-1 rounded-lg px-3 py-3 text-center font-hand text-[13px] leading-snug text-[#1A1A2E]">
                        <span aria-hidden="true" className="om-tape !top-[-8px] !h-[16px] !w-[54px]" />
                        {reason}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {activeNote && popped.size < balloons.length && (
              <p className="mt-6 font-hand text-[17px] text-[#C2185B]">&ldquo;{activeNote}&rdquo;</p>
            )}

            {popped.size === balloons.length && (
              <div className="om-fade-up mt-8">
                <p className="font-hand text-[20px] text-[#C2185B]">…and a thousand more reasons</p>
                <button
                  type="button"
                  onClick={() => setScene(photos.length > 0 ? 'memories' : 'letter')}
                  className="om-btn mt-5"
                >
                  Keep going
                </button>
              </div>
            )}
          </div>
        )}

        {/* 8. Memory Lane Carousel */}
        {scene === 'memories' && photos.length > 0 && (() => {
          const safeIdx = Math.min(photoIdx, photos.length - 1);
          const finishDrag = (endClientX: number) => {
            if (swipeStartX.current === null) return;
            const dx = endClientX - swipeStartX.current;
            swipeStartX.current = null;
            setIsDragging(false);
            setDragX(0);
            if (dx < -44) {
              setAutoPlayPhotos(false);
              goNextPhoto();
            } else if (dx > 44) {
              setAutoPlayPhotos(false);
              goPrevPhoto();
            }
          };

          return (
            <div className="om-fade-up w-full max-w-[740px]">
              <h2 className="font-display text-[32px] leading-tight text-white sm:text-[38px]">
                A walk down memory lane
              </h2>
              <p className="mt-1.5 font-hand text-[15px] text-[#FFD1DC] tabular-nums">
                {photos.length > 1
                  ? `swipe or drag through (${safeIdx + 1} / ${photos.length})`
                  : '1 cherished memory'}
              </p>

              {/* Curved fairy-light wire spanning the carousel */}
              <svg
                viewBox="0 0 540 48"
                className="mx-auto mt-3 w-full max-w-[520px]"
                aria-hidden="true"
              >
                <path
                  d="M10 10 Q270 46 530 10"
                  fill="none"
                  stroke="#FFD1DC"
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                />
                {[56, 132, 204, 270, 336, 408, 484].map((cx, i) => {
                  const t = (cx - 10) / 520;
                  const cy = (1 - t) * (1 - t) * 10 + 2 * (1 - t) * t * 46 + t * t * 10;
                  return (
                    <g key={cx}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r="9"
                        fill="#FFD93D"
                        opacity="0.22"
                        className="om-twinkle"
                        style={{ animationDelay: `${i * 260}ms` }}
                      />
                      <circle cx={cx} cy={cy} r="3.4" fill="#FFF3B0" />
                    </g>
                  );
                })}
              </svg>

              {/* Interactive Polaroid carousel stage */}
              <div
                role="region"
                aria-roledescription="carousel"
                aria-label="Birthday photo memories"
                onPointerDown={(e) => {
                  if (photos.length <= 1) return;
                  swipeStartX.current = e.clientX;
                  swipeMoved.current = false;
                  setIsDragging(true);
                  setDragX(0);
                }}
                onPointerMove={(e) => {
                  if (swipeStartX.current === null) return;
                  const dx = e.clientX - swipeStartX.current;
                  if (Math.abs(dx) > 6) swipeMoved.current = true;
                  setDragX(Math.max(-150, Math.min(150, dx)));
                }}
                onPointerUp={(e) => finishDrag(e.clientX)}
                onPointerCancel={(e) => finishDrag(e.clientX)}
                onPointerLeave={(e) => {
                  if (isDragging) finishDrag(e.clientX);
                }}
                className={`om-carousel-stage relative mx-auto -mt-1 h-[336px] w-full touch-pan-y select-none sm:h-[378px] ${
                  photos.length > 1 ? 'cursor-grab active:cursor-grabbing' : ''
                }`}
              >
                {photos.map((photo, i) => {
                  const offset = getCarouselOffset(i, safeIdx, photos.length);
                  const isActive = offset === 0;
                  const isAdjacent = Math.abs(offset) === 1;
                  const clamped = Math.max(-1.65, Math.min(1.65, offset));
                  const tilt = isActive ? (i % 2 === 0 ? -1.2 : 1.2) : offset < 0 ? -7 : 7;
                  const scale = isActive ? 1 : isAdjacent ? 0.82 : 0.68;
                  const yShift = isActive ? 0 : 18;
                  const opacity = isActive ? 1 : isAdjacent ? 0.58 : 0;
                  const zIndex = isActive ? 20 : isAdjacent ? 10 : 0;
                  const hasCaption = photo.caption.trim().length > 0;

                  return (
                    <div
                      key={photo.id}
                      role="group"
                      aria-roledescription="slide"
                      aria-label={`Photo ${i + 1} of ${photos.length}`}
                      aria-hidden={!isActive}
                      onClick={() => {
                        if (isAdjacent && !swipeMoved.current) {
                          setAutoPlayPhotos(false);
                          setPhotoIdx(i);
                        }
                      }}
                      className={`om-paper absolute top-4 left-1/2 w-[262px] rounded-[4px] p-3 pb-5 text-[#1A1A2E] sm:w-[316px] sm:p-3.5 sm:pb-6 ${
                        isAdjacent ? 'cursor-pointer' : ''
                      }`}
                      style={{
                        zIndex,
                        opacity,
                        pointerEvents: isActive || isAdjacent ? 'auto' : 'none',
                        boxShadow: isActive
                          ? '0 26px 50px -16px rgba(10, 4, 18, 0.72)'
                          : '0 14px 28px -14px rgba(10, 4, 18, 0.45)',
                        transform: `translate3d(calc(-50% + ${clamped} * var(--car-step) + ${dragX}px), ${yShift}px, 0) scale(${scale}) rotate(${tilt}deg)`,
                        transition: isDragging
                          ? 'none'
                          : 'transform 0.52s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.42s ease, box-shadow 0.42s ease',
                      }}
                    >
                      <span aria-hidden="true" className="om-tape -rotate-3" />
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#FFF5F7]">
                        <img
                          src={photo.dataUrl}
                          alt={hasCaption ? photo.caption : `Memory ${i + 1}`}
                          draggable={false}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div
                        className={`mt-3 flex min-h-[52px] items-center justify-center px-1 text-center font-hand leading-snug ${
                          hasCaption
                            ? 'text-[15.5px] text-[#1A1A2E] sm:text-[16.5px]'
                            : 'text-[14.5px] text-[#666685]'
                        }`}
                      >
                        <span className="line-clamp-3">
                          {hasCaption ? photo.caption : `Memory ${i + 1}`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {photos.length > 1 && (
                <div className="mt-4 flex items-center justify-center gap-3.5">
                  <button
                    type="button"
                    disabled={photos.length === 2 && safeIdx === 0}
                    onClick={() => {
                      setAutoPlayPhotos(false);
                      goPrevPhoto();
                    }}
                    aria-label="Previous photo"
                    className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <div className="flex items-center gap-1.5">
                    {photos.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setAutoPlayPhotos(false);
                          setPhotoIdx(i);
                        }}
                        aria-label={`View photo ${i + 1}`}
                        aria-current={i === safeIdx ? 'true' : undefined}
                        className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                          i === safeIdx ? 'w-6 bg-[#FFD93D]' : 'w-2 bg-white/35 hover:bg-white/60'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    disabled={photos.length === 2 && safeIdx === photos.length - 1}
                    onClick={() => {
                      setAutoPlayPhotos(false);
                      goNextPhoto();
                    }}
                    aria-label="Next photo"
                    className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAutoPlayPhotos((prev) => !prev)}
                    aria-label={autoPlayPhotos ? 'Pause slideshow' : 'Auto-play photos'}
                    aria-pressed={autoPlayPhotos}
                    className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                      autoPlayPhotos
                        ? 'border-[#FFD93D] bg-[#FFD93D] text-[#1A1A2E]'
                        : 'border-white/20 bg-white/10 text-white/85 hover:bg-white/20'
                    }`}
                  >
                    {autoPlayPhotos ? (
                      <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                    ) : (
                      <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                    )}
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setAutoPlayPhotos(false);
                  setScene('letter');
                }}
                className="om-btn mt-7"
              >
                Keep going
              </button>
            </div>
          );
        })()}

        {/* 9. Wax-Sealed Envelope & Letter */}
        {scene === 'letter' && (
          <div className="om-fade-up w-full max-w-md">
            <h2 className="font-display text-[32px] leading-tight text-[#1A1A2E] sm:text-[38px]">
              One last thing…
            </h2>
            <p className="mt-1.5 text-[15px] text-[#4A4A6A]">Someone wrote you a letter.</p>

            {!envelopeOpen ? (
              <div className="mt-8 flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => {
                    setEnvelopeOpen(true);
                    sound.playSparkle();
                  }}
                  aria-label="Open your birthday letter"
                  className="om-paper group relative flex h-[195px] w-[290px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-[#F0C8D4] transition-transform duration-300 hover:-translate-y-1.5"
                >
                  <svg
                    viewBox="0 0 290 195"
                    className="absolute inset-0 h-full w-full"
                    aria-hidden="true"
                  >
                    <polygon points="0,0 145,108 290,0" fill="#FFF0F5" stroke="#F0C8D4" strokeWidth="1.5" />
                    <polygon points="0,195 145,96 290,195" fill="#FFFFFF" stroke="#F0C8D4" strokeWidth="1.5" />
                  </svg>
                  <span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-[#C2185B] text-white shadow-md transition-transform group-hover:scale-110">
                    <svg viewBox="0 0 20 20" className="h-5 w-5 fill-current" aria-hidden="true">
                      <path d="M10 17s-6.5-3.9-7.5-8C1.7 5.8 4.4 3.5 7 4.4c1.3.4 2.3 1.4 3 2.5.7-1.1 1.7-2.1 3-2.5 2.6-.9 5.3 1.4 4.5 4.6-1 4.1-7.5 8-7.5 8Z" />
                    </svg>
                  </span>
                </button>
                <p className="mt-5 font-hand text-[16px] text-[#C2185B]">
                  Tap to open your letter
                </p>
              </div>
            ) : (
              <div className="om-paper om-pop relative mt-7 rounded-xl border border-[#F5DDE5] p-6 text-left sm:p-8">
                <span aria-hidden="true" className="om-tape -rotate-2" />
                <p className="font-hand text-[18px] text-[#C2185B]">Dear {recipient},</p>
                <p className="mt-4 font-hand text-[15.5px] leading-[1.7] whitespace-pre-wrap text-[#1A1A2E]">
                  {data.letter.trim() || 'Wishing you the brightest, happiest year ahead.'}
                </p>
                <p className="mt-6 border-t-[1.5px] border-dashed border-[#F0C8D4] pt-3 text-right font-hand text-[16px] text-[#4A4A6A]">
                  with love, {sender}
                </p>
                <div className="mt-6 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      fireConfetti(90, 0.45);
                      sound.playSparkle();
                      setScene('finale');
                    }}
                    className="om-btn"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 10. Finale */}
        {scene === 'finale' && (
          <div className="om-fade-up max-w-md">
            <p className="text-[12px] font-semibold tracking-[0.28em] text-[#FFD93D] uppercase">
              Happy Birthday
            </p>
            <h1 className="om-word-bloom mt-2 font-display text-[48px] leading-[1.05] text-balance drop-shadow-[0_8px_22px_rgba(233,30,99,0.4)] sm:text-[58px]">
              <span className="om-shimmer-text">{recipient}</span>
            </h1>
            <p className="mt-3 font-hand text-[18px] text-[#FFD1DC]">
              Made with love by {sender}
            </p>

            {mode === 'preview' ? (
              <div className="mt-9 flex flex-col items-center gap-3">
                <button
                  type="button"
                  disabled={publishing}
                  onClick={onPublish}
                  className="om-btn w-full max-w-[300px]"
                >
                  {publishing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Creating your link…</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="h-4 w-4" aria-hidden="true" />
                      <span>Send the Surprise</span>
                    </>
                  )}
                </button>
                <p className="max-w-[34ch] text-[12.5px] text-white/75">
                  This creates the private link you&apos;ll send them — free, no account or payment
                  needed.
                </p>
                {publishError && (
                  <p
                    role="alert"
                    className="mt-1 rounded-xl border border-[#FF6B6B]/50 bg-[#FF6B6B]/15 px-3.5 py-2 text-[13px] text-[#FFD1DC]"
                  >
                    {publishError}
                  </p>
                )}
                <div className="mt-3 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={resetReplay}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-[13.5px] font-medium text-white/80 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Replay</span>
                  </button>
                  {onBackToEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        stopMusic(true);
                        onBackToEdit();
                      }}
                      className="inline-flex min-h-[40px] cursor-pointer items-center text-[13.5px] font-medium text-[#FFD1DC] underline underline-offset-4 hover:text-white"
                    >
                      Edit details
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-9 flex flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={resetReplay}
                  className="om-btn w-full max-w-[260px]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Replay surprise</span>
                </button>
                <Link
                  to="/birthday"
                  className="inline-flex min-h-[44px] items-center text-[14px] font-medium text-[#FFD1DC] underline underline-offset-4 hover:text-white"
                >
                  Make your own birthday gift
                </Link>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
