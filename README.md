# Neighborly

A community marketplace for renting and sharing tools and equipment within local neighborhoods. Built with React Native, Expo SDK 58, Expo Router, TypeScript and Firebase.

## Features
- **Accounts:** email sign-up and sign-in, password reset, persistent sessions.
- **Personalized feed:** listings ranked by distance from you, with categories you follow ranked higher. Includes search and category filters.
- **Map:** price-tag pins, search, and a preview card for the selected listing. Web shows a list instead.
- **Lend a tool:** photo, details, category, daily price, approximate pickup area and the dates it's available.
- **Rental requests:** pick dates and see the total. Owners accept or decline, and renters can cancel.
- **Real-time chat** between renter and owner, one thread per listing.
- **Profiles:** photo, bio, neighborhood, interests, your listings (pause, resume or delete), and sign out.

## Getting started
```bash
npm install
cp .env.example .env.local     # fill in your Firebase web config
npx expo start
```
The map and native date pickers need a development build (`npx expo run:ios` / `npx expo run:android`, or `eas build --profile development`).

### Firebase setup
1. Create a Firebase project. Turn on **Authentication → Email/Password**, **Firestore** and **Storage**.
2. Register a web app and copy its config into `.env.local`.
3. Deploy the rules and indexes:
   ```bash
   npm i -g firebase-tools
   firebase login && firebase use <your-project-id>
   firebase deploy --only firestore,storage
   ```
4. Optional: add documents shaped `{ type: "Power washers" }` to the `Category` collection to add categories beyond the built-in ones.

For Android maps, set `GOOGLE_MAPS_ANDROID_API_KEY` in `.env.local` and restrict that key to your package name.

## Project structure
```
src/
  app/                    Routes only (Expo Router). Each file is a screen.
    (auth)/               welcome, sign-in, sign-up
    (tabs)/               index (feed), explore (map), post, messages, profile
    listing/[id].tsx      listing details + request dates
    chat/[id].tsx         conversation
    profile/edit.tsx      edit profile
    requests.tsx          rental requests (received and sent)
  components/
    ui/                   design-system pieces: Button, TextField, PriceTag, Chip, Avatar…
    feed/ explore/ listing/ post/ messages/ profile/ auth/   pieces used by each screen
  hooks/                  useFeed, useLocation, useListing, useConversations, useCategories
  services/               all Firebase access: auth, users, listings, rentals, messages, storage
    firebase/             app initialization and converters
  providers/              AuthProvider (current user and profile)
  constants/              theme tokens and categories
  types/                  data models
  utils/                  formatting, geo, validation, photo picker
firestore.rules  storage.rules  firestore.indexes.json  firebase.json
```
Screens never call Firebase directly. They go through `src/services`, which turns Firestore documents into the typed models in `src/types/models.ts`.

## Scripts
- `npm run typecheck`: TypeScript
- `npm run lint`: ESLint (Expo config)

## Security
See [SECURITY_REVIEW.md](SECURITY_REVIEW.md) for the findings and fixes. The short version: deploy the rules, rotate the old Google Maps key, and never put secrets in `EXPO_PUBLIC_` variables.
