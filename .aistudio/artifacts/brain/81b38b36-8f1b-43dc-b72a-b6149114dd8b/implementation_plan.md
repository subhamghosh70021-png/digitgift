# OurMoments — Interactive Digital Gifts Platform

A visually faithful, fully functional replica of **OurMoments** (`ourmoments.live`) that lets users craft personalized, interactive birthday surprise pages in minutes and share them as real, permanent-feeling cloud links. Every visual token—from the warm blush paper grain, washi tape, and perforated postage stamps to the swinging hanging gift tag, chat-style FAQ, and blow-out birthday candle—matches the reference site while eliminating the payment wall so gifts publish directly for free.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> Your four confirmed choices from clarification are locked into this plan and take precedence over conflicting defaults. Please review the two remaining workflow defaults below before clicking **Proceed**.

- **Confirmed — Checkout & Publishing**: Free direct publish with no payment screen. Clicking **Send the Surprise** in preview saves the gift directly to the cloud and opens the ready-to-share link modal immediately.
- **Confirmed — Persistence & Sharing**: Cloud database (Firebase Firestore) with real, cross-device shareable links (`/s/<unique-id>`) and automatic 90-day expiry handling.
- **Confirmed — Template Scope**: Full 5-step builder + preview + published interactive viewer for **Birthday** only. The other six live occasions (**Girlfriend**, **Best friend**, **Anniversary**, **Proposal**, **Apology**, **Photo puzzle**) open rich, interactive playable demo previews, and **Raksha Bandhan** opens a **Coming Soon** waitlist page.
- **Confirmed — Brand Identity & Copy**: Keep the **OurMoments** name, visual aesthetic, and exact homepage copy. Third-party tracking scripts (such as the original Meta Pixel) are omitted, and demo/customer chat visuals are rebuilt as crisp, self-contained assets rather than hotlinking external files.
- **Default — Landing Copy vs. Free Publish**: The homepage preserves the exact original **OurMoments** copy (including the ₹199 reference line on the marketing showcase) to stay visually identical, while the actual Birthday builder and preview screen remove all checkout screens and publish immediately for free. *(If you prefer replacing every `₹199` label on the homepage with `Free` as well, note that in feedback.)*
- **Default — Sign-In Behavior**: Browsing the site, filling out the Birthday builder, previewing the entire gift, and opening any received `/s/<id>` link require **no login**. Only when clicking **Publish** (to save a live link to the cloud) or opening **My Gifts** (to manage or delete previously published links) will a quick one-click **Google Sign-In** prompt appear, keeping database writes protected against anonymous spam and giving creators true ownership of their links.
- **Upcoming Setup Step**: Once you approve this plan, the very first build step will display the built-in Firebase setup prompt so you can confirm provisioning the cloud database and Google Sign-In.

---

## 1. Overview & Core Concept

