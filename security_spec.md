# OurMoments Firestore Security Specification

## Data Invariants

1. **Account-Free Write-Once Publishing**: Per user request, creating a gift (`gifts` + atomic `photos` / `audio` subcollections), joining the `waitlist`, or submitting a `supportMessages` entry requires no sign-in. Every collection is strictly immutable after creation (`allow update, delete: if false;`) so recipients opening a share link cannot tamper with or delete a sender's gift.
2. **Private Share Links Without Scraping**: Recipients open a gift only via an exact, cryptographically random 18-character ID (`allow get` for `giftId` matching `^[a-zA-Z0-9_-]{12,64}$`). `gifts` stores zero PII. Collection listing (`allow list`) is disabled on `gifts`, `photos`, and `audio` to prevent enumeration or scraping.
3. **Strict Atomic Subcollections**: Every `GiftPhoto` (`photoId` in `0..4`) and `GiftAudioChunk` (`chunkId` in `0..9`) requires `!exists(parent) && existsAfter(parent)` so subcollection docs can only be created inside the exact same `writeBatch` as the parent `Gift` (preventing orphans or late injection into an existing gift), and checks `index < photoCount` / `index < audioChunkCount` (plus `musicMode == 'custom'` for audio).
4. **Music Field Consistency**: When `musicMode == 'custom'`, `musicTitle` is 1–80 chars, `audioMime` is in the strict allow-list (`audio/mpeg`, `audio/mp4`, `audio/wav`, `audio/ogg`, `audio/webm`, `audio/aac`), and `audioChunkCount` is `1..10`. For all other modes (`musicbox`, `lullaby`, `warm`, `none`), `musicTitle == ''`, `audioMime == ''`, and `audioChunkCount == 0`.
5. **Strict PII Isolation**: `waitlist` (emails) and `supportMessages` (contact info) are write-only from the client (`allow read, update, delete: if false;`).
6. **Temporal Integrity**: `createdAt` must equal `request.time`. `expiresAt` on `Gift` must be a timestamp strictly after `request.time` and no more than 91 days in the future.
7. **Strict Keys & Volumetric Bounds**: Every `create` checks both `hasAll` and `hasOnly` against the exact entity keys declared in `firebase-blueprint.json`, enforces `.size()` on every string and array, validates every balloon element (1..6, each 1..120 chars), caps `photoCount` at `0..5` (each `<= 180,000` chars with `data:image/` prefix), and caps `audioChunkCount` at `0..10` (each chunk `<= 180,000` chars).

## The "Dirty Dozen" Adversarial Payloads (All Must Be Denied)

1. **Shadow / Ghost Field Injection**: Valid gift payload with extra field `paid: true` or `ownerId: 'uid_x'`.
2. **Short / Predictable Gift ID Poisoning**: Creating `/gifts/abc` (`size < 12`) or `/gifts/bad id!@#`.
3. **Oversized Letter / Resource Exhaustion**: `letter` string of length `501` or `1MB`.
4. **Unbounded Balloon Array**: `balloons` array containing 7 items (exceeds `6`) or `balloons: []` (below `1`).
5. **Invalid Balloon Element Type / Length**: `balloons: [12345]` (non-string) or a 200-char element.
6. **Spoofed Expiry / Backdated Timestamp**: `createdAt` set to client date or `expiresAt` set 10 years in the future.
7. **Mismatched Music Mode & Chunk Count**: `musicMode: 'custom'` with `audioChunkCount: 0`, or `musicMode: 'musicbox'` with `audioChunkCount: 3`.
8. **Invalid Audio MIME Type**: `musicMode: 'custom'` with `audioMime: 'text/html'` or `'application/javascript'`.
9. **Oversized Audio Chunk / Bad Chunk Index**: Audio chunk `data` exceeding `180,000` chars, `chunkId: '10'`, or `index >= parent.audioChunkCount`.
10. **Orphaned or Late-Injected Photo / Audio**: Creating `/gifts/{id}/photos/0` or `/gifts/{id}/audio/0` when parent does not exist in the batch or already existed before the batch.
11. **Bad Photo Data URI / Oversized Photo**: `dataUrl` exceeding `180,000` chars or using `https:` / `javascript:` instead of `data:image/`.
12. **PII Read, List Scraping, Update, or Delete**: Any client attempting `getDoc('/waitlist/...')`, `getDoc('/supportMessages/...')`, `getDocs('/gifts')`, `updateDoc('/gifts/{id}', ...)`, or `deleteDoc('/gifts/{id}')`.
