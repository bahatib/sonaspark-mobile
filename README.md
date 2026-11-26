# SonaPark mobile app

React Native (Expo SDK 58) · Expo Router · TypeScript. Built from the Figma file "SonaSpark", page "Newer Version".

```bash
npm install
npx expo start          # then open in Expo Go / an emulator, or press w for web
npm run typecheck
```

The API in `../api` must be running on the same computer. In development the Expo dev server forwards
`/api/v1` to it (`metro.config.js`), so the phone only needs to reach Expo: same Wi-Fi, `--tunnel` and USB
all work without any setup. Set `EXPO_PUBLIC_API_URL` (see `.env.example`) to point at a deployed API;
production builds should use HTTPS.

## Structure

```
src/app/                 screens (Expo Router)
  index.tsx              intro screen
  welcome.tsx            "Get Started"
  onboarding.tsx         the three onboarding pages
  (tabs)/                Home, Hazard Alerts, ToolKits, Policy, Profile + the floating navigation bar
  pollutants.tsx         pollutant selection
src/components/          navigation bar, cards, chart, gauge, bottom sheets
src/lib/                 API client, cached queries (offline), usage analytics
src/theme/               colours and text styles from the Figma design system
assets/                  images and icons exported from Figma
```

## How the design was implemented

- **Tokens**: the four colours and fourteen text styles of the "Design System" page are in `src/theme`. Font: Epilogue.
- **Fully specified from Figma** (exact values and exported assets): intro, welcome, onboarding 1–3, navigation bar.
- **Illustrations** are the Figma vector layers composed with Figma's own layout and rendered to PNG at 1×/2×/3×
  (`assets/illustrations`). The intro background is an animated fill in Figma (a 32 MB GIF); it ships as a 1.5 MB
  MP4 with its first frame as a still (`assets/images/splash-bg.*`).
- **Charts and the gauge** are drawn from API data. With the seeded data they reproduce the curves and the ring in the design.
- **Layout** uses the positions of the 440 × 956 frames and flexes on other screen sizes.

## Pending design assets

Figma's MCP tool-call limit (Starter plan) was reached before the specs of the screens below could be pulled.
They were built from the frame geometry (exact positions and sizes of every layer), 1:1 screenshots of the frames,
and the design-system tokens, with text styles matched against Epilogue's metrics. They need one verification pass
against Figma once access is available again:

| Screen | Figma node |
| --- | --- |
| Dashboard (warning / danger / success / navbar) | `2320:87`, `2405:519`, `2405:711`, `2402:374` |
| Hazard Alerts, alert details | `2405:801`, `2464:764` |
| ToolKits | `2493:978` |
| Policy | `2515:1477` |
| Profile, pollutant selection | `2524:1732`, `2526:1998` |
| Components: weather row, pollutant card, alert, sources | `2353:156`, `2397:118`, `2461:396`, `2508:1143` |

Known stand-ins, all isolated so they can be swapped without touching the screens:

- **Two icons are redrawn, not exported**: the linked-hexagon icon of the weather rows and the glyph in the round
  badge of alert/toolkit cards (`WeatherIcon` and `HazardGlyph` in `src/components/icons.tsx`).
- **Pin, chevron and arrows** use the original paths of the icon libraries named in the Figma layers (IconPark
  `local-two` / `down`, Feather arrows) rather than the Figma exports.
- **Profile photos** (dashboard and profile) are user data; until a user has an `avatarUrl` the app shows their initial.
- **Fonts of two components** did not match Epilogue when measured: the filter chips and the three lines of the
  profile card. They currently use Epilogue.

## Notifications

`src/lib/notifications.ts` handles permission, delivery and what tapping a notification opens.

- **In Expo Go** (and on web) the app collects its waiting messages from the API and shows them as local
  notifications: when it opens, when it returns to the foreground, and every 5 minutes while it runs. Remote
  push is not available in Expo Go on Android.
- **In a development or release build** the app registers an Expo push token and the server pushes messages,
  so they arrive with the app closed. This needs, once:
  1. an Expo project: `npx eas-cli@latest init` (adds the project ID to `app.json`);
  2. Firebase Cloud Messaging credentials for Android (and an Apple push key for iOS), added with
     `npx eas-cli@latest credentials`;
  3. a build: `npx eas-cli@latest build --profile development --platform android`.
  See https://docs.expo.dev/push-notifications/push-notifications-setup/ for the current steps.

No code change is needed between the two: the app uses push when a token can be obtained and falls back to
collecting otherwise. Profile → Notifications shows which one is active and sends a test.

## Beyond the design

Added on top of the Figma screens, in the same visual language (see `docs/SonaPark-Product-Specification.md`):

- **Live location.** The app asks for location once, rounds it to about 1 km on the phone (`src/lib/position.ts`)
  and follows the phone. If location is refused, the user searches for a place instead.
- **Source label** under the dashboard message: "Measured at …" or "Estimated for your area …".
- **Best time outside** and **neighbours' reports** cards on the dashboard, and the report sheet.
- **No account.** New users are guests; a name can be added from the profile card.
- Bottom sheets (the alert-details pattern) for: locations with search, toolkit steps, policy summary, reports,
  name, notifications, privacy and data.
- On the pollutant screen, tapping a card tracks or un-tracks it; un-tracked cards are outlined.

The dashboard no longer matches the design's sample numbers because it shows real data. Run the API with
`SONAPARK_DATA=demo` to see the design's values (AQI 80, 70°C).
