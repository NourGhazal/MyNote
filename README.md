# مرسال الحبايب

A private, bilingual notes application built with Nuxt 4, Vue 3, Nuxt UI, Firebase Authentication, and Cloud Firestore. Arabic is the default, with RTL/LTR switching and persisted Arabic/English locale selection.

The browser communicates directly with Firebase. There are no Nuxt API routes, custom backend services, Admin SDK credentials, or server-side Firebase sessions.

## Prerequisites

- Node.js 22.12 or newer
- npm 10 or newer
- Python 3.10 or newer for the user provisioning script
- A Firebase project on the Blaze or Spark plan as appropriate for your usage
- Java 21 or newer to run Firestore emulator tests

## Local Setup

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` and fill in the Firebase web app values from Firebase Console. `.env` is ignored by Git; the application displays a configuration state until every dummy Firebase value is replaced.

```dotenv
NUXT_PUBLIC_FIREBASE_API_KEY=...
NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NUXT_PUBLIC_FIREBASE_PROJECT_ID=...
NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NUXT_PUBLIC_FIREBASE_APP_ID=...
NUXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY=...
```

Firebase web configuration (including the API key and App Check site key) is intentionally public. Never put passwords, service-account JSON, private keys, or App Check debug tokens in `NUXT_PUBLIC_*`. Firebase Auth attaches user ID tokens to SDK requests; Firebase verifies them and applies `firestore.rules` and `storage.rules` on its servers. Knowing the web configuration grants no data access.

## Firebase Setup

1. Create a Firebase project and register a Web app.
2. Open **Authentication > Sign-in method** and enable **Email/Password**.
3. Create a service account key in **Project settings > Service accounts**, store it outside the repository, and set `GOOGLE_APPLICATION_CREDENTIALS` to its path.
4. Install the provisioning dependency and run the script. It securely prompts for both users' email, password, and optional username, creates both Auth users, and gives their profile documents one new shared `feedId`:

```bash
python -m pip install -r requirements.txt
python create_users.py
```

The script creates each `Users/{uid}` document with this shape. It prompts for an optional username and falls back to the part of the email before `@` when left blank:

```json
{
  "userName": "Fatma",
  "nickName": "Fatma",
  "feedId": "a-unique-feed-id",
  "photoURL": "gs://YOUR_STORAGE_BUCKET/users/avatars/USER_UID"
}
```

`photoURL` is optional and may be omitted. It locates an avatar in this project's Storage bucket; external image hosts are not loaded. Non-empty `userName`, `nickName`, and `feedId` values are required. Give both users who should share messages the same `feedId`; authorization checks membership, not the secrecy of this ID. Users without a matching document are authenticated but blocked from application data and shown a localized provisioning message. Clients may change their own `photoURL` and the `nickName` of another user in the same feed.

Create the Firestore database and Storage bucket, then deploy rules and indexes:

```bash
npx firebase login
npx firebase use YOUR_PROJECT_ID
npx firebase deploy --only firestore:rules,firestore:indexes,storage
```

Storage rules read feed membership from the default Firestore database. On first deployment, allow the Firebase CLI to enable the cross-service permissions it requests.

### App Check and production rollout

1. Register the web app with [Firebase App Check using reCAPTCHA Enterprise](https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider). Restrict the reCAPTCHA key to your actual app domains and set `NUXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY` in the deployed app's environment. It is a public **site key**, not a secret key.
2. Configure [Storage CORS](https://firebase.google.com/docs/storage/web/download-files#cors_configuration) for authenticated `getBlob()` downloads. The checked-in `storage.cors.json` allows `https://fatmanour.de`; add any other app origins (including the port for local development) before applying it:

   ```bash
   gcloud storage buckets update gs://fatmanour.firebasestorage.app --cors-file=storage.cors.json
   ```

   This replaces the bucket's CORS configuration. Apply it with Google Cloud CLI or upload the file to Google Cloud Shell and run the command there. Firebase rules deployment does not apply this file. CORS does not grant access to private avatars; Storage rules still authorize downloads. After applying, reload with browser caching disabled and verify the actual avatar GET response, not only its OPTIONS preflight.

