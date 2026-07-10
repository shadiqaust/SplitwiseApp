# Play Store Submission Checklist

Step-by-step checklist for getting Splitix onto the Play Store internal test track.
Work through each section in order. All items must be checked before submitting.

---

## 0. Pre-flight

- [ ] You are logged in to the [Google Play Console](https://play.google.com/console) with an account that has **release manager** or **owner** access to the Splitix app.
- [ ] You have an [Expo account](https://expo.dev) and are logged in (`eas whoami`).
- [ ] EAS CLI ≥ 12 is installed (`eas --version`).
- [ ] The real `google-services.json` (from Firebase) is in place at `artifacts/splitwise-mobile/google-services.json` — **not** the placeholder.
  > See `QA_ANDROID_CHECKLIST.md § 5 Pre-requisite` for how to obtain this file.
- [ ] A privacy policy page is live at a public URL (e.g. `https://splitix.app/privacy`).

---

## 1. Production build

Run from the `artifacts/splitwise-mobile` directory:

```bash
eas build --platform android --profile production
```

- [ ] Build completes without errors in the EAS dashboard.
- [ ] Build artifact type is **Android App Bundle (.aab)** — confirm in the EAS build detail page.
- [ ] Note the **Build ID** here: ______________________

> `autoIncrement: true` in `eas.json` bumps the versionCode automatically — no manual edit needed.

---

## 2. Store listing — Main store listing

Open Play Console → your app → **Grow → Store presence → Main store listing**.

### App details
- [ ] **App name:** `Splitix – Split Bills & Expenses`
- [ ] **Short description** (≤ 80 chars): paste from `PLAY_STORE_LISTING.md`
- [ ] **Full description** (≤ 4 000 chars): paste from `PLAY_STORE_LISTING.md`

### Graphics
- [ ] **App icon (512 × 512 px PNG):** upload the production icon — must match the adaptive icon used in the build. See task "Make sure the Play Store hi-res icon (512×512) matches the new adaptive icon design".
- [ ] **Feature graphic (1024 × 500 px):** created and uploaded — see `PLAY_STORE_LISTING.md § Feature graphic` for design brief.
- [ ] **Phone screenshots:** at least **2** uploaded (recommended 6 — see `PLAY_STORE_LISTING.md § Screenshots`).

### Categorisation
- [ ] **Category:** Finance
- [ ] **Content rating questionnaire** completed → rating issued (should be "Everyone").
- [ ] **Privacy policy URL** entered: `https://splitix.app/privacy` (or your live URL).

### Contact details
- [ ] **Email:** `support@splitix.app` (or your support address).
- [ ] **Website:** `https://splitix.app`.

---

## 3. App content declarations

Open Play Console → **Policy → App content**.

- [ ] **Privacy policy** URL saved (same URL as above).
- [ ] **Ads declaration:** "This app does not contain ads."
- [ ] **Content rating** questionnaire submitted and rating approved.
- [ ] **Target audience:** confirm target age is 18+ (or complete age-targeting questionnaire if under 18 is included).
- [ ] **Data safety** section completed — declare what data is collected:
  - Email address (required, account management)
  - Name (required, account management)
  - Financial info — expense amounts (required, app functionality)
  - Device identifiers — FCM push token (required, messaging)
  - All data is encrypted in transit.

---

## 4. Submit to internal test track

### Option A — EAS Submit (automated)

From `artifacts/splitwise-mobile`:

```bash
eas submit --platform android --profile production
```

This uses the `submit.production.android` config in `eas.json`:
- `serviceAccountKeyPath: ./google-service-account.json`
- `track: internal`

> **Pre-requisite:** `google-service-account.json` must be a Google Cloud service account key with the **Release manager** role on your Play Console app. Download it from Google Cloud Console → IAM & Admin → Service Accounts.

- [ ] `eas submit` completes with no errors.
- [ ] Bundle visible in Play Console → **Testing → Internal testing → Releases**.

### Option B — Manual upload (fallback)

1. Download the `.aab` from the EAS build detail page.
2. Play Console → **Testing → Internal testing → Create new release**.
3. Upload the `.aab`.
4. Add release notes (e.g. "Initial internal test release").
5. Save and **Roll out to internal testing**.

- [ ] Release visible under Internal testing with status "Available to testers".

---

## 5. Add internal testers

Play Console → **Testing → Internal testing → Testers tab**.

- [ ] At least one tester email added (can be your own Google account).
- [ ] Tester has accepted the opt-in link (Play Console shows "Accepted" status).
- [ ] Tester can find the app in the Play Store and install it.

---

## 6. Smoke test on the internal track build

After installing via the Play Store internal track (not sideloaded):

- [ ] App installs and launches correctly.
- [ ] Sign-in / sign-up works.
- [ ] Create a group and add an expense — data appears correctly.
- [ ] Push notification received from another user's action.

Refer to `QA_ANDROID_CHECKLIST.md` for the full regression test suite.

---

## Sign-off

| Item | Completed by | Date |
|------|-------------|------|
| Production build | | |
| Store listing copy | | |
| Feature graphic uploaded | | |
| Screenshots uploaded | | |
| Data safety completed | | |
| Internal track submission | | |
| Smoke test passed | | |

**Ready for production release:** ☐ Yes — promote internal track to production in Play Console.
