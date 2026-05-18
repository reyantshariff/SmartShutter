// contexts/AuthContext.tsx
//
// Provides authentication state and actions to every screen in the app.
//
// A React context is like a global variable that any component can read without
// having to pass it down through props. This one exposes:
//   - `user`    — the currently logged-in user (null if signed out)
//   - `session` — the raw auth session, which contains the JWT access token
//   - `loading` — true while the app is checking whether a saved session exists
//   - auth functions: signUp, signIn, signInWithGoogle, signOut
//
// Usage in any screen:
//   const { user, signIn, signOut } = useAuth();

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { makeRedirectUri } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { supabase } from '../lib/supabase';

// Tells expo-web-browser to dismiss itself and hand control back to the app
// after the OAuth redirect completes. Must be called at module level.
WebBrowser.maybeCompleteAuthSession();

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, username: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  // Start as true so the app waits for the saved session check before rendering screens.
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // onAuthStateChange fires immediately with the current session (if one is saved
    // in SecureStore from a previous app launch), and again whenever the user signs
    // in, signs out, or their token is refreshed.
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    // Clean up the listener when the AuthProvider unmounts (rare, but correct).
    return () => subscription.unsubscribe();
  }, []);

  // Creates a new account.
  // The username is passed as metadata so the database trigger (migration 003)
  // can pick it up and insert it into public.users automatically.
  const signUp = async (email: string, password: string, username: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username },
      },
    });
    if (error) throw error;
  };

  // Signs in with an existing email + password.
  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  // Signs in via Google using a PKCE (Proof Key for Code Exchange) flow.
  //
  // PKCE is a security protocol for OAuth on native apps. Instead of embedding
  // a client secret in the app (which could be extracted), it generates a
  // one-time "code verifier" that proves the token exchange came from the same
  // device that started the login.
  //
  // Flow:
  //   1. Ask Supabase for a Google login URL (Supabase acts as the OAuth middleman)
  //   2. Open that URL in the phone's browser
  //   3. User logs into Google and grants permission
  //   4. Google redirects to smartshutter:// with a short-lived authorization code
  //   5. We exchange that code for a full session via Supabase
  const signInWithGoogle = async () => {
    // This is the URL Google will redirect to after the user logs in.
    // "smartshutter" matches the scheme we set in app.json.
    const redirectTo = makeRedirectUri({ scheme: 'smartshutter', path: 'auth/callback' });

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        // Don't open the browser automatically — we'll do it ourselves below
        // so we can capture the redirect and exchange the code.
        skipBrowserRedirect: true,
      },
    });

    if (error) throw error;
    if (!data.url) throw new Error('No OAuth URL returned from Supabase');

    // Open the Google login page. openAuthSessionAsync watches for a redirect
    // back to `redirectTo` and returns the full redirect URL when it sees it.
    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);

    if (result.type === 'success') {
      // Extract the authorization code from the redirect URL's query string.
      const url = new URL(result.url);
      const code = url.searchParams.get('code');

      if (code) {
        // Exchange the code for a real session. onAuthStateChange will fire
        // automatically once the session is set, updating `user` and `session`.
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) throw exchangeError;
      }
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signUp, signIn, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

// Convenience hook so screens can write `const { user } = useAuth()`
// instead of importing AuthContext and useContext separately.
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return context;
}
