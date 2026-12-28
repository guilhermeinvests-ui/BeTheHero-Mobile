# Be The Hero — Mobile

Mobile app (Expo / React Native) for Be The Hero: it lists the incidents
(cases) registered by ONGs and lets a hero contact the ONG by WhatsApp or
email from the incident detail screen. The UI is in Portuguese.

Built with Expo SDK 58, React Native, React Navigation (stack navigator) and
axios. It runs in Expo Go or an Android/iOS emulator/simulator against the
Be The Hero backend API.

## Prerequisites

- Node.js 22 or newer (developed on Node 24) and npm
- Docker (for the backend), or another way to run the Be The Hero API on
  port 3333
- Expo Go on a physical device, or an Android emulator / iOS simulator

## 1. Start the backend first

The app talks to the Be The Hero API on port **3333**. From the sibling
backend checkout:

```bash
cd ../BeTheHero
docker compose up --build
```

Leave it running; the API should answer at `http://localhost:3333/incidents`.

## 2. Install and start the app

```bash
npm install
npm start
```

Then either:

- **Physical device:** install Expo Go, make sure the phone and the computer
  are on the same Wi-Fi/LAN, and scan the QR code printed by `npm start`.
- **Android emulator:** start an emulator, then press `a` in the Expo CLI
  terminal (or run `npm run android`).
- **iOS simulator (macOS):** press `i` (or run `npm run ios`).

## API URL resolution

`src/services/apiUrl.js` resolves the backend base URL in this order:

1. **`EXPO_PUBLIC_API_URL`** environment variable, if set. Copy
   `.env.example` to `.env` and set it, then restart `npm start`. Examples:
   - Android emulator: `EXPO_PUBLIC_API_URL=http://10.0.2.2:3333`
     (`10.0.2.2` is the emulator's alias for the host machine)
   - Physical device: `EXPO_PUBLIC_API_URL=http://192.168.1.10:3333`
     (replace with your computer's LAN IP)
2. **Derived from the Expo dev server host** (`Constants.expoConfig.hostUri`):
   the app reuses that host with port 3333, e.g. dev server at
   `192.168.1.10:8081` → API at `http://192.168.1.10:3333`. This is the
   default path and works for Expo Go on the same LAN and for emulators when
   the backend compose runs on the same machine.
3. **Fallback:** `http://10.0.2.2:3333` (Android emulator host loopback),
   used when no dev-server host is available (for example Expo tunnel mode,
   whose `*.exp.direct` host reaches the dev server but not the backend —
   set `EXPO_PUBLIC_API_URL` in that case).

Notes for a physical device: the phone must reach the computer's LAN IP on
port 3333, so allow incoming connections through the computer's firewall if
the list does not load, and keep both devices on the same network.

## Tests

```bash
npm test
```

Jest with `jest-expo` and React Native Testing Library: API URL resolution,
pt-BR currency formatting, and render/interaction tests for the Incidents
and Detail screens with the API, navigation and mail composer mocked.

## Bundle check

```bash
npx expo-doctor
npx expo export --platform android
```

`expo export` produces a Metro bundle under `dist/` and verifies the app
bundles cleanly without a device.

## Project layout

- `App.js` — entry component
- `src/routes.js` — stack navigator (`Incidents`, `Detail`, headers hidden)
- `src/pages/Incidents` — incident list with pagination
  (`GET incidents?page=N`, total from the `x-total-count` header)
- `src/pages/Detail` — incident detail with WhatsApp and email actions
- `src/services/api.js` / `src/services/apiUrl.js` — axios client and API
  URL resolution
- `src/utils/formatCurrency.js` — pt-BR/BRL currency formatting via the
  runtime's built-in `Intl` (Hermes)

Android package and iOS bundle identifier: `com.guilhermeinvests.bethehero`.
URL scheme: `bethehero`.
