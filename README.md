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

Copy the Firebase web app values from Firebase Console into `.env`. A dummy local `.env` and `.env.example` are included; the application displays a useful configuration state until every dummy value is replaced.

```dotenv
NUXT_PUBLIC_FIREBASE_API_KEY=...
NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NUXT_PUBLIC_FIREBASE_PROJECT_ID=...
NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NUXT_PUBLIC_FIREBASE_APP_ID=...
```

Firebase web configuration is intentionally public and is not an authorization boundary. Authentication and `firestore.rules` enforce data access.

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
  "feedId": "a-unique-feed-id",
  "photoURL": "https://example.com/photo.jpg"
}
```

`photoURL` is optional and may be omitted. Non-empty `userName` and `feedId` values are required. Give both users who should share messages the same unguessable `feedId`. Users without a matching document are authenticated but blocked from application data and shown a localized provisioning message. Clients may only change their own `photoURL`, so the other profile fields must be managed through Firebase Console or trusted administrative tooling outside this application.

Create the Firestore database, then deploy its rules and indexes:

```bash
npx firebase login
npx firebase use YOUR_PROJECT_ID
npx firebase deploy --only firestore:rules,firestore:indexes
```

## Data Model

### `Users/{uid}`

| Field | Type | Required |
| --- | --- | --- |
| `userName` | string | yes |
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

`npm test` runs fast tests and skips emulator-dependent rules assertions when `FIRESTORE_EMULATOR_HOST` is absent. `npm run test:rules` starts Firestore Emulator and runs the complete suite, including authenticated, missing-profile, forged-author, feed, validation, immutable-field, and author-only mutation rules.

## Production Notes

- SSR remains enabled for the public application shell.
- Firebase initializes once in `app/plugins/firebase.client.ts`.
- Protected content is client-rendered only after Auth and profile resolution, preventing unauthorized content flashes.
- Route middleware improves navigation behavior, while Firestore rules remain the final authorization boundary.
- The heart effect is armed only by a successful login, consumed on the first protected home mount, and reset on logout. Refreshes and revisits do not replay it.
- Message text uses `dir="auto"`, and ownership alignment remains physically right/left in both RTL and LTR layouts.
