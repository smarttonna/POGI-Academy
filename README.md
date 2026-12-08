# POGI Academy — NCLEX-RN® Practice Platform

Original NCLEX-RN practice questions with Next Generation NCLEX (NGN) item types, NCSBN-style partial credit scoring, Client Needs & NCJMM analytics, and an RN clinical review workflow.

## What's Included (Pilot v0.1)
- **30 original NCLEX-RN questions** in `content/questions/batch-001.json` covering all 8 Client Needs categories and all 7 item formats (MCQ, SATA, Ordered Response, Matrix/Grid, Drop-down Cloze, Highlight, Bow-tie, Trend) plus a 6-step unfolding Heart Failure case study.
- **Practice Mode & Timed Exam Mode** with split-screen client chart exhibits, flagging, and option-by-option rationales.
- **RN Review Panel** (`/review`) for approving, publishing, or rejecting questions and exporting reviewed JSON back to Git.
- **Firebase Auth + Firestore** ready with strict security rules (`firestore.rules`), plus an automatic **Local Demo Mode** when `.env.local` is not configured yet.

## Quick Start (Local)
```bash
npm install
npm run dev
```
Open the URL shown in the terminal. Without `.env.local`, the app runs in Local Demo Mode so you and your sister can test both Student view and RN Reviewer view right away.

## Connect Firebase (Phase 1)
1. In the [Firebase Console](https://console.firebase.google.com), create or select your project, enable **Authentication** (Email/Password + Google), and create a **Cloud Firestore** database.
2. Copy `.env.example` to `.env.local` and paste your Firebase Web App config keys.
3. Deploy the security rules and indexes:
   ```bash
   npx -y firebase-tools@latest login
   npx -y firebase-tools@latest use <YOUR_PROJECT_ID>
   npx -y firebase-tools@latest deploy --only firestore:rules,firestore:indexes
   ```
4. Upload the questions to Firestore:
   ```bash
   npm install -D firebase-admin
   GOOGLE_APPLICATION_CREDENTIALS=./service-account.json node scripts/seed-firestore.mjs
   ```
5. In Firestore Console → `users/{your_sister_uid}`, set `role` to `"reviewer"` so she can access `/review` and publish approved questions.

## Deploy to Vercel
1. Push this repo to GitHub.
2. Import the repository in [Vercel](https://vercel.com) (Vite is auto-detected; `vercel.json` handles SPA routes).
3. Add the `VITE_FIREBASE_*` environment variables in Vercel Project Settings → Environment Variables, then redeploy.
4. Add your Vercel domain (e.g. `pogi-academy.vercel.app`) to Firebase Console → Authentication → Settings → Authorized domains.

## Content Validation
Before adding new batches in `content/questions/batch-002.json`, run:
```bash
npm run validate:content
```

## Disclaimer
NCLEX® and NCLEX-RN® are registered trademarks of NCSBN. POGI Academy is not affiliated with or endorsed by NCSBN. All questions are original study materials and not clinical advice.
