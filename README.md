# Module 05 – CraveKart Advanced Food Ordering App

A React Native + Expo demo project for the CodeMax Advanced Mobile Development module.

## Features
- Zustand global cart state (add, remove, quantity, total)
- Local order confirmation notification using Expo Notifications
- Foreground location permission and current coordinate lookup
- Gallery permission and image selection using Expo ImagePicker
- Error boundary and guarded async operations
- Food categories, cart and demo checkout

## Setup
1. Install Node.js LTS and Expo Go.
2. Run `npm install` (PowerShell users can use `npm.cmd install`).
3. Run `npx expo start` (PowerShell users can use `npx.cmd expo start`).
4. Scan the QR code using Expo Go.

## Notes
- This is a learning/demo food ordering app. Checkout does not process real payments or send orders to a restaurant.
- Notifications, location and gallery permissions are requested on-device. For some native features, use a development build if Expo Go reports a limitation.
- Do not commit private credentials or `.env` files.
- Before submitting, test on a physical device and capture screenshots of the app and permission flows.
