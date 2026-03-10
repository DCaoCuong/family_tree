# Development Plan to Fix Failed Tests

## Overview
All 20 test cases in `TEST_REPORT.md` currently fail with the status "Not Implemented" because the NestJS API modules are commented out in `apps/api/src/app.module.ts` and the corresponding controllers, services, and Drizzle ORM queries are not yet written.

This development plan breaks down the work into sequential phases to implement the missing functionality and pass the test suite.

---

## Phase 1: Core Foundation (Auth & Tenancy)
**Target Tests:** TC-01 to TC-05

1. **Database Setup**
   - Ensure Drizzle ORM is properly configured in the `apps/api` module.
   - Run `pnpm db:generate` and `pnpm db:push` to create the schema.

2. **AuthModule (`apps/api/src/auth`)**
   - Implement JWT-based authentication.
   - **TC-04**: Create `POST /auth/register` (hash password, insert into `users`).
   - **TC-05**: Create `POST /auth/login` (verify password, return access token).

3. **TenantsModule (`apps/api/src/tenants`)**
   - **TC-01**: Create `POST /tenants` (create tenant, set current user as OWNER).
   - **TC-02**: Add unique constraint error handling for tenant slug.
   - **TC-03**: Create `POST /tenants/:id/users` (invite user to tenant, create `tenant_users` record).
   - *Action:* Uncomment `AuthModule` and `TenantsModule` in `app.module.ts`.

---

## Phase 2: Family Tree Structure
**Target Tests:** TC-06 to TC-11

1. **BranchesModule (`apps/api/src/branches`)**
   - **TC-06**: Create `POST /branches` (create branch linked to tenant).
   - **TC-07**: Create `POST /branches/:id/permissions` (assign `branch_permissions` to user).

2. **FamilyTreeModule (`apps/api/src/family-tree`)**
   - **TC-08**: Create `POST /members/root` (insert member with path `/`, no parents).
   - **TC-09**: Create `POST /members/:id/children` (insert member with `fatherId` or `motherId`).
   - **TC-10**: Create `PUT /members/:id/spouse` (update `spouseId` for a member).
   - **TC-11**: Ensure the Drizzle schema and DTOs correctly handle lunar dates (`birthDateLunar`, `deathDateLunar`).
   - *Action:* Uncomment `BranchesModule` and `FamilyTreeModule` in `app.module.ts`.

---

## Phase 3: Events & Traditions
**Target Tests:** TC-12, TC-13, TC-17

1. **TimelineModule (`apps/api/src/timeline`)**
   - **TC-12**: Create `POST /timeline` (insert `timeline_events` linked to a member).
   - **TC-13**: Create `GET /timeline?tenantId=...&sortBy=eventDate` (query and sort events).

2. **TraditionsModule (`apps/api/src/traditions`)**
   - **TC-17**: Create `POST /traditions` (insert `traditions` with lunar recurring date format).
   - *Action:* Uncomment `TimelineModule` and `TraditionsModule` in `app.module.ts`.

---

## Phase 4: Social & Media
**Target Tests:** TC-14, TC-15, TC-16, TC-18, TC-19, TC-20

1. **PostsModule (`apps/api/src/posts`)**
   - **TC-14**: Create `POST /posts` (insert post with `visibility='FAMILY'`).
   - **TC-15**: Implement row-level security or application-level checks in `GET /posts/:id` to deny access to `PRIVATE` posts from unauthorized users.
   - **TC-16**: Create `POST /posts/:id/comments` (insert into `comments` table).

2. **AlbumsModule (`apps/api/src/albums`)**
   - **TC-18**: Create `POST /albums` (insert album with visibility settings).

3. **MediaModule (`apps/api/src/media`)**
   - **TC-19**: Create `POST /media/upload` (handle file upload, save metadata linked to `albumId`).
   - **TC-20**: Create `PUT /media/:id/link` (update `memberId` to link media to a family profile).
   - *Action:* Uncomment `PostsModule`, `AlbumsModule`, and `MediaModule` in `app.module.ts`.

---

## Execution Strategy

1. For each module, we will follow the standard NestJS architecture: Controller -> Service -> Repository (Drizzle).
2. Write unit/e2e tests in NestJS (using Jest) for each endpoint matching the functional tests defined in `TEST_REPORT.md`.
3. After completing a phase, update the "Actual Result" and "Status" columns in `TEST_REPORT.md` to "Passed".