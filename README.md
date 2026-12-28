# Towed Car Finder — Expo app (iOS + Android)

Simple native Expo (React Native, SDK 58) app connected to the Towed Car Finder
website. Native screens, not a WebView wrapper: city search, live-status list,
city detail with tap-to-call and official lookup links, and a link to the full
website. Directory data (185 listings, 49 with a public online lookup) is
bundled in `src/data/cities.json` and works offline.

- Bundle ID / package: `com.valdemar.towedcarfinder` (changeable in `app.json`
  any time before the first store submission; fixed forever after).
- Website: https://muse.ai/s/towed-car-finder-xry78mnxqxgxjxun/YQPPLIT5qExg0bIiu1p3QRwn3545RgLlW93Ixa3r7ow

## Run it locally (free)

```sh
npm install
npx expo start          # scan the QR code with Expo Go on your phone
```

## Accounts you need before store submission

| Account | Cost | Where |
|---|---|---|
| Expo (EAS) | Free tier is enough to start | https://expo.dev/signup |
| Apple Developer Program | **$99/year** | https://developer.apple.com/programs/enroll/ |
| Google Play Console | **$25 one-time** | https://play.google.com/console/signup |

Nothing has been created or paid for yet — these are yours to open.

## Build + submit with EAS (cloud builds, no Mac needed)

```sh
npm install -g eas-cli        # or use npx eas-cli@latest
eas login                     # your Expo account
eas init                      # links this project, writes the real projectId into app.json
eas build --platform ios --profile production
eas build --platform android --profile production
```

First iOS build: EAS asks to sign in with your Apple ID and creates the
certificates/provisioning profile for you. First Android build: EAS generates
and stores the upload keystore (keep the Expo account safe — that keystore is
your app's identity on Google Play).

Then submit:

```sh
eas submit --platform ios --profile production      # uploads to App Store Connect / TestFlight
eas submit --platform android --profile production  # uploads to Play Console (internal track)
```

Before the first submit:
1. Create the app record in App Store Connect (name "Towed Car Finder",
   bundle ID `com.valdemar.towedcarfinder`) and put its numeric App ID,
   your Apple ID email, and Team ID into `eas.json` (placeholders are marked).
2. Create the app in Play Console, upload the first `.aab` once by hand if
   Play asks, and add a Google service-account key as
   `google-service-account.json` for automated submits (never commit that file).
3. Fill in the store listing from `store-listing.md`, add screenshots, set the
   privacy/support URLs, and complete each store's privacy questionnaire
   (this app collects no data — see the listing pack).
4. Submit for review in each console. Apple review is typically 1–3 days;
   Google Play first review can take a few days to ~2 weeks for new accounts.

## Updating the directory

Edit/replace `src/data/cities.json` (same fields), bump `version` in
`app.json`, rebuild, resubmit. For JS-only changes later, `eas update` can
ship over-the-air updates without store review.
