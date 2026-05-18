// app/(app)/_layout.tsx
//
// Layout for all protected screens (screens only signed-in users can see).
// The root _layout.tsx redirects unauthenticated users away before they ever
// reach this group, so we don't need any extra auth checks here.

import { Stack } from 'expo-router';

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}
