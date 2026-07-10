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
| Internet permission | Declared in `app.json` under `android.permissions` |

The `preview` and `production` EAS profiles both set `EXPO_PUBLIC_DOMAIN=api.splitix.app`, so every Android build automatically targets the live API. The connectivity health check in `lib/network.ts` pings `https://api.splitix.app/api/healthz` and requires a `200 OK` response to consider the device online.

---

## Android device smoke test

Run this before every Play Store submission. Use the **preview** profile (produces a directly-installable APK — no Play Store needed).

### Build the preview APK

```bash
cd artifacts/splitwise-mobile
eas build --platform android --profile preview
```

- Build runs in Expo's cloud (~15–25 min). You will receive an email with a download link.
- Download the `.apk` file.

### Install on a real Android device

**Option A — ADB (USB cable)**
```bash
# Enable USB Debugging on the device: Settings → Developer options → USB debugging
adb install -r path/to/splitix-preview.apk
```

**Option B — Direct download**
- Upload the `.apk` to Google Drive / Dropbox and open the link on the device.
- Android will ask you to allow installation from unknown sources — tap **Allow from this source** once.

---

### Smoke test checklist

Work through each step in order. Mark ✅ when it passes, ❌ and note the error if it fails.

#### 1. App launch
- [ ] App opens (no crash on startup, no blank white screen)
- [ ] Splitix logo and "Log in" / "Create account" buttons are visible

#### 2. Sign-in with an existing account
- [ ] Enter a known email + password and tap **Log in**
- [ ] Login completes within 5 seconds
- [ ] App navigates to the Home (dashboard) tab — **not** stuck on the login screen
- [ ] Dashboard shows the correct name (top greeting) and total balance

**Success signal:** Home tab visible with your name. No error message.
**Failure signal:** "Failed to sign in", spinner that never resolves, or the login screen stays put — indicates a network or CORS problem. See [Debugging network issues](#debugging-network-issues) below.

#### 3. Groups load
- [ ] Tap the **Groups** tab
- [ ] At least one group is listed (or the empty state is shown cleanly — no error toast)
- [ ] Tap a group — the group detail screen opens and expense list loads

#### 4. Add an expense
- [ ] Inside a group, tap the **+** / **Add expense** button
- [ ] The "Add expense" modal opens
- [ ] Fill in:
  - Description: `Smoke test` (or any text)
  - Amount: `10`
  - Leave split as **Equally**
- [ ] Tap **Save expense**
- [ ] Expense appears in the group's expense list
- [ ] Group balances update (amounts change to reflect the new expense)

**Success signal:** Expense row visible in the list within 2–3 seconds. No error message.
**Failure signal:** "Failed to add expense" toast or the save button stays in a loading state — indicates the API rejected the request. See below.

#### 5. Activity feed
- [ ] Tap the **Activity** tab
- [ ] The new "Smoke test" expense appears in the feed

#### 6. Sign out
- [ ] Go to **Profile** → **Log out**
- [ ] App returns to the login screen
- [ ] Sign-in form is clean (no stale data from the previous session)

---

### Debugging network issues

If any step fails with a network-related error, run these checks from a laptop on the same Wi-Fi network as the test device:

```bash
# 1. Confirm the API is reachable
curl -i https://api.splitix.app/api/healthz
# Expected: HTTP/2 200  {"status":"ok"}

# 2. Confirm auth endpoint works
curl -i -X POST https://api.splitix.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"YOUR_EMAIL","password":"YOUR_PASSWORD"}'
# Expected: HTTP/2 200  {"token":"...","user":{...}}
```

If both `curl` commands succeed but the app still fails:

1. Connect the device via USB and open `adb logcat`:
   ```bash
   adb logcat -s ReactNativeJS | grep -i "error\|network\|fetch\|ssl"
   ```
2. Reproduce the failing step in the app.
3. Look for lines containing `TypeError: Network request failed` (device can't reach the server) or `SSL` (certificate issue).

Common causes and fixes:

| Symptom | Likely cause | Fix |
|---------|-------------|-----|
| `Network request failed` | Device is on a network that blocks outbound HTTPS | Switch to mobile data or a different Wi-Fi network |
| `SSL handshake` error | Corporate/VPN proxy intercepting TLS | Disable VPN; test on mobile data |
| Login stuck spinning | Push notification permission prompt blocked the thread | Dismiss any system permission dialog on the device |
| `401 Unauthorized` after login | JWT expired in the same session | Should not happen — if it does, sign out and back in |

---

### Confirming the APK targets the live API

To verify the correct API URL is baked into the APK before installing:

```bash
# Decode the APK and grep for the domain
unzip -p path/to/splitix-preview.apk assets/index.android.bundle \
  | strings | grep "api.splitix.app"
# Should print at least one match showing the domain is embedded
```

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
- [ ] Production API URL set as EAS environment variable ✓ already in eas.json
- [ ] Preview APK built (`eas build --platform android --profile preview`) and installed on a real Android device
- [ ] Android smoke test completed — all 6 steps in the [Android device smoke test](#android-device-smoke-test) section passed
