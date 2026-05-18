// lib/supabase.ts
//
// Creates and exports a single shared Supabase client used throughout the entire app.
//
// Think of this like a database connection object — you create it once at startup
// and import it wherever you need to read or write data, or call auth functions.
// Creating multiple clients would cause them to each maintain separate session state,
// so we keep exactly one here and import it everywhere else.

import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';

// SecureStore keys can only be alphanumeric + . - _, and max 256 chars.
// Supabase auth keys can contain special chars, so we sanitize them.
function sanitizeKey(key: string): string {
  return key.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 256);
}

// This adapter teaches the Supabase client to save/load its session token
// using SecureStore instead of AsyncStorage.
//
// Why SecureStore?
//   The session token is a JWT that grants full access to the user's data.
//   AsyncStorage writes it as plaintext on the device's filesystem.
//   SecureStore encrypts it using the iOS Keychain / Android Keystore —
//   the same hardware-backed storage used by banking apps.
const ExpoSecureStoreAdapter = {
  getItem: (key: string): Promise<string | null> =>
    SecureStore.getItemAsync(sanitizeKey(key)),

  setItem: (key: string, value: string): Promise<void> =>
    SecureStore.setItemAsync(sanitizeKey(key), value),

  removeItem: (key: string): Promise<void> =>
    SecureStore.deleteItemAsync(sanitizeKey(key)),
};

// EXPO_PUBLIC_ prefix makes these values available in the app bundle.
// They are NOT secret — the anon key is safe to expose because RLS policies
// enforce per-user access at the database level.
// Never use the service_role key here; it bypasses all RLS.
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    // Supabase should not try to detect a session from the URL in a native app —
    // we handle the OAuth redirect manually in AuthContext.
    detectSessionInUrl: false,
  },
});
