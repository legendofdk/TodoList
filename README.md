# Organize Pro

React Native/Expo app skeleton for a mobile-first productivity app.

## React Native App

The app uses Expo SDK 54, React Native 0.81, React Navigation, and AsyncStorage for local-first data.

SDK 54 is used so the project can run in Expo Go on a physical iPhone during the SDK 55 transition period.

```sh
npm install
npm run start
```

Current source structure:

```text
src/
  core/
  features/
  shared/
```

`src/core` contains bootstrap, providers, and navigation. `src/features` contains product modules like ToDo, Calendar, Finance, Onboarding, and Account. `src/shared` contains reusable components, theme tokens, scale utilities, and shared helpers.
