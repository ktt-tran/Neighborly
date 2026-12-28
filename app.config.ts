import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * App config. The Android Google Maps key comes from a non-public environment
 * variable so it is never committed or exposed to JavaScript. Restrict it in
 * Google Cloud Console to the app's package name and the Maps SDK only.
 */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Neighborly',
  slug: 'Neighborly',
  version: '1.1.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'neighborly',
  userInterfaceStyle: 'light',
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.neighborly.app',
  },
  android: {
    package: 'com.neighborly.app',
    adaptiveIcon: {
      backgroundColor: '#FFF8F0',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
    blockedPermissions: ['android.permission.RECORD_AUDIO'],
  },
  web: {
    output: 'static',
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    'expo-font',
    'expo-image',
    'expo-status-bar',
    'expo-web-browser',
    '@react-native-community/datetimepicker',
    [
      'expo-image-picker',
      {
        photosPermission: 'Neighborly uses your photos so you can add pictures of tools you lend.',
        cameraPermission: false,
        microphonePermission: false,
      },
    ],
    [
      'expo-location',
      {
        // Foreground only: Neighborly never tracks location in the background.
        locationWhenInUsePermission:
          'Neighborly uses your location to show tools near you and to set a pickup area for your listings.',
      },
    ],
    [
      'react-native-maps',
      {
        androidGoogleMapsApiKey: process.env.GOOGLE_MAPS_ANDROID_API_KEY,
      },
    ],
    [
      'expo-splash-screen',
      {
        image: './assets/images/splash-icon.png',
        imageWidth: 200,
        resizeMode: 'contain',
        backgroundColor: '#FFF8F0',
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
});
