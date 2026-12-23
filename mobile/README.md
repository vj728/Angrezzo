# Angrezzo Mobile (Expo + TypeScript)

Hindi-to-English language learning app built with React Native, Expo, and TypeScript.
Licensed under **AGPL-3.0** — see [LICENSE](./LICENSE) and [NOTICE.md](./NOTICE.md).

## Run on your Android phone (Expo Go)

1. Install **Expo Go** from the Google Play Store on your Android phone.
2. Connect your phone and computer to the **same Wi-Fi network**.
3. Open a terminal in `mobile/`:
   ```sh
   cd mobile
   npm install
   npx expo start
   ```
4. A QR code appears in the terminal.
5. Open **Expo Go** on your Android phone and tap **Scan QR code**.
6. Scan the QR code from the terminal — Angrezzo loads directly on your phone.

> If your phone and computer are on different networks or the connection is blocked by Wi-Fi firewall, run:
> ```sh
> npx expo start --tunnel
> ```

## Useful commands
- `npm run typecheck` — check TypeScript types
- `npm start` — start the Expo dev server
- `npm run android` — open on a connected Android device/emulator