- **What It Does**: OurMoments is a mobile-first, paper-craft web studio for turning names, photos, and heartfelt letters into tactile digital surprise experiences delivered as a single link. Visitors can personalize the hanging gift tag right in the hero, explore all seven occasion previews, chat through common questions, blow out a birthday candle, build a complete 5-step **Birthday** gift, preview every animated scene with optional synthesized sound, and publish a live link ready for WhatsApp or clipboard sharing.
- **Target Audience / Persona**: Everyday gift-givers (friends, partners, and family members) looking for an emotional, last-minute-friendly surprise that feels handmade and opens effortlessly inside any mobile browser without installing an app.
- **Key Value**: Transforms ordinary text messages into a multi-scene, interactive keepsake—complete with a ribbon bow to pull, midnight countdown lock, cake ritual, poppable reason balloons, fairy-light photo lane, and wax-sealed letter—built in under two minutes and backed by real cloud persistence.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Homepage Discovery & Interactive Hero**
   - Visitors land on a crisp sticky header (`OurMoments` wordmark, single-line links for **Gifts**, **How it works**, **Help**, **My gifts**, and one primary **Make a gift** button; slides into a tidy drawer on mobile).
   - **Hero Split**: On the left (top on mobile), a physical hanging gift tag dangles from kraft twine with live spring-pendulum physics. Users can drag/flick the tag or tap to flip it (`"shh, inside: a bow to pull, a cake to cut, your letter"`), triggering a burst of tiny floating hearts. On the right, the **"Who is it for?"** name input updates the tag's handwritten recipient name in real time (defaulting to `Ananya`), triggers a gentle swing, and carries that name directly into the Birthday builder when clicking **Make the rest of the gift**.
   - **Occasion Wall ("Pick the occasion")**: An asymmetric pinned-paper gallery displaying all 8 cards tilted slightly with translucent striped washi tape and subtle rose shadows (**Birthday**, **Girlfriend**, **Best friend**, **Anniversary**, **Proposal**, **Apology**, **Photo puzzle**, and **Raksha Bandhan — coming soon**). Includes a **Show more** toggle on compact viewports just like the reference.
   - **How It Works ("Three steps, all on your phone")**: Interactive 3-step showcase with a realistic phone frame that smoothly cross-fades between **1. Fill it in**, **2. Watch it free**, and **3. Send the link** as users tap or scroll through each step.
   - **Customer Stories ("Messages we got after the gift was opened")**: Horizontal-scroll / grid strip of reconstructed WhatsApp and Instagram DM chat cards with blurred/hidden personal details, pinned with washi tape and accompanied by exact quote captions.
   - **Interactive FAQ ("Ask us anything before you pay")**: A tactile chat card styled like a real messaging window (`OurMoments · also on WhatsApp: +91 84348 44427`). Tapping any of the 9 question chips appends the question bubble and replies after a brief typing indicator.
   - **Make a Wish CTA**: A two-tier illustrated pastel birthday cake with a flickering flame and soft radial glow. Tapping the flame extinguishes it into rising curling smoke and confetti sparkles, paired with **"Make a wish first."** and the **Make a birthday gift** button.
   - **Help Postcard & Torn-Paper Footer**: A slightly tilted cream postcard (`"Paid but no link?"`) featuring dashed underline contact lines, a perforated pink postage stamp, and a circular postmark—flowing across a jagged torn-paper divider into the deep midnight-ink footer with **Gifts**, **Help**, and **Policies** columns.

2. **5-Step Birthday Gift Builder (`/birthday`)**
   - Draft state auto-saves locally so refreshing never wipes progress. If the user entered a name in the hero, Step 1 is pre-filled.
   - **Step 1 of 5 — Who's the birthday star?**: Their name (required), Your name (required), Turning age (optional), and Their birthday date (optional—enables the midnight countdown lock if set in the future).
   - **Step 2 of 5 — Pick their cake**: Visual selectable cards for **Midnight Chocolate**, **Strawberry Blush**, and **Vanilla Gold**, each with an illustrated preview.
   - **Step 3 of 5 — Fill the balloons**: Add 1–6 short reasons they're loved, plus **"Need a spark? Tap to use"** curated one-tap prompt chips.
   - **Step 4 of 5 — Hang up some memories**: Upload up to 5 photos with editable Polaroid captions (e.g., `"Goa, 2023"`), or click **Skip photos for now**. Uploaded photos are automatically resized and compressed client-side for fast cloud loading, with graceful inline validation for oversized or unsupported files.
   - **Step 5 of 5 — Write your birthday letter**: 500-character live-counted textarea with **"Need a spark? Tap to use"** letter starters, leading to **Bake the magic**.

