// app/_layout.tsx
//
// The root layout — the outermost wrapper around every screen in the app.
//
// Two jobs:
//   1. Wrap everything in <AuthProvider> so every screen can call useAuth()
//   2. Watch the auth state and redirect users to the right section of the app:
//        - Not signed in  →  (auth)/sign-in
//        - Signed in      →  (app) (the home screen)
//
// expo-router renders this file first before showing any screen. The redirect
// logic here means screens in (app) never render for signed-out users, and
// screens in (auth) never render for already-signed-in users.

import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { AuthProvider, useAuth } from '../contexts/AuthContext';

function RootNavigator() {
  const { user, loading } = useAuth();
  const router = useRouter();
  // segments is an array of the current URL path pieces, e.g. ["(auth)", "sign-in"]
  const segments = useSegments();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!user && !inAuthGroup) {
      // No session and not already on an auth screen → go to sign-in
      router.replace('/(auth)/sign-in');
    } else if (user && inAuthGroup) {
      // Has a session but still on an auth screen → go to the app
      router.replace('/(app)');
    }
  }, [user, loading, segments]);

  // Show a spinner while we check SecureStore for a saved session.
  // Without this, there would be a flash of the wrong screen on launch.
  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // <Slot /> renders whichever child route is currently active.
  return <Slot />;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}
