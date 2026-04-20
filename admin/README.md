# Roots Admin Dashboard

Web panel for moderators and admins.

## Features

- Email/password admin login (Firebase Auth)
- Role gating via `users/{uid}.role == admin`
- CRUD screens for:
  - `stories_metadata` and `stories_content` (dual-write using shared `storyId`)
  - `rituals`
  - `festivals`
- Story form validation:
  - Required fields with inline errors
  - Language dropdown
  - Tag chip editor (add/remove)
- Edit/update and delete actions for all content types
- Moderation queue workflow:
  - Reads `moderation_queue`
  - Approve/reject actions via Cloud Function `moderateContent`
  - Writes audit events to `audit_logs`
- Users directory view for admin oversight

## Setup

1. Copy `.env.example` to `.env` and fill Firebase web config values
2. Ensure your admin account has `role: admin` in Firestore `users` collection
3. Run:
   - `npm install`
   - `npm run dev`
