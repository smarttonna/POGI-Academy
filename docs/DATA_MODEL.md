# Data Model & Phase 2 Laravel/MySQL Migration Map

All question content lives as plain JSON files in `content/questions/*.json` (versioned in Git).
In Phase 1, the frontend reads from Firestore (or the bundled JSON in demo mode).
In Phase 2, a Laravel Artisan seeder imports the exact same JSON files into MySQL.

## 1:1 Table Mapping

| Firestore Collection | MySQL Table (Laravel) | Key Columns |
|---|---|---|
| `caseStudies/{id}` | `case_studies` | `id` (PK), `title`, `intro`, `timestamps` |
| `questions/{id}` | `questions` | `id` (PK), `version`, `status`, `access`, `type`, `label`, `case_study_id` (FK), `case_step`, `client_need`, `ncjmm_step`, `topic`, `difficulty`, `exhibit_json`, `stem`, `payload_json` (options/rows/blanks/segments/bowtie), `rationale`, `tip`, `references_json`, `review_notes`, `reviewed_by`, `reviewed_at`, `timestamps` |
| `users/{uid}` | `users` | `id`, `firebase_uid` (nullable), `name`, `email`, `password`, `role` (`student`\|`reviewer`\|`admin`), `plan` (`free`\|`premium`), `timestamps` |
| `attempts/{id}` | `attempts` | `id`, `user_id` (FK), `mode` (`practice`\|`exam`), `started_at`, `finished_at`, `duration_sec`, `earned`, `max`, `timestamps` |
| `attempts.items[]` | `attempt_items` | `id`, `attempt_id` (FK), `question_id` (FK), `response_json`, `earned`, `max`, `is_correct` |

## Frontend Migration Effort
Only `src/lib/store.ts` and `src/contexts/AuthContext.tsx` talk to Firebase. To move to Laravel + MySQL on cPanel, swap those two files to call your Laravel REST API (`/api/questions`, `/api/attempts`, `/api/auth/*`) while keeping all React UI components and NGN item renderers unchanged.
