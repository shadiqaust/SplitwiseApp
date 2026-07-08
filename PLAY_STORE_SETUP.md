# Splitix — Google Play Store Setup Guide

Everything in this repo is already configured. Follow these steps on **your own machine** to build and submit to the Play Store.

---

## Prerequisites

| Tool | Install command |
|------|----------------|
| Node.js 18+ | https://nodejs.org |
| EAS CLI | `npm install -g eas-cli` |
| Expo account | https://expo.dev (free — your account is `shadiq.cse`) |

---

## Step 1 — Log in to EAS

```bash
eas login
# Enter your Expo username: shadiq.cse
# Enter your password
```

---

## Step 2 — Build the Android App Bundle

```bash
cd artifacts/splitwise-mobile
eas build --platform android --profile production
```

- EAS builds in **Expo's cloud** — no Android Studio or Java needed on your machine.
- The first build will prompt you to create a **keystore** — choose **"Let EAS manage the keystore"**. This is the safest option. EAS stores it securely and re-uses it for every future build.
- Build takes **15–25 minutes**. You'll get an email and a download link when it's done.
- Download the `.aab` file from the link.

> ⚠️ **Never lose your keystore.** Once an app is published under a keystore, all future updates must be signed with the same one. EAS keeps a backup for you automatically.

---

## Step 3 — Set up the Play Console

1. Go to https://play.google.com/console and sign in.
2. Click **"Create app"**.
3. Fill in:
   - **App name**: Splitix
   - **Default language**: English (United States)
   - **App or game**: App
   - **Free or paid**: Free
4. Accept the declarations and click **Create app**.

### Store listing (required before publishing)

Go to **Store presence → Main store listing** and fill in:

| Field | Value |
|-------|-------|
| App name | Splitix |
| Short description | Split bills and settle up with friends — effortlessly. |
| Full description | See below ↓ |
| App icon | Use `artifacts/splitwise-mobile/assets/images/icon.png` (already 1024×1024) |
| Feature graphic | 1024×500 px banner — create one using Canva or Figma |
| Screenshots | At least 2 phone screenshots (take them from the running app) |

**Suggested full description:**
```
Splitix makes sharing expenses with friends and groups effortless.

• Create groups for trips, flatmates, dinners, or any shared cost
• Add expenses and split them equally or by custom amounts
• Track who owes who with live balance summaries
• Settle up with one tap and record payments
• Multi-currency support — USD, EUR, GBP, and 50+ more
• Activity feed so everyone stays in the loop
• Free plan: up to 5 expenses per day
• Pro plan: unlimited expenses (earn Pro by inviting 3 friends)

No ads. No subscriptions required to get started.
```

### Content rating

Go to **Policy → App content → Content rating** and complete the questionnaire:
- Category: **Utility**
- Answer "No" to all questions about violence, sexual content, etc.
- You'll receive a **PEGI 3 / Everyone** rating.

### Target audience

Go to **Policy → App content → Target audience**:
- Select **18 and over** (the app handles financial data)

---

## Step 4 — Upload the AAB

1. In Play Console go to **Testing → Internal testing** (easiest way to test first).
2. Click **Create new release**.
3. Under **App bundles**, click **Upload** and select the `.aab` file you downloaded.
4. Add release notes: `Initial release`
5. Click **Save** then **Review release** → **Start rollout to Internal testing**.

To go to production later: go to **Production → Create new release** and repeat.

---

## Step 5 (optional) — Automate future submissions with EAS Submit

Instead of uploading manually each time, you can use EAS Submit.

### Create a Google Play service account

1. In Play Console go to **Setup → API access**.
2. Click **Link to a Google Cloud project** (or create one).
3. In Google Cloud Console, go to **IAM → Service Accounts → Create service account**.
4. Give it a name like `eas-submit`.
5. Download the JSON key file.
6. Back in Play Console under **Service accounts**, grant the account **Release manager** permission.
7. Save the JSON file as `artifacts/splitwise-mobile/google-service-account.json`.

> ⚠️ **Never commit this file to git.** Add it to `.gitignore`.

### Run EAS Submit

```bash
cd artifacts/splitwise-mobile
eas submit --platform android --profile production
```

EAS will pick up `google-service-account.json` from `eas.json` automatically and upload to the **internal** track.

---

## Step 6 — Environment variables for the production build

The app reads `EXPO_PUBLIC_DOMAIN` to know the API base URL. Set it in EAS:

The production API URL is already baked into `eas.json` under the `production` profile's `env` block:

```json
"env": {
  "EXPO_PUBLIC_DOMAIN": "api.splitix.app"
}
```

Every `eas build --profile production` automatically picks this up — no manual step needed.

---

## Production API verification

`api.splitix.app` has been confirmed accessible with the following checks:

| Check | Result |
|-------|--------|
| TLS/SSL certificate | Valid — no SSL errors |
| `GET /api/healthz` | `{"status":"ok"}` HTTP 200 |
| `GET /api/groups` (invalid token) | `{"error":"Invalid or expired token"}` HTTP 401 |
| CORS for native Android | Native apps send no `Origin` header — server allows all origin-less requests by design |
| Android cleartext traffic | Not needed — all traffic goes over `https://` |
| Internet permission | Auto-included by Expo; no manual declaration required |

The `preview` and `production` EAS profiles both set `EXPO_PUBLIC_DOMAIN=api.splitix.app`, so every Android build automatically targets the live API. The connectivity health check in `lib/network.ts` pings `https://api.splitix.app/api/healthz` and requires a `200 OK` response to consider the device online.

Before submitting to the Play Store, install the preview APK on a real Android device and manually confirm:
1. Login succeeds
2. Groups load
3. An expense can be added

---

## Build profiles summary

| Profile | Output | Use for |
|---------|--------|---------|
| `development` | APK (debug) | Internal dev testing with Expo Dev Client |
| `preview` | APK | Sharing with testers directly (no Play Store needed) |
| `production` | AAB | Play Store submission |

---

## Checklist before going live

- [ ] App icon uploaded (1024×1024 PNG) ✓ already in repo
- [ ] Adaptive icon configured in `app.json` ✓ already done
- [ ] Android package ID set (`com.splitix.app`) ✓ already done
- [ ] Privacy Policy screen in-app ✓ already done (Profile → Privacy Policy)
- [ ] Privacy Policy URL entered in Play Console store listing
- [ ] Feature graphic created (1024×500 px)
- [ ] At least 2 phone screenshots uploaded
- [ ] Content rating questionnaire completed
- [ ] Target audience set to 18+
- [ ] Production API URL set as EAS environment variable
- [ ] App tested on a real Android device before submission
