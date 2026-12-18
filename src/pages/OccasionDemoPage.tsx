import { useEffect, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Eye, RotateCcw } from 'lucide-react';
import { Link } from '../lib/router';
import { MEDIA } from '../lib/assets';
import { fireConfetti } from '../lib/confetti';
import { sound } from '../lib/sound';

export type DemoKind =
  | 'girlfriend'
  | 'friendship'
  | 'anniversary'
  | 'proposal'
  | 'apology'
  | 'puzzle';

const DEMO_TITLES: Record<DemoKind, string> = {
  girlfriend: 'Girlfriend — Ten Rooms Demo | OurMoments',
  friendship: 'Best Friend — Museum Demo | OurMoments',
  anniversary: 'Anniversary — Golden Timeline Demo | OurMoments',
  proposal: 'Proposal — Yes Button Demo | OurMoments',
  apology: 'Apology — Letter Demo | OurMoments',
  puzzle: 'Photo Puzzle — Sliding Tile Demo | OurMoments',
};

function DemoShell({
  dark = true,
  label,
  children,
}: {
  dark?: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`flex min-h-screen flex-col ${
        dark
          ? 'bg-gradient-to-b from-[#1A1A2E] via-[#261B36] to-[#1A1A2E] text-white'
          : 'bg-[#F6F2EE] text-[#1A1A2E]'
      }`}
    >
      <header className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            to="/#gifts"
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-[13.5px] font-semibold transition-colors ${
              dark
                ? 'bg-white/10 text-white hover:bg-white/20'
                : 'bg-white text-[#1A1A2E] shadow-xs hover:bg-[#FFF9FB]'
            }`}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back</span>
          </Link>
          <span
            className={`hidden text-[11px] font-semibold tracking-[0.16em] uppercase sm:inline ${
              dark ? 'text-[#FFD1DC]' : 'text-[#666685]'
            }`}
          >
            Demo preview · {label}
          </span>
        </div>
        <Link
          to="/birthday"
          className="om-btn !min-h-[38px] !rounded-[10px] !px-4 !text-[13px]"
        >
          Make Birthday gift
        </Link>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-5 py-8 text-center">
        {children}
      </main>
    </div>
  );
}

/* 1. Girlfriend: Ten rooms */
const ROOMS = [
  { title: 'The First Coffee', note: 'You ordered iced latte in December and talked for three hours straight.', img: MEDIA.coffeeTable },
  { title: 'Your Playlist', note: 'Every song you send still lives at the top of my driving queue.', img: MEDIA.rooftopFairy },
  { title: 'Sunset Walk', note: 'Salt on our shoes and neither of us checked the time once.', img: MEDIA.beachSunset },
  { title: 'Sparkler Night', note: 'Trying to draw hearts in the dark and laughing when they looked like clouds.', img: MEDIA.sparklersNight },
  { title: 'Sunday Picnic', note: 'Peonies, peaches, and two terrible instant photos I refuse to throw away.', img: MEDIA.picnicMeadow },
  { title: 'Midnight Calls', note: 'Two-minute check-ins that always turn into 2 AM stories.', img: MEDIA.rooftopFairy },
  { title: 'Inside Jokes', note: 'One look across a crowded room and we are both gone.', img: MEDIA.coffeeTable },
  { title: 'Rainy Rides', note: 'Windows fogged up and cutting chai on the way back.', img: MEDIA.beachSunset },
  { title: 'Quiet Comfort', note: 'The easiest silence I have ever shared with anyone.', img: MEDIA.picnicMeadow },
  { title: 'Always You', note: 'Ten rooms are barely a hallway. Here is to building the rest together.', img: MEDIA.sparklersNight },
];

function GirlfriendDemo() {
  const [room, setRoom] = useState(0);
  const current = ROOMS[room];
  return (
    <DemoShell label="Girlfriend">
      <div className="om-fade-up w-full max-w-md">
        <p className="text-[11px] font-semibold tracking-[0.24em] text-[#FFD1DC] uppercase tabular-nums">
          Room {String(room + 1).padStart(2, '0')} of 10
        </p>
        <h1 className="mt-2 font-display text-[32px] leading-tight text-white sm:text-[38px]">
          {current.title}
        </h1>
        <div
          key={room}
          className="om-paper om-pop relative mx-auto mt-6 max-w-[320px] -rotate-1 p-3 pb-5 text-[#1A1A2E]"
        >
          <span aria-hidden="true" className="om-tape -rotate-3" />
          <div className="aspect-[4/3] overflow-hidden bg-[#FFF5F7]">
            <img src={current.img} alt={current.title} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
          </div>
          <p className="mt-3 font-hand text-[14.5px] leading-snug text-[#1A1A2E]">{current.note}</p>
        </div>
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            disabled={room === 0}
            onClick={() => setRoom((r) => Math.max(0, r - 1))}
            aria-label="Previous room"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20 disabled:opacity-35"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <span className="text-[13px] text-white/75 tabular-nums">{room + 1} / 10</span>
          <button
            type="button"
            disabled={room === ROOMS.length - 1}
            onClick={() => {
              sound.playSparkle();
              setRoom((r) => Math.min(ROOMS.length - 1, r + 1));
            }}
            aria-label="Next room"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20 disabled:opacity-35"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </DemoShell>
  );
}

/* 2. Best friend: Knock three times museum */
function FriendshipDemo() {
  const [knocks, setKnocks] = useState(0);
  const entered = knocks >= 3;

  return (
    <DemoShell label="Best friend">
      {!entered ? (
        <div className="om-fade-up max-w-sm">
          <p className="text-[11px] font-semibold tracking-[0.24em] text-[#FFD93D] uppercase">
            Private Gallery
          </p>
          <h1 className="mt-2 font-display text-[34px] leading-tight text-white">
            The Museum of Us
          </h1>
          <p className="mt-2 font-hand text-[16px] text-[#FFD1DC]">
            knock three times to enter ({knocks} / 3)
          </p>
          <button
            type="button"
            onClick={() => {
              sound.playKnock();
              setKnocks((k) => {
                const next = k + 1;
                if (next >= 3) {
                  fireConfetti(45, 0.45);
                  sound.playSparkle();
                }
                return next;
              });
            }}
            className="mx-auto mt-8 flex h-[220px] w-[156px] cursor-pointer flex-col items-center justify-center rounded-t-[80px] border-4 border-[#F5D07A]/65 bg-gradient-to-b from-[#3A284C] to-[#231730] shadow-xl transition-transform active:scale-95"
            aria-label={`Knock on museum door. ${knocks} of 3 knocks.`}
          >
            <span className="h-10 w-10 rounded-full border-[3px] border-[#FFD93D]" />
            <span className="mt-4 font-hand text-[13px] text-[#FFF3D6]">knock knock</span>
          </button>
        </div>
      ) : (
        <div className="om-fade-up w-full max-w-xl">
          <p className="text-[11px] font-semibold tracking-[0.24em] text-[#FFD93D] uppercase">
            Wing A · Verified Best Friends
          </p>
          <h1 className="mt-2 font-display text-[32px] text-white">Selected Exhibits</h1>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {[
              { title: 'Exhibit 01 · The Goa Trip', img: MEDIA.beachSunset, note: 'Missed two alarms, caught the best sunset.' },
              { title: 'Exhibit 02 · Therapy Coffee', img: MEDIA.coffeeTable, note: 'Cheaper than a counselor since 2021.' },
            ].map((ex, i) => (
              <div
                key={ex.title}
                className="om-paper relative p-3 pb-4 text-left text-[#1A1A2E]"
                style={{ transform: `rotate(${i === 0 ? -1.5 : 1.5}deg)` }}
              >
                <span aria-hidden="true" className="om-tape" />
                <img src={ex.img} alt={ex.title} referrerPolicy="no-referrer" className="aspect-[4/3] w-full object-cover" />
                <p className="mt-2.5 text-[13.5px] font-semibold">{ex.title}</p>
                <p className="mt-0.5 font-hand text-[12.5px] text-[#C2185B]">{ex.note}</p>
              </div>
            ))}
          </div>
          <div className="om-paper relative mx-auto mt-6 max-w-md rounded-xl border border-[#F5D07A] p-5 text-[#1A1A2E]">
            <p className="text-[10.5px] font-semibold tracking-[0.2em] text-[#8B6514] uppercase">
              Official Friendship Certificate
            </p>
            <p className="mt-1 font-display text-[20px]">Meera &amp; Kavya</p>
            <p className="mt-1 font-hand text-[13px] text-[#4A4A6A]">
              Certified chaos partners with lifetime snack-sharing rights.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setKnocks(0)}
            className="mt-5 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-[13px] text-white/75 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Replay door knock</span>
          </button>
        </div>
      )}
    </DemoShell>
  );
}

/* 3. Anniversary: Golden timeline */
const MILESTONES = [
  { year: '2023', title: 'Where it began', text: 'One nervous hello and an unexpectedly long walk home.', img: MEDIA.coffeeTable },
  { year: '2024', title: 'Our first trip away', text: 'A crooked Polaroid, ocean wind, and feeling completely at home.', img: MEDIA.beachSunset },
  { year: '2025', title: 'A thousand quiet evenings', text: 'Learning how you take your tea and sharing every ordinary Tuesday.', img: MEDIA.picnicMeadow },
  { year: '2026', title: 'Still my favorite chapter', text: 'Three years in, and I would still choose you in every lifetime.', img: MEDIA.sparklersNight },
];

function AnniversaryDemo() {
  const [active, setActive] = useState(0);
  const m = MILESTONES[active];
  return (
    <DemoShell label="Anniversary">
      <div className="om-fade-up w-full max-w-md">
        <p className="text-[11px] font-semibold tracking-[0.24em] text-[#F5D07A] uppercase">
          A timeline in gold
        </p>
        <h1 className="mt-2 font-display text-[34px] text-[#FFF6DC]">Three Years Together</h1>

        <div className="mt-6 flex items-center justify-between gap-2 px-4">
          {MILESTONES.map((item, idx) => (
            <button
              key={item.year}
              type="button"
              onClick={() => {
                setActive(idx);
                sound.playTone(440 + idx * 70, 0.25, 0.05);
              }}
              aria-pressed={active === idx}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-[13px] font-semibold tabular-nums transition-all ${
                active === idx
                  ? 'bg-[#F5D07A] text-[#1A1A2E]'
                  : 'border border-[#F5D07A]/35 text-[#F5D07A]/80 hover:bg-[#F5D07A]/15'
              }`}
            >
              {item.year}
            </button>
          ))}
        </div>

        <div
          key={m.year}
          className="om-pop mt-6 overflow-hidden rounded-2xl border border-[#F5D07A]/35 bg-white/8 p-4 text-left backdrop-blur-xs"
        >
          <img
            src={m.img}
            alt={m.title}
            referrerPolicy="no-referrer"
            className="aspect-[4/3] w-full rounded-xl object-cover"
          />
          <p className="mt-3 text-[11px] font-semibold tracking-[0.2em] text-[#F5D07A] uppercase tabular-nums">
            {m.year}
          </p>
          <h2 className="mt-0.5 font-display text-[22px] text-[#FFF6DC]">{m.title}</h2>
          <p className="mt-1.5 font-hand text-[14.5px] text-white/85">{m.text}</p>
        </div>
      </div>
    </DemoShell>
  );
}