3. **Multi-Scene Interactive Birthday Viewer (Preview & Live `/s/<id>`)**
   - **Crafting Transition**: Brief sparkling `"Crafting the surprise…"` reveal.
   - **Midnight Countdown Gate** *(only when birthday is in the future)*: Live tabular-numeral `Hours · Minutes · Seconds` countdown to `12:00 AM`, plus an **"…or peek right now →"** bypass.
   - **Cover Screen**: `"A surprise for <Name>"` with **Unwrap it** CTA and a sound toggle powering subtle, synthesized Web Audio API music-box chimes, balloon pops, and celebratory sparkles (no external audio files required).
   - **Pull-the-Ribbon Bow**: Interactive drag-down/release ribbon bow (`"pull & release"`) that stretches with spring tension and bursts open with confetti.
   - **Wish & Title Reveal**: Animated `"make a wish…"` -> `"Happy Birthday <Name>"` -> `"It's officially YOUR DAY"` sequence (tap anywhere to advance).
   - **Interactive Cake Ritual**: Renders the chosen flavor (`Midnight Chocolate`, `Strawberry Blush`, or `Vanilla Gold`). Recipients light/tap the candle, blow out the flame with smoke & sparkles, and tap/drag to cut a celebratory slice.
   - **Pop the Balloons**: Gently bobbing pastel balloons; tapping each pops it with particles, sound, and reveals the matching custom reason until finishing with `"…and a thousand more reasons"`.
   - **Memory Lane** *(shown when photos exist)*: Polaroid frames clipped to a glowing curved fairy-light string; recipients swipe or tap next/previous to inspect each photo and caption.
   - **Wax-Sealed Envelope & Finale**: `"One last thing… Someone wrote you a letter."` Tap to break the seal and unfold the handwritten-style letter signed with the sender's name, followed by the celebratory **HAPPY BIRTHDAY** finale and a **Make Your Own** link for recipients.
   - **Preview Bar & Free Direct Publish**: While in preview, a slim top bar (`PREVIEW MODE · ← Back`) lets creators jump back to edit any step, and the finale displays **Send the Surprise**. Clicking it signs in via Google if needed, saves the gift to Firestore, clears the local draft, and displays **"The surprise is ready!"** with one-click **Copy the link**, **Send on WhatsApp**, and **See what they'll see** actions.
   - **Expired State**: Any link opened more than 90 days after creation renders the faithful **"This surprise has floated away"** screen with a **Make Your Own** button.

4. **Interactive Occasion Demo Previews & Supporting Pages**
   - Clicking **Girlfriend**, **Best friend**, **Anniversary**, **Proposal**, **Apology**, or **Photo puzzle** opens a dedicated full-screen interactive demo showcasing that template's signature mechanic (e.g., 10-room memory switcher for Girlfriend, knock-three-times friendship museum for Best friend, golden vertical timeline for Anniversary, runaway "No" / celebratory "Yes" flow for Proposal, heartfelt envelope + closure prompt for Apology, and a real playable 3×3 sliding photo tile puzzle for Photo puzzle). Each demo includes a quiet `DEMO PREVIEW` header and a CTA to build the **Birthday** gift.
   - Clicking **Raksha Bandhan** opens the **Coming Soon** page featuring a shut illustrated door, an unlit clickable diya glow, and a validated email waitlist signup saved to the cloud.
   - **My Gifts** drawer/page lists the signed-in user's published gifts with live countdown of days remaining, quick **Open**, **Copy link**, and **Delete** controls.
   - **About us**, **Contact** (with working cloud-saved message form), and the six **Policy** pages (**Privacy**, **Terms**, **Refunds**, **Shipping**, **Cookies**, **Data deletion**) share the same paper-craft header, card container, and torn-paper footer so zero footer links are dead.

### Visual Identity & Theme

- **Aesthetic Direction**: Warm, tactile, handmade paper-craft scrapbook—soft blush paper surfaces, subtle organic grain, torn washi tape, slight natural card tilts (`-2.5deg` to `+2.5deg`), kraft twine, and perforated postage stamps. Feels personal and intimate rather than corporate or sterile.
- **Color Palette & Mood** *(Light, warm blush posture using exact reference tokens)*:
  - `--background` (`#FFF9FB`): Primary porcelain-blush paper canvas (~60% visual weight).
  - `--background-alt` (`#FFF5F7`): Soft alternating section tint (steps, candle CTA, help postcard band).
  - `--surface` (`#FFFFFF`): Crisp paper cards overlaid with subtle fractal-noise texture and rose-tinted soft elevation (`0 14px 30px -16px rgba(194,24,91,0.32)`).
  - `--primary` (`#E91E63`) & `--primary-dark` (`#C2185B`): Focused rose-magenta accent (~10% budget) strictly for the `Moments` half of the wordmark, primary CTAs, stamp borders, icons, and focus rings.
  - `--accent-coral` (`#FF6B6B`) & `--accent-gold` (`#FFD93D`): Celebratory highlights for candle glow, balloons, confetti, and Anniversary timeline.
  - `--muted-rose` (`#FFD1DC`) & `--border` (`#F5DDE5`): Washi tape stripes, dashed postcard lines, and hairline borders.
  - `--twine` (`#B9937A`): Hanging kraft string.
  - `--ink` (`#1A1A2E`): Deep midnight ink for display headings, high-contrast buttons/frames, and the torn-paper footer.
  - `--body` (`#4A4A6A`) & `--muted` (`#6B6B88`): Readable body copy and quiet captions tuned for WCAG AA (`>= 4.5:1`) contrast on light paper.
