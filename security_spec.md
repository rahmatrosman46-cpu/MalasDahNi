# Security Specification — Malasdahni Firestore Rules

## 1. Data Invariants
1. Every document under `/users/{userId}/...` is strictly owned by `userId`, which must equal `request.auth.uid` with `request.auth.token.email_verified == true`.
2. Users cannot read, list, create, update, or delete another user's profile, receipts, or warranties.
3. Document IDs (`userId`, `receiptId`, `warrantyId`, `docId`) must match `^[a-zA-Z0-9_\\-]+$` and have length `<= 128` (`<= 64` for receipts/warranties).
4. `userId` and `createdAt` are immutable on update. `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
5. No shadow/unrecognized fields allowed (`keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update).
6. All string fields enforce explicit `.size()` bounds; `items` array is bounded to `.size() <= 50`.

## 2. Dirty Dozen Attack Payloads (All Expected: PERMISSION_DENIED)
1. Unauthenticated read of `/users/u1/receipts/r1`.
2. Authenticated user `u2` reading `/users/u1/receipts/r1`.
3. Unverified email user (`email_verified: false`) creating a receipt.
4. Spoofed `userId` field (`userId: 'u2'` when `request.auth.uid == 'u1'`) on receipt create.
5. Shadow field injection (`isAdmin: true`) in receipt create payload.
6. Oversized `merchant` string (> 100 chars) or oversized `receiptId` (> 64 chars).
7. Client-forged `createdAt` timestamp (`createdAt != request.time`).
8. Mutating `userId` or `createdAt` during receipt update.
9. Invalid `category` enum value (`'Crypto'`) on receipt or warranty.
10. Unbounded `items` array (> 50 items) on receipt create.
11. Reading another user's PII profile document `/users/u1/profile/settings`.
12. `list` query on `/users/u1/receipts` by user `u2`.
