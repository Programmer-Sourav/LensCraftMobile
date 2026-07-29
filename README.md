# LensCraft Mobile — React Native (Android)

Same backend as the web app. Same Redux patterns. Same atomic design.

## Quick Start

```bash
# 1. Backend must be running first
cd photography-store/backend && npm run dev   # :5000

# 2. Install + run mobile
cd LensCraftMobile
npm install
cd android && ./gradlew clean && cd ..
npm start          # Metro bundler
npm run android    # Emulator or device
```

Emulator API URL: 10.0.2.2:5000 (alias for localhost on Android emulator)
Physical device:  Replace with your local IP in src/api/apiClient.ts

## Architecture
- Atomic Design: atoms / molecules / organisms / screens
- Redux Toolkit: authSlice, cartSlice, productsSlice
- Custom hooks: useAuth, useCart, useProducts, useHomeData, useOrder
- MMKV encrypted storage for JWT tokens (mobile HttpOnly cookie equivalent)
- FlashList (Shopify) for virtualized product grid
- Separated read/write API files (SRP)

## Demo Credentials (after seeding backend)
- Admin: admin@lenscraft.com / Admin@123456
- User:  jane@example.com / User@123456
