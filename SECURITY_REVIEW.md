# Neighborly security review

Scope: the full app as of commit `572d5e9` (Expo SDK 54, Firebase Firestore + Storage, no separate server). Each finding lists what was wrong, why it matters and what changed.

Severity: **Critical** = data exposure or takeover without special access. **High** = abuse that is easy for any user. **Medium** = needs some effort or only affects reliability. **Low** = hardening.

## Findings

### 1. No authentication anywhere — Critical
**Before:** The app had no sign-in. Firestore and Storage writes were anonymous. For those writes to work, the project's rules must have been left open (test mode, or `allow read, write: if true`). With open rules, anyone who has the project id can read, change or delete every document and file.
**Now:** Firebase Auth (email and password) with sessions saved through AsyncStorage. Every route except welcome, sign-in and sign-up is behind `Stack.Protected` in `src/app/_layout.tsx`.

### 2. No security rules in the repo — Critical
**Before:** There was no `firestore.rules` or `storage.rules`, so access control lived only in the console and was never reviewed.
**Now:** `firestore.rules` and `storage.rules` are in the repo, deny by default, and enforce:
- Users can only write their own profile, listings, messages and requests.
- Ownership fields (`ownerId`, `renterId`, `senderId`) must equal `request.auth.uid` and can never be changed afterward.
- Every field is checked for type and length, and unknown fields are rejected.
- A listing's public `ownerName` must match the creator's profile, so nobody can post as someone else.
- A rental's `total` is recomputed from the listing's real price, so a modified client can't change what a rental costs.
- Only an owner can accept or decline a request, and only the renter can cancel it. Only `pending` requests can change.
- Chats can be read only by their two participants. Messages can't be edited or deleted.
- Uploads must be images under 5 MB, stored under the uploader's own folder.

**Action required:** run `firebase deploy --only firestore,storage`. If the old open rules are still live, the database stays exposed until you deploy.

### 3. Exact home addresses published — Critical (privacy)
**Before:** `post.jsx` stored the Google Places `formatted_address` plus exact latitude and longitude on every `UserPost` document, readable by anyone. That told strangers which house holds a pressure washer, and when its owner is away.
**Now:** Listings store only a general area label (for example "Adams Morgan, Washington") and coordinates rounded to about 110 m (`fuzzCoordinates` in `src/utils/geo.ts`). The exact pickup spot is shared in chat once a request is accepted.

### 4. Google Places API key shipped in the app — High
**Before:** `GOOGLE_MAPS_API_KEY` was inlined into the JS bundle through `react-native-dotenv` and sent from the client to the Places API. Anyone can pull it out of the app binary and run up billing.
**Now:** Address lookup uses the device geocoder (`expo-location`), which needs no key. The only remaining key is the Android Maps SDK key. It's read at build time from `GOOGLE_MAPS_ANDROID_API_KEY` (no `EXPO_PUBLIC_` prefix) and never reaches JavaScript.
**Action required:** rotate the old key in Google Cloud Console. It shipped in builds, so treat it as public. Restrict the new key to your Android package name and the Maps SDK for Android.

### 5. Listing data trusted from the URL — High
**Before:** Home passed the whole tool object as JSON in the route (`/tool-details?tool=...`). `tool-details.tsx` then ran `JSON.parse` on it and rendered the result. Any deep link (`neighborly://tool-details?tool=...`) could show a fake listing with any owner, price or image. A malformed value crashed the screen.
**Now:** `/listing/[id]` receives only an id, loads the document from Firestore and handles the missing case.

### 6. Unrestricted upload path and type — High
**Before:** Images went to a shared `communityPost/{timestamp}.jpg` with no owner, size or type limit. Videos could be picked and saved as `.jpg`. Any client could overwrite or fill the bucket.
**Now:** Uploads go to `listings/{uid}/{listingId}.jpg` and `users/{uid}/avatar.jpg`. Storage rules check the owner, the content type and the 5 MB limit. The picker allows images only, at 0.7 quality.

### 7. No input validation — Medium
**Before:** Price was a free-text string, the label was the only required field (and its error key was wrong, `errors.name`), and lengths were unlimited.
**Now:** Formik validation in the UI (`src/utils/validation.ts`) mirrors limits enforced by the rules. Text is trimmed and stripped of control characters. Price must be $1–$500.

### 8. Sensitive data in logs — Low
**Before:** `console.log` printed full addresses, coordinates, picker results and Firestore documents.
**Now:** No logging of user data.

### 9. Account enumeration in password reset — Low
**Now:** "Forgot password" shows the same message whether or not the email has an account.

### 10. Unhandled promise chain on post — Medium (reliability)
**Before:** `uploadBytes(...).then(...).then(...)` had no error handling. A failed upload left the spinner running forever and could create posts without images.
**Now:** The flow is `async`/`await` with a user-facing error, and the image is uploaded before the listing document is written.

### 11. Android date picker opened on every render — Medium (reliability)
**Before:** `RNDateTimePicker` was rendered inline at all times. On Android that opens a modal dialog on every render.
**Now:** Android calls `DateTimePickerAndroid.open` on tap. iOS uses the compact picker.

## Still recommended
- **Check git history for secrets.** I worked from a shallow clone. Run `git log --all -p -- firebaseConfig.js .env` locally. If a key was ever committed, rotate it.
- **Turn on Firebase App Check** (Play Integrity / App Attest), so only your app can call your Firebase project.
- **Turn on email enumeration protection** in Firebase Auth settings. Consider requiring email verification before someone can post.
- **Add Cloud Functions** to keep `ownerName` in listings and chats up to date after a name change, to send push notifications, and to rate-limit messages.
- **Add reporting and blocking** for users and listings before a public launch.
- **Payments** are still in person. If you add in-app payments, use a provider SDK (Stripe) through a server. Never handle card data in the app.