- **Typography & Hierarchy** *(2+1 font system)*:
  - **Display Serif**: `Young Serif` (400, `-0.01em` tracking, `line-height: 1.08`, `text-wrap: balance`) for hero headline (`clamp(2.25rem, 4.4vw, 3.5rem)`), section titles (`28px–52px`), and postage stamp numerals.
  - **Body & UI Sans**: `Outfit` (400, 500, 600, 700) for wordmark, navigation, readable prose (`15px–18px`, `1.55` line-height), builder inputs, and buttons.
  - **Handwritten Accent**: `Shantell Sans` (500, 600) strictly for personal handwritten moments—the hanging gift tag name, `"drag me, or tap to flip"`, `"make a wish, then tap the flame"`, and the recipient's birthday letter.
  - **Tabular Numerals**: `tabular-nums` on the midnight countdown timer, step progress counters, and character limits.
- **Component Styling & Layout**:
  - Centered responsive container (`max-width: 1080px`, scaling cleanly to `1240px` on `>= 1280px` and `1360px` on `>= 1536px` screens) so 1440px desktop viewports feel expansive and balanced with generous section rhythm.
  - Strict single-row 3-zone top bar on desktop (`<= 60px` on mobile, well under the 15% sticky cap) with `whitespace-nowrap shrink-0` on every link and CTA.
  - Custom inline SVG illustrations and CSS paper-craft compositions paired with a single small batch (up to 6) of bespoke generated editorial images for the occasion cards and sample demo memories—zero external hotlinks and graceful styled fallbacks everywhere.

### Interactive Feedback & Motion

- **Physics & Micro-Interactions**: Spring-damped pendulum + vertical stretch physics on the hero gift tag; smooth `rotateY(180deg)` 3D card flip; pull-and-release ribbon elasticity; confetti burst canvas on bow untie, candle blow-out, and proposal "Yes".
- **Compositor-Only & Snappy**: Routine hover/tap transitions settle in `140–200ms` using `cubic-bezier(0.16, 1, 0.3, 1)` and animate strictly `transform` and `opacity`. Subtle scroll-reveal entrance transitions keep all core content immediately accessible in the DOM.
- **Accessibility**: Full `@media (prefers-reduced-motion: reduce)` support disables pendulum sway, bobbing balloons, confetti loops, and flicker; visible `2px` `#E91E63` focus rings; keyboard support (`Enter`/`Space`) for flipping the tag, tapping FAQ chips, popping balloons, and opening the envelope; `>= 44px` mobile touch targets.
- **States & Recovery**: Clean loading spinners when fetching a shared gift or publishing; inline validation messages on forms (paired with icons and text, never color alone); friendly `"Gift not found"` and `"This surprise has floated away"` empty/expired screens; top-level error boundary and structured Firestore error alerts (including clear quota-exceeded messaging); transient confirmation toast on link copy and gift deletion.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Free Direct Publish (No Payment Gateway)**
  - *Chosen Approach*: Bypass all payment/UPI modals in the Birthday builder and publish directly to Firestore upon clicking **Send the Surprise**.
  - *Why*: Directly fulfills your confirmed preference and guarantees an end-to-end working publish flow with zero dead Razorpay/UPI stubs or credential blockers.
  - *Alternatives Considered*: Keeping a simulated checkout screen (rejected per your answer) or wiring real Razorpay keys (unnecessary for free direct publishing).