/* 4. Proposal: Dodging No / Confetti Yes */
const NO_OFFSETS = [
  { x: 0, y: 0 },
  { x: 78, y: -38 },
  { x: -72, y: -28 },
  { x: 64, y: 36 },
  { x: -66, y: 28 },
];

function ProposalDemo() {
  const [saidYes, setSaidYes] = useState(false);
  const [dodgeIdx, setDodgeIdx] = useState(0);
  const offset = NO_OFFSETS[dodgeIdx % NO_OFFSETS.length];

  return (
    <DemoShell label="Proposal">
      <div className="om-fade-up w-full max-w-md">
        <div className="om-paper relative mx-auto max-w-[300px] -rotate-1 p-3 pb-4 text-[#1A1A2E]">
          <span aria-hidden="true" className="om-tape -rotate-2" />
          <img
            src={MEDIA.picnicMeadow}
            alt="Sunlit afternoon picnic"
            referrerPolicy="no-referrer"
            className="aspect-[4/3] w-full object-cover"
          />
          <p className="mt-2 font-hand text-[14px] text-[#C2185B]">every afternoon is better with you</p>
        </div>

        {!saidYes ? (
          <>
            <h1 className="mt-7 font-display text-[36px] leading-tight text-white">
              Will you be mine?
            </h1>
            <p className="mt-2 text-[14.5px] text-white/80">
              {dodgeIdx === 0
                ? 'One small question, all my heart.'
                : 'That button seems unusually shy today.'}
            </p>
            <div className="relative mt-8 flex min-h-[110px] items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => {
                  setSaidYes(true);
                  fireConfetti(90, 0.48);
                  sound.playSparkle();
                }}
                className="om-btn px-8"
              >
                Yes, always
              </button>
              <button
                type="button"
                onMouseEnter={() => setDodgeIdx((i) => i + 1)}
                onClick={() => setDodgeIdx((i) => i + 1)}
                className="cursor-pointer rounded-xl border border-white/40 bg-white/10 px-5 py-3 text-[15px] font-medium text-white transition-transform duration-200 hover:bg-white/20"
                style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
              >
                No
              </button>
            </div>
          </>
        ) : (
          <div className="om-pop mt-7">
            <h1 className="font-display text-[38px] text-[#FFD93D]">She said yes!</h1>
            <p className="mt-2 font-hand text-[17px] text-[#FFD1DC]">
              Best answer in the history of questions.
            </p>
            <button
              type="button"
              onClick={() => {
                setSaidYes(false);
                setDodgeIdx(0);
              }}
              className="mt-5 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-[13px] text-white/75 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Replay question</span>
            </button>
          </div>
        )}
      </div>
    </DemoShell>
  );
}

