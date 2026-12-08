#!/usr/bin/env node
/**
 * Seeds content/questions/*.json into Cloud Firestore using firebase-admin.
 *
 * Prerequisites:
 *   1. Install firebase-admin (one-time): npm install -D firebase-admin
 *   2. Download a service account JSON from Firebase Console → Project Settings → Service Accounts
 *   3. Run:
 *        GOOGLE_APPLICATION_CREDENTIALS=./service-account.json node scripts/seed-firestore.mjs
 *
 * Options:
 *   --publish-all   Mark imported questions as "published" instead of keeping their JSON status.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'content', 'questions');
const publishAll = process.argv.includes('--publish-all');

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.error('Set GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json first.');
  process.exit(1);
}

let admin;
try {
  admin = await import('firebase-admin');
} catch {
  console.error('firebase-admin is not installed. Run: npm install -D firebase-admin');
  process.exit(1);
}

admin.initializeApp({
  credential: admin.credential.applicationDefault(),
});

const db = admin.firestore();
let qCount = 0;
let cCount = 0;

for (const file of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
  const batch = JSON.parse(readFileSync(join(dir, file), 'utf8'));
  const writer = db.batch();

  for (const cs of batch.caseStudies ?? []) {
    writer.set(db.collection('caseStudies').doc(cs.id), cs, { merge: true });
    cCount++;
  }

  for (const q of batch.questions ?? []) {
    const docData = publishAll ? { ...q, status: 'published' } : q;
    writer.set(db.collection('questions').doc(q.id), docData, { merge: true });
    qCount++;
  }

  await writer.commit();
  console.log(`Uploaded ${file}`);
}

console.log(`Done: ${qCount} questions and ${cCount} case studies synced to Firestore.`);