- **Decision 2 — Cloud Persistence & Uploaded Photo Storage**
  - *Chosen Approach*: Store compact gift metadata in Firestore (`gifts/{giftId}`) and store up to 5 optional uploaded photos as client-side resized/compressed WebP/JPEG images (`<= 560px`, kept compact) in individual write-once documents inside a dedicated subcollection (`gifts/{giftId}/photos/{photoIndex}`), while auto-saving in-progress drafts in `localStorage`.
  - *Why*: The built-in Firebase provisioning supplies Firestore and Auth (not Cloud Storage). Keeping compressed photos in separate immutable subcollection documents keeps the main gift document tiny (~1.5 KB), avoids Firestore's 1 MB per-document limit, prevents unnecessary write-unit billing during drafting, and lets recipients on any device see the exact uploaded photos via the shared link.
  - *Alternatives Considered*: Saving images in local server disk (lost on container restart), embedding all photos inside one document (risks hitting the 1 MB limit), or skipping photo upload persistence (breaks the core "hang up some memories" feature).

- **Decision 3 — Private Share Links Without Recipient Login**
  - *Chosen Approach*: Generate cryptographically random, 16-character alphanumeric gift IDs (`/s/<id>`). Firestore security rules allow unauthenticated **single-document reads (`get`)** by exact ID (for gifts and their `photos` subcollection) while **strictly forbidding collection listing (`list`)** by anyone except the authenticated creator querying their own `ownerId`. Gifts store zero PII (no emails or phone numbers—only display names, messages, and optional birthday date).
  - *Why*: Matches `ourmoments.live`'s frictionless recipient experience (tap WhatsApp link -> instant surprise, no login screen) while keeping strangers unable to browse or scrape other people's gifts, and protecting creator ownership with verified Google Sign-In on publish.
  - *Alternatives Considered*: Requiring recipients to sign in (ruins the surprise moment) or allowing completely anonymous unauthenticated writes (exposes the database to spam and prevents creators from managing or deleting their links).

- **Decision 4 — Birthday Full Flow vs. Interactive Occasion Demos**
  - *Chosen Approach*: Build the complete 5-step customizable builder + cloud publishing for **Birthday**, and build rich, playable interactive demo experiences for the other six live occasions (**Girlfriend**, **Best friend**, **Anniversary**, **Proposal**, **Apology**, **Photo puzzle**) plus the **Raksha Bandhan** waitlist page.
  - *Why*: Matches your confirmed scope—delivers deep, polished craftsmanship on every single Birthday scene without leaving dead links or shallow cards on the rest of the catalog.
  - *Alternatives Considered*: Redirecting the other six cards to static alert boxes (feels broken) or building seven full builders at once (exceeds confirmed scope).

- **Decision 5 — Self-Contained Clean Routing & Synthesized Audio**
  - *Chosen Approach*: Use clean path-based URLs (`/`, `/birthday`, `/s/<id>`, `/girlfriend`, etc.) backed by a lightweight SPA fallback server so opening or refreshing any shared link directly works reliably, and synthesize gentle music-box birthday notes, balloon pops, and sparkles via the browser's Web Audio API.
  - *Why*: Shared links look clean and authentic (`/s/...`), never 404 on hard refresh, and audio works offline/instantaneously with zero external media hosting dependencies.
  - *Alternatives Considered*: Relying on external MP3 URLs (fragile and prone to CORS/blocking) or hash-only URLs (less clean when sharing).

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                         Browser (React + Vite SPA)                        │
│                                                                           │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │  App Shell (Error Boundary · Firebase Auth Gate · Toast · Router)   │  │
│  └───────────────┬──────────────┬──────────────┬───────────────────────┘  │
│                  │              │              │                          │
│     ┌────────────▼──┐    ┌──────▼──────┐ ┌─────▼───────────────────────┐  │
│     │   Homepage    │    │  Birthday   │ │   Viewer, Demos & Pages     │  │
│     │               │    │   Builder   │ │                             │  │
│     │ • Sticky Bar  │    │ (5 Steps)   │ │ • Birthday Viewer (Preview  │  │
│     │ • Swing Tag   │    │ • Local     │ │   & Live /s/<id> · 90d exp) │  │
│     │   Hero        │    │   Draft     │ │ • Publish & Share Modal     │  │
│     │ • Occasion    │    │ • Photo     │ │ • 6 Playable Occasion Demos │  │
│     │   Wall (8)    │    │   Compress  │ │ • Raksha Bandhan Waitlist   │  │
│     │ • 3-Step Ph.  │    │ • Spark     │ │ • My Gifts Dashboard        │  │
│     │ • Chat Stories│    │   Prompts   │ │ • About / Contact / Policies│  │
│     │ • FAQ Chat    │    └──────┬──────┘ └─────┬───────────────────────┘  │
│     │ • Candle CTA  │           │              │                          │
│     │ • Help Card & │           └──────┬───────┘                          │
│     │   Torn Footer │                  │                                  │
│     └───────────────┘    ┌─────────────▼───────────────────────────────┐  │
│                          │ Shared Utilities                            │  │
│                          │ • Web Audio Synth (chime, pop, whoosh)      │  │
│                          │ • Canvas Confetti & Image Compressor        │  │
│                          │ • Firestore Service & Validation Helpers    │  │
│                          └─────────────┬───────────────────────────────┘  │
└────────────────────────────────────────┼──────────────────────────────────┘
                                         │ Firebase Web SDK
                                         ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                    Firebase (Provisioned Cloud Backend)                   │
