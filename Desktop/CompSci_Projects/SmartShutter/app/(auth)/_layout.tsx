// app/(auth)/_layout.tsx
//
// Layout for the authentication screens (sign-in and sign-up).
// Uses a Stack navigator so you get a native push/pop transition between them.
// The root _layout.tsx handles redirecting away from here if the user is already signed in.

import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}
