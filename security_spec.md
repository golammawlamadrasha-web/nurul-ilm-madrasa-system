# Security Specification — Nurul Ilm Madrasa ERP

## 1. Data Invariants
1. Every `/users/{userId}` document belongs strictly to `userId == request.auth.uid` (PII isolation). Users cannot self-assign `admin` role on create or update their `role` field.
2. Every `/workspaces/{workspaceId}` document must have `ownerId == request.auth.uid` on create and remain immutable on update.
3. Every `/workspaces/{workspaceId}/modules/{moduleId}` subcollection document requires the parent workspace to exist and belong to `request.auth.uid` (Master Gate relational sync).
4. All writes require `request.auth.token.email_verified == true`.
5. All document IDs match `^[a-zA-Z0-9_\-]+$` and are `<= 128` characters.
6. All timestamps (`createdAt`, `updatedAt`) are strictly validated against `request.time`.
7. Bootstrapped admin (`golammawlamadrasha@gmail.com`) is only trusted when `request.auth.token.email_verified == true`.

## 2. Dirty Dozen Attack Payloads (All Expected: PERMISSION_DENIED)
1. Unauthenticated read of `/users/victimUid`.
2. Authenticated non-owner read of `/users/victimUid`.
3. Self-assigning `role: "admin"` during `/users/{uid}` creation.
4. Injecting shadow field `isVerified: true` into `/workspaces/{id}`.
5. Spoofed `ownerId` different from `request.auth.uid` on `/workspaces/{id}` create.
6. Unverified email (`email_verified: false`) pretending to be `golammawlamadrasha@gmail.com`.
7. Mutating immutable `ownerId` or `createdAt` during `/workspaces/{id}` update.
8. Creating `/workspaces/{id}/modules/core` when parent workspace does not exist or belongs to another user.
9. Passing invalid `moduleKey: "unknown"` into `/workspaces/{id}/modules/core`.
10. Passing a 1.5KB junk string as `{workspaceId}` or `nameBn`.
11. Unscoped `list` query against `/workspaces` returning another user's workspaces.
12. Passing a forged past `updatedAt` timestamp instead of `request.time`.