│                                                                           │
│  ┌─────────────────────────┐       ┌───────────────────────────────────┐  │
│  │ Firebase Authentication │       │ Cloud Firestore (Enterprise)      │  │
│  │ • Google Sign-In Popup  │       │ • Hardened Security Rules         │  │
│  │   (publish & My Gifts)  │       │ • gifts/{giftId}                  │  │
│  └─────────────────────────┘       │   └── photos/{photoIndex}         │  │
│                                    │ • waitlist/{entryId}              │  │
│                                    │ • supportMessages/{messageId}     │  │
│                                    └───────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State

- **`gifts/{giftId}`** *(public `get` by 16-char ID; `list` restricted to `ownerId == current user`; `create` / `delete` restricted to verified owner; immutable after creation)*
  - `ownerId`: creator's verified Firebase user ID.
  - `template`: `"birthday"`.
  - `recipientName` (1–40 chars), `senderName` (1–40 chars).
  - `turningAge` (optional, 1–3 chars / number string).
  - `birthdayDate` (optional `YYYY-MM-DD` string for midnight countdown).
  - `cakeFlavor`: `"chocolate" | "strawberry" | "vanilla"`.
  - `balloons`: bounded list of 1–6 short strings (each `<= 120` chars).
  - `letter`: string (`<= 500` chars).
  - `photoCount`: integer `0–5`.
  - `createdAt`: server timestamp (`request.time`).
  - `expiresAt`: timestamp set to `createdAt + 90 days` (checked in UI to show the expired screen).
- **`gifts/{giftId}/photos/{photoIndex}`** *(public `get` when parent gift exists; `create` / `delete` restricted to verified parent gift owner; write-once)*
  - `ownerId`: matches parent gift's `ownerId`.
  - `index`: integer `0–4`.
  - `dataUrl`: compressed JPEG/WebP data URI (`<= 160,000` chars).
  - `caption`: optional string (`<= 80` chars).
  - `createdAt`: server timestamp.
- **`waitlist/{entryId}`** *(write-only `create` with strict validation; no public or user reads to isolate email PII)*
  - `product`: `"rakshabandhan"`.
  - `email`: validated email string (`<= 120` chars).
  - `createdAt`: server timestamp.
- **`supportMessages/{messageId}`** *(write-only `create` with strict validation; no public or user reads to isolate PII)*
  - `name` (1–80 chars), `contact` (email or phone, 3–120 chars), `message` (5–1000 chars), `createdAt` (server timestamp).
- **Client-Side Local State**
  - Active Birthday draft (autosaved cleanly to `localStorage`, never written to Firestore on keystrokes).
  - Hero preview name (shared into Step 1 when launching the builder).
  - Auth readiness & current user profile, active viewer scene index, popped balloon IDs, sound mute preference, and toast notification queue.

### Interactive Component & State Mapping

