# BarTally mobile (iPhone, iPad, Android)

Expo app that opens the BarTally web app in a native shell with camera access, tap haptics, offline screen and Android back button.
Change HOME in App.js to the final BarTally address before building.

Build (needs an Expo account and Apple/Google developer accounts):
  npm install
  npx eas-cli build --platform android --profile preview     (private test APK)
  npx eas-cli build --platform ios --profile production       (TestFlight / App Store)
  npx eas-cli submit --platform ios