3. Deploy the updated web app and both rulesets. Verify login, feed loading, avatar upload/viewing, and password changes with a provisioned account.
4. In Firebase Console **App Check**, confirm valid request metrics and **enable enforcement** for Firestore, Storage, and Authentication (where supported by your project). Client initialization alone does not reject bots. An empty site key leaves App Check inactive; configured clients attach and refresh tokens automatically. App Check reduces abuse; it does not replace user authorization or guarantee that every bot is stopped. For local development against enforced services, use the documented [local debug provider](https://firebase.google.com/docs/app-check/web/debug-provider); never ship a debug token.
5. **Revoke existing avatar download tokens** in Firebase Storage Console for objects under `users/avatars/` (or remove/rotate their `firebaseStorageDownloadTokens` metadata with trusted admin tooling). Old tokenized links remain usable without login until revoked, regardless of tighter rules. The updated app accepts legacy locators but downloads through the authenticated SDK, ignoring the old token; new uploads store token-free locators. Set existing objects' cache control to `private, no-store`; already downloaded copies cannot be recalled.
6. In Google Cloud **APIs & Services > Credentials**, confirm the Firebase web API key's API restrictions cover only the [Firebase APIs the app needs](https://firebase.google.com/docs/projects/api-keys#apply-api-restrictions). Use a separate restricted key for non-Firebase APIs. Verify login/password changes after changing restrictions. In Firebase Auth, keep authorized domains limited to actual deployments.

These console settings, bucket metadata, and the deployed rules are separate from this repository; passing local tests does not prove production enforcement is enabled.

## Data Model

### `Users/{uid}`

| Field | Type | Required |
| --- | --- | --- |
| `userName` | string | yes |
| `nickName` | string | yes |
| `feedId` | string | yes |
| `photoURL` | string | no |

### `Feeds/{feedId}/Messages/{messageId}`

| Field | Type | Notes |
| --- | --- | --- |
| `authorId` | string | immutable authenticated UID |
| `text` | string | trimmed, 1 to 2,000 characters |
| `createdAt` | timestamp | server timestamp, immutable |
| `updatedAt` | timestamp or null | server timestamp after editing |

The first page queries the newest 20 documents in the feed's `Messages` subcollection by descending `createdAt`. Older pages use a Firestore document cursor with `startAfter`; duplicate IDs are removed while appending.

## Feed Authorization

`app/composables/useCurrentFeed.ts` reads the active feed only from the logged-in user's profile. `app/repositories/useMessageRepository.ts` owns all message queries and writes. `canAccessFeed(feedId)` in `firestore.rules` independently verifies that the requested feed matches the logged-in user's `feedId`. Clients cannot change this field.

## Internationalization

- Locale definitions: `nuxt.config.ts`
- English messages and canonical key shape: `i18n/locales/en.ts`
- Arabic messages with compile-time key parity: `i18n/locales/ar.ts`
- Locale persistence and switching: `app/composables/useAppLocale.ts`
- Root `lang`/`dir`: `app/app.vue`
- Date localization: `app/composables/useLocalizedDate.ts`

To change text, edit the same key in both locale files. Components must use `t('key')`; do not place user-facing locale text directly in templates.

To add another locale:

1. Extend `LocaleCode` in `app/i18n/types.ts`.
2. Add a locale file under `i18n/locales/` satisfying `LocaleMessageShape<typeof en>`.
3. Register it in `nuxt.config.ts`.
4. Add it to `LanguageSelector.vue` and define its direction in `app/utils/locale.ts`.
5. Run the tests to verify key parity, persistence, direction, and date output.

English is the development fallback. Missing and fallback keys are reported in development.

## Verification

```bash
npm run lint
npm run typecheck
npm test
npm run test:rules
npm run build
python -m unittest tests/test_create_users.py
```

`npm test` runs fast tests and skips rules assertions unless both `FIRESTORE_EMULATOR_HOST` and `FIREBASE_STORAGE_EMULATOR_HOST` are present. `npm run test:rules` starts Firestore and Storage emulators using a demo project and runs the security rules suite, including unauthenticated access, unprovisioned accounts, cross-feed profile/message/avatar reads, feed-filtered author queries, forged authors, validation, and author-only mutations. Avatar tests also check authenticated downloads and cleanup on logout. App Check attestation/enforcement must be verified against the configured deployment.

## Production Notes

- SSR remains enabled for the public application shell.
- Firebase initializes once in `app/plugins/firebase.client.ts`.
- Protected content is client-rendered only after Auth and profile resolution, preventing unauthorized content flashes.
- Route middleware improves navigation behavior, while Firestore rules remain the final authorization boundary.
- The heart effect is armed only by a successful login, consumed on the first protected home mount, and reset on logout. Refreshes and revisits do not replay it.
- Message text uses `dir="auto"`, and ownership alignment remains physically right/left in both RTL and LTR layouts.