| Surface / Component | User Interaction | State / Data Transition |
| :--- | :--- | :--- |
| **Sticky Header & Mobile Drawer** | Tap nav anchor, menu toggle, or **Make a gift** | Smooth-scrolls on homepage or routes to `/` + target section; opens/closes slide-over drawer with `Escape` support. |
| **Hanging Gift Tag Hero** | Type name, drag/flick tag, tap tag, press `Enter`/`Space` | Live-updates tag recipient text (with auto-sizing for long names), applies spring velocity impulse, toggles 3D flip + spawns floating heart burst. |
| **Occasion Wall (8 Cards)** | Click any card or **Show more** | Routes Birthday to `/birthday`, 6 live templates to their interactive demo route, Raksha Bandhan to `/coming-soon`; toggles collapsed mobile list. |
| **3-Step Phone Showcase** | Tap step 1, 2, or 3 | Switches active step highlight and cross-fades the embedded phone screen visual (Form -> Preview -> WhatsApp Link). |
| **FAQ Chat Window** | Tap any of the 9 question chips | Marks chip asked, appends outgoing bubble, shows brief typing dots, appends matching answer bubble, and auto-scrolls thread. |
| **Wish Candle CTA** | Tap candle flame | Transitions flame to extinguished, triggers rising smoke + confetti burst, swaps hint to `"wish made — now send theirs"`. |
| **Birthday Builder (Steps 1–5)** | Edit inputs, pick cake, tap spark chips, upload/remove photos, reorder/caption | Validates current step inline before enabling **Continue**; compresses images via offscreen canvas; persists draft to `localStorage`. |
| **Birthday Viewer** | Peek countdown, unwrap, drag bow, cut cake, pop balloons, swipe photos, open letter, toggle sound | Advances scene state machine cleanly; triggers Web Audio cues when unmuted; enforces midnight lock if `birthdayDate` is in the future. |
| **Publish & Share Modal** | Click **Send the Surprise**, **Copy**, **WhatsApp**, **Preview live** | Triggers Google Sign-In popup if signed out; batch-writes gift + photo docs to Firestore; copies real `/s/<id>` URL with toast; formats WhatsApp share link. |
| **6 Occasion Demos** | Knock museum door, flip rooms, scrub timeline, chase/click Proposal buttons, slide 3×3 puzzle tiles | Pure client-side interactive state machines delivering complete, playable previews with reset and exit/build actions. |
| **My Gifts Page** | Sign in, copy link, open gift, delete gift | One-time bounded query (`where ownerId == uid`, `orderBy createdAt desc`, `limit 25`); batch-deletes gift + photo docs with inline confirmation. |

### Key Sequences & Integrations

- **Publishing a Birthday Gift**:
  1. Creator completes Steps 1–5 -> enters **Preview Mode** -> clicks **Send the Surprise**.
  2. If not signed in, app opens Google Sign-In via popup (`signInWithPopup`).
  3. App generates a 16-character random slug, validates all fields against the shared schema limits, and commits an atomic Firestore write batch (`gifts/{id}` + each `gifts/{id}/photos/{i}`).
  4. On success, clears the local draft and opens **The surprise is ready!** with the live share URL (`<origin>/s/<id>`).
  5. On failure (e.g., offline, permission error, or quota exceeded), keeps the draft intact and displays a clear inline recovery message.
- **Opening a Shared Gift (`/s/<id>`)**:
  1. Fetches `gifts/{id}` via a single `getDoc` call (plus `photos` subcollection if `photoCount > 0`).
  2. If missing -> renders friendly not-found screen with link to create one.
  3. If `now > expiresAt` -> renders **"This surprise has floated away"**.
  4. Otherwise -> launches the interactive Birthday Viewer directly (no login required), starting with the midnight countdown if `birthdayDate` is still upcoming.
- **Firebase Blueprint & Security Rules Workflow**:
  - Provision Firestore and Auth via the platform setup flow, connect using the generated project config and explicit `firestoreDatabaseId`, and run a single startup connectivity check.
  - Define the complete schema in the Firebase blueprint, author and audit hardened Firestore security rules (enforcing default-deny, strict key/type/size checks, `isValidId` path hardening, server timestamp checks, no `list` scraping, and zero PII reads on waitlist/support collections), lint the rules with the Firebase security-rules ESLint plugin, and deploy them before finishing.
