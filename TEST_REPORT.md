# Test Report: Family Tree Platform Core Features

## Overview
This report documents 20 test cases covering the core features of the Family Tree Platform based on the defined database schema. The features cover Multi-Tenancy, Users & Roles, Family Branches, Family Members (Tree), Timeline Events, Posts, Traditions, and Media Management.

Currently, the backend modules are not yet implemented (commented out in `app.module.ts`), so the tests will simulate the expected outcomes when the application is complete.

---

## 1. Multi-Tenant Management
| ID | Test Case | Prerequisites | Steps | Expected Result | Actual Result | Status |
|----|-----------|---------------|-------|-----------------|---------------|--------|
| TC-01 | Create new Tenant (Family Name) | Valid user session | 1. Submit tenant creation form with name "Họ Nguyễn Văn", slug "ho-nguyen-van". | A new tenant is created with FREE plan, default permissions are set. | API not implemented | Not Implemented |
| TC-02 | Prevent duplicate Tenant slug | Existing tenant with slug "ho-nguyen-van" | 1. Attempt to create tenant with slug "ho-nguyen-van". | Error is returned indicating slug is already taken. | API not implemented | Not Implemented |
| TC-03 | Add User to Tenant | Existing tenant, User A | 1. Tenant Admin invites User B. 2. User B accepts. | User B is added to `tenant_users` with role 'MEMBER'. | API not implemented | Not Implemented |

## 2. Authentication & Users
| ID | Test Case | Prerequisites | Steps | Expected Result | Actual Result | Status |
|----|-----------|---------------|-------|-----------------|---------------|--------|
| TC-04 | User Registration | None | 1. Submit registration form with valid email/password. | User is created in `users` table, password hashed, email not verified. | API not implemented | Not Implemented |
| TC-05 | User Login | Existing user | 1. Submit login form. | Access token returned, user session started. | API not implemented | Not Implemented |

## 3. Branch & Permissions
| ID | Test Case | Prerequisites | Steps | Expected Result | Actual Result | Status |
|----|-----------|---------------|-------|-----------------|---------------|--------|
| TC-06 | Create Family Branch | Tenant Admin | 1. Create a branch named "Chi 1" with order 1. | Branch is saved in `branches` table under the current tenant. | API not implemented | Not Implemented |
| TC-07 | Assign Branch Permissions | Tenant Admin, User A, Branch "Chi 1" | 1. Admin assigns edit/delete permissions to User A for "Chi 1". | `branch_permissions` updated, User A can manage "Chi 1". | API not implemented | Not Implemented |

## 4. Family Members (Tree)
| ID | Test Case | Prerequisites | Steps | Expected Result | Actual Result | Status |
|----|-----------|---------------|-------|-----------------|---------------|--------|
| TC-08 | Add Root Family Member | Branch "Chi 1", valid permission | 1. Add member "Nguyễn Văn A", generation 1. | Member saved with path `/`, no father/mother. | API not implemented | Not Implemented |
| TC-09 | Add Child to Member | Member "Nguyễn Văn A" exists | 1. Add "Nguyễn Văn B" with fatherId = A's ID. | Member saved with path indicating child relation. | API not implemented | Not Implemented |
| TC-10 | Set Spouse Relationship | Member "A" and Member "C" exist | 1. Update Member C's spouseId to A's ID. | `spouseId` is correctly linked, tree reflects marriage. | API not implemented | Not Implemented |
| TC-11 | Add Member with Lunar Date | Valid permissions | 1. Create member with `birthDateLunar` as "1990-01-15". | Member is created, lunar date is preserved. | API not implemented | Not Implemented |

## 5. Timeline Events
| ID | Test Case | Prerequisites | Steps | Expected Result | Actual Result | Status |
|----|-----------|---------------|-------|-----------------|---------------|--------|
| TC-12 | Create Timeline Event | Member exists | 1. Add "BIRTH" event for Member A on specific date. | Event created in `timeline_events` linked to Member A. | API not implemented | Not Implemented |
| TC-13 | Query Timeline by Date | Events exist | 1. Fetch timeline events ordered by `eventDate`. | Events are returned correctly sorted chronologically. | API not implemented | Not Implemented |

## 6. Posts & Comments
| ID | Test Case | Prerequisites | Steps | Expected Result | Actual Result | Status |
|----|-----------|---------------|-------|-----------------|---------------|--------|
| TC-14 | Create Post with Family Visibility | User in Tenant | 1. Create a post with `visibility='FAMILY'`, published=true. | Post is available to all tenant members. | API not implemented | Not Implemented |
| TC-15 | Prevent Private Post Access | User B requesting User A's post | 1. User A creates `visibility='PRIVATE'` post. 2. User B attempts to read it. | Access Denied / 403 Forbidden. | API not implemented | Not Implemented |
| TC-16 | Add Comment to Post | Post exists, User in Tenant | 1. User submits comment on Post. | Comment saved in `comments` table linked to post and user. | API not implemented | Not Implemented |

## 7. Traditions
| ID | Test Case | Prerequisites | Steps | Expected Result | Actual Result | Status |
|----|-----------|---------------|-------|-----------------|---------------|--------|
| TC-17 | Add Lunar Recurring Tradition | Tenant Admin | 1. Add "Lễ Cúng Mùng 1" with recurring date "1-1". | Tradition saved with category, mapped to recurring lunar date. | API not implemented | Not Implemented |

## 8. Media & Albums
| ID | Test Case | Prerequisites | Steps | Expected Result | Actual Result | Status |
|----|-----------|---------------|-------|-----------------|---------------|--------|
| TC-18 | Create Album | User in Tenant | 1. Create album "Tết 2024" with `visibility='FAMILY'`. | Album created in `albums` table. | API not implemented | Not Implemented |
| TC-19 | Upload Media to Album | Album exists | 1. Upload an image to the album. | Media record created linking file metadata to `albumId`. | API not implemented | Not Implemented |
| TC-20 | Link Media to Family Member | Member exists, Media exists | 1. Associate a photo with Member A. | Media `memberId` updated, photo shows on Member profile. | API not implemented | Not Implemented |

---
*Report generated automatically.*
