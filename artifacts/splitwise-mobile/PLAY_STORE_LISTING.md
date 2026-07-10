# Splitix — Play Store Listing Copy

Copy-paste these into Google Play Console → Store presence → Main store listing.

---

## App name (50 chars max)

```
Splitix – Split Bills & Expenses
```

---

## Short description (80 chars max)

```
Split expenses with friends, track balances, and settle up instantly.
```

---

## Full description (4 000 chars max)

```
Splitix makes splitting bills painless. Whether you're on a group trip, sharing a flat, or just grabbing dinner — Splitix keeps everyone's balances clear and the maths out of your head.

CREATE GROUPS IN SECONDS
Set up a group for any occasion — trips, housemates, events, or just a regular dinner. Invite friends by sharing a QR code or a link.

ADD EXPENSES YOUR WAY
Log any expense, choose who paid, and pick a split method. Splitix calculates everyone's share instantly and updates balances in real time.

SETTLE UP WITH ONE TAP
See exactly who owes what. Record a payment to settle a debt and watch the balance drop to zero.

STAY IN SYNC
Push notifications let everyone know the moment a new expense or payment is added — no more chasing people to check the app.

WORKS OFFLINE
Your data is cached locally so you can review balances and recent expenses even without a connection. Changes sync automatically when you're back online.

SECURE SIGN-IN
Protect your account with fingerprint or face unlock. Once set up, sign in in under a second without typing a password.

---
Splitix is free to use. No ads. No subscription required.
```

---

## Privacy policy URL

> **Action required:** host a privacy policy page and paste the URL below before submission.
> A static page on your domain (e.g. https://splitix.app/privacy) is sufficient.
> The policy must disclose: data collected (email, expense data), how it is stored,
> third-party services used (Expo/EAS, Firebase FCM), and how users can request deletion.

```
https://splitix.app/privacy
```

---

## Contact details (Play Console → Store presence → Contact details)

| Field | Value |
|-------|-------|
| Email | support@splitix.app |
| Website | https://splitix.app |
| Phone | (leave blank — not required) |

---

## Categorisation

| Field | Value |
|-------|-------|
| Category | Finance |
| Tags (optional) | bill splitting, expense tracker, money, friends |
| Content rating | Everyone |

---

## Feature graphic (1024 × 500 px)

The feature graphic is shown at the top of your Play Store listing and inside the Play Store banner.

**Requirements:**
- Exactly **1024 × 500 px**, PNG or JPEG, ≤ 1 MB
- No device frames — graphic only
- Must not contain price, ranking, or promotional claims that can go stale

**Suggested design:**
- Amber (#f59e0b) background matching the app splash
- Splitix wordmark centred in white
- Tagline beneath: "Split bills. Stay friends."
- Optionally include a subtle illustration of the app's balance/group UI

Tools you can use: Figma, Canva (use the "Google Play Feature Graphic" template), or Adobe Express.

---

## Screenshots

Play Console requires **at minimum 2 screenshots** per device type you target.
Recommended: capture on a Pixel 7 (or comparable 1080 p device) so screenshots are high-resolution.

### Recommended screenshot set (portrait, 1080 × 2400 recommended)

| # | Screen to capture | Key elements visible |
|---|-------------------|---------------------|
| 1 | Home tab — balance overview | Total owed / owe amounts, avatar list |
| 2 | Group detail | Expense list, member balances |
| 3 | Add expense sheet | Amount field, split options |
| 4 | Settle up flow | Payment confirmation |
| 5 | Sign-in screen | Biometric button, brand logo |
| 6 | Notifications screen | Expense notification in list |

**How to capture:**
1. Install the preview APK on a physical device (`eas build --platform android --profile preview`).
2. Use Android's built-in screenshot (Power + Volume Down) or `adb shell screencap`.
3. Crop to remove the status bar if it shows test SIM / low battery.
4. Upload directly in Play Console → Main store listing → Phone screenshots.

### Tablet screenshots (optional but recommended)
If you target 7-inch tablets, capture the same screens on a tablet or use the Android Emulator (Pixel Tablet AVD) and upload under "Tablet screenshots".
