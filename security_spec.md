# Drift Wave Home Security — Firestore Security Specification

## 1. Data Invariants
1. **QuoteRequest Integrity**: A visitor can only create a `QuoteRequest` with `status == "new"`, `source == "website_quote_quiz"`, `notes == ""`, bounded strings, valid allowlisted `propertyType` / `openings` / `interests`, and server-enforced `createdAt == request.time` & `updatedAt == request.time`.
2. **PII Confidentiality**: Visitors and signed-in non-admin users can NEVER read, list, update, or delete any document in `/quoteRequests/{requestId}`. Only verified staff admins (`isAdmin()`) have read/list/update/delete access.
3. **Immutable Lead Submission Fields**: When a staff admin updates a `QuoteRequest`, only `status`, `notes`, and `updatedAt` may change; customer contact details (`name`, `email`, `phone`, `propertyType`, `openings`, `interests`, `source`, `createdAt`) remain immutable.
4. **Admin Isolation**: Non-admin signed-in users cannot list `/admins`, cannot create or promote themselves in `/admins/{uid}`, and cannot read other staff accounts.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated `get` on `/quoteRequests/req_1`** -> `PERMISSION_DENIED` (PII read blocked).
2. **Signed-in non-admin `list` on `/quoteRequests`** -> `PERMISSION_DENIED` (pipeline scraping blocked).
3. **Visitor `create` with `status: "won"`** -> `PERMISSION_DENIED` (must start as `"new"`).
4. **Visitor `create` with `notes: "Pre-approved discount"`** -> `PERMISSION_DENIED` (`notes` must be `""`).
5. **Visitor `create` with ghost field `isAdmin: true`** -> `PERMISSION_DENIED` (`hasOnly` rejects unknown keys).
6. **Visitor `create` with client-forged `createdAt` in the past** -> `PERMISSION_DENIED` (must equal `request.time`).
7. **Visitor `create` with 5KB `name` string** -> `PERMISSION_DENIED` (`size() <= 120` boundary check).
8. **Visitor `create` with invalid `interests: ["nuclear_laser"]`** -> `PERMISSION_DENIED` (`hasOnly` allowlist rejects).
9. **Visitor `create` with empty `interests: []`** -> `PERMISSION_DENIED` (`size() >= 1` required).
10. **Signed-in non-admin `update` on `/quoteRequests/req_1`** -> `PERMISSION_DENIED` (`isAdmin()` required).
11. **Admin `update` attempting to alter `phone` or `createdAt`** -> `PERMISSION_DENIED` (`affectedKeys().hasOnly(['status', 'notes', 'updatedAt'])`).
12. **Unverified email spoofing bootstrapped admin (`email_verified: false`)** -> `PERMISSION_DENIED` (`request.auth.token.email_verified == true` enforced).
