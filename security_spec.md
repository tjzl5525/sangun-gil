# Security Specification: 산군의 길 (Trail of the Mountain Tiger)

## 1. Data Invariants
1. **Owner-Only Profile Isolation**: A `/users/{userId}` document can only be read, created, or updated by `request.auth.uid == userId`. No email or PII is stored in Firestore.
2. **Zero Self-Promotion on Signup**: On `/users/{userId}` creation, `tier` MUST be `'초보자'`, `totalExp` MUST be `0`, `certCount` MUST be `0`, and `certifiedMountainIds` MUST be empty `[]`.
3. **Monotonic Progression & Action Partitioning**: Updates to `/users/{userId}` are strictly partitioned into `UpdateNickname` or `RecordCertificationProgress`, `createdAt` and `uid` are immutable, and `updatedAt == request.time`.
4. **Master Gate & Atomic Certification**: Creating `/users/{userId}/certifications/{certId}` requires the parent `/users/{userId}` document to exist and match `request.auth.uid`, and enforces atomic batch increment via `getAfter()` so certifications cannot be forged without matching user progression.
5. **Immutable Summit Records**: Certifications are terminal once recorded (`allow update, delete: if false`).

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Cross-User Profile Read**: Unauthenticated or user B attempting `get /users/userA`.
2. **Privilege Escalation on Create**: User A creating `/users/userA` with `tier: "산군", totalExp: 9999`.
3. **Ghost Field Injection**: User A creating `/users/userA` with extra `isAdmin: true`.
4. **Spoofed UID**: User A creating `/users/userA` with `uid: "userB"`.
5. **Client Timestamp Forgery**: User A creating `/users/userA` with client-supplied past `createdAt`.
6. **Immutable `createdAt` Mutation**: User A updating `/users/userA` attempting to alter `createdAt`.
7. **Arbitrary EXP Jump**: User A updating `/users/userA` increasing `totalExp` by `+5000` in one step.
8. **Malformed Document ID Poisoning**: User A writing `/users/userA/certifications/../../bad$id`.
9. **Oversized String Poisoning**: User A writing `nickname` with 1,000 characters.
10. **Orphan Certification Without Batch Parent Increment**: User A creating `/users/userA/certifications/c1` outside an atomic batch incrementing `certCount`.
11. **Mutating Completed Certification**: User A attempting to `update` or `delete` `/users/userA/certifications/c1`.
12. **Cross-User Collection List**: User B attempting `list /users/userA/certifications`.
