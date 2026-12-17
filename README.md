# SmartShopAI Frontend

React Native + Expo frontend for SmartShop backend APIs.

## Quick Start

1. Install dependencies

```bash
npm install
```

2. Point app to backend API (recommended)

```bash
# PowerShell
$env:EXPO_PUBLIC_API_URL="http://127.0.0.1:8000"
```

3. Start Expo

```bash
npx expo start
```

4. Open platform

- Web: press `w`
- Android emulator: press `a`
- iOS simulator (macOS): press `i`

## API URL Notes

- App now auto-detects API URL for local dev.
- You can always override with `EXPO_PUBLIC_API_URL`.
- For physical devices, set `EXPO_PUBLIC_API_URL` to your LAN IP, e.g. `http://192.168.1.10:8000`.

## Visual Validation Flow

1. Open the app. It starts on Search, without a login.
2. Tap a suggested search and see the price, then the buy or wait advice.
3. Open Wishlist. It explains why to log in.
4. Request OTP and verify OTP. The app returns to the Wishlist.