/* 5. Apology: Heartfelt letter + closure prompt */
function ApologyDemo() {
  const [opened, setOpened] = useState(false);
  const [choice, setChoice] = useState<string | null>(null);

  return (
    <DemoShell dark={false} label="Apology">
      <div className="om-fade-up w-full max-w-md">
        {!opened ? (
          <button
            type="button"
            onClick={() => setOpened(true)}
            className="om-paper mx-auto flex h-[220px] w-full max-w-[320px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-[#DFD5CB] p-6 transition-transform hover:-translate-y-1"
          >
            <p className="font-display text-[26px] text-[#1A1A2E]">I&apos;m really sorry.</p>
            <p className="mt-2 font-hand text-[14px] text-[#4A4A6A]">
              Tap to open whenever you feel ready.
            </p>
            <span className="mt-5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#C2185B] text-white shadow-sm">
              <svg viewBox="0 0 20 20" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M10 17s-6.5-3.9-7.5-8C1.7 5.8 4.4 3.5 7 4.4c1.3.4 2.3 1.4 3 2.5.7-1.1 1.7-2.1 3-2.5 2.6-.9 5.3 1.4 4.5 4.6-1 4.1-7.5 8-7.5 8Z" />
              </svg>
            </span>
          </button>
        ) : (
          <div className="om-paper om-pop relative rounded-2xl border border-[#DFD5CB] p-7 text-left">
            <span aria-hidden="true" className="om-tape -rotate-2" />
            <h1 className="font-display text-[28px] text-[#1A1A2E]">I messed up.</h1>
            <p className="mt-3 font-hand text-[15px] leading-[1.7] text-[#3E3A37]">
              No excuses. I should have listened instead of rushing past what you were trying to
              tell me. You matter far more to me than being right, and I am truly sorry for hurting
              you.
            </p>
            <div className="mt-6 border-t border-dashed border-[#DFD5CB] pt-4 text-center">
              {!choice ? (
                <>
                  <p className="text-[14px] font-semibold text-[#1A1A2E]">
                    Can I bring you coffee and really listen tonight?
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setChoice('Thank you for giving me a chance to make it right.')}
                      className="om-btn !min-h-[42px] !text-[14px]"
                    >
                      Let&apos;s talk
                    </button>
                    <button
                      type="button"
                      onClick={() => setChoice('Take all the time you need. I will be right here.')}
                      className="om-btn-ghost !min-h-[42px] !text-[14px]"
                    >
                      Need a little time
                    </button>
                  </div>
                </>
              ) : (
                <p className="font-hand text-[16px] text-[#C2185B]">{choice}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </DemoShell>
  );
}

/* 6. Photo puzzle: Solvable 3x3 sliding tile puzzle */
const SOLVED = [0, 1, 2, 3, 4, 5, 6, 7, -1];

function makeShuffledBoard(): number[] {
  // Start solved and apply 18 valid random moves so it's always solvable and approachable
  const board = [...SOLVED];
  let empty = 8;
  let prev = -1;
  for (let i = 0; i < 18; i++) {
    const r = Math.floor(empty / 3);
    const c = empty % 3;
    const neighbors: number[] = [];
    if (r > 0) neighbors.push(empty - 3);
    if (r < 2) neighbors.push(empty + 3);
    if (c > 0) neighbors.push(empty - 1);
    if (c < 2) neighbors.push(empty + 1);
    const choices = neighbors.filter((n) => n !== prev);
    const pick = choices[Math.floor(Math.random() * choices.length)];
    board[empty] = board[pick];
    board[pick] = -1;
    prev = empty;
    empty = pick;
  }
  return board;
}

function PuzzleDemo() {
  const [board, setBoard] = useState<number[]>(() => makeShuffledBoard());
  const [moves, setMoves] = useState(0);
  const [peek, setPeek] = useState(false);

  const solved = board.every((v, i) => v === SOLVED[i]);

  const tapTile = (idx: number) => {
    if (solved || board[idx] === -1) return;
    const empty = board.indexOf(-1);
    const r1 = Math.floor(idx / 3);
    const c1 = idx % 3;
    const r2 = Math.floor(empty / 3);
    const c2 = empty % 3;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

    const next = [...board];
    next[empty] = next[idx];
    next[idx] = -1;
    setBoard(next);
    setMoves((m) => m + 1);
    sound.playTone(520, 0.08, 0.04);

    if (next.every((v, i) => v === SOLVED[i])) {
      fireConfetti(75, 0.45);
      sound.playSparkle();
    }
  };

  const reshuffle = () => {
    setBoard(makeShuffledBoard());
    setMoves(0);
  };

  return (
    <DemoShell label="Photo puzzle">
      <div className="om-fade-up w-full max-w-sm">
        <h1 className="font-display text-[32px] leading-tight text-white">
          Solve to read the note
        </h1>
        <p className="mt-1.5 text-[14px] text-white/75 tabular-nums">
          Tap a tile next to the empty spot · {moves} moves
        </p>

        <div className="relative mx-auto mt-6 aspect-square w-full max-w-[310px] rounded-xl bg-white p-2 shadow-xl">
          {peek || solved ? (
            <img
              src={MEDIA.beachSunset}
              alt="Completed sunset memory"
              referrerPolicy="no-referrer"
              className="h-full w-full rounded-md object-cover"
            />
          ) : (
            <div className="grid h-full w-full grid-cols-3 grid-rows-3 gap-1">
              {board.map((tile, idx) =>
                tile === -1 ? (
                  <div
                    key={idx}
                    aria-hidden="true"
                    className="rounded-sm border border-dashed border-[#FFD1DC] bg-[#FFF5F7]"
                  />
                ) : (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => tapTile(idx)}
                    aria-label={`Slide tile ${tile + 1}`}
                    className="cursor-pointer rounded-sm bg-cover transition-transform active:scale-95"
                    style={{
                      backgroundImage: `url(${MEDIA.beachSunset})`,
                      backgroundSize: '300% 300%',
                      backgroundPosition: `${(tile % 3) * 50}% ${Math.floor(tile / 3) * 50}%`,
                    }}
                  />
                ),
              )}
            </div>
          )}
        </div>

        {solved ? (
          <div className="om-paper om-pop mt-5 rounded-xl p-4 text-[#1A1A2E]">
            <p className="font-hand text-[16px] text-[#C2185B]">
              &ldquo;You solved it in {moves} moves! Still my favorite sunset in Goa.&rdquo;
            </p>
          </div>
        ) : null}

        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onPointerDown={() => setPeek(true)}
            onPointerUp={() => setPeek(false)}
            onPointerLeave={() => setPeek(false)}
            onClick={() => setPeek((p) => !p)}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3.5 text-[13px] font-medium text-white hover:bg-white/20"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{peek ? 'Hide' : 'Peek photo'}</span>
          </button>
          <button
            type="button"
            onClick={reshuffle}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3.5 text-[13px] font-medium text-white hover:bg-white/20"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Shuffle</span>
          </button>
        </div>
      </div>
    </DemoShell>
  );
}

export function OccasionDemoPage({ kind }: { kind: DemoKind }) {
  useEffect(() => {
    document.title = DEMO_TITLES[kind];
    return () => {
      document.title = 'OurMoments — Personalized Digital Gifts That Feel Real';
    };
  }, [kind]);

  switch (kind) {
    case 'girlfriend':
      return <GirlfriendDemo />;
    case 'friendship':
      return <FriendshipDemo />;
    case 'anniversary':
      return <AnniversaryDemo />;
    case 'proposal':
      return <ProposalDemo />;
    case 'apology':
      return <ApologyDemo />;
    case 'puzzle':
      return <PuzzleDemo />;
  }
}
