import { signInSmart, signInWithGoogleCredential } from '@/services/authService';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Animated } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

/**
 * ViewModel for the Sign-In screen.
 * Handles all input logic, validation, animations,
 * and Google authentication. No UI code here.
 */
export function useSignInViewModel(onSuccess: () => void) {

  /* -------------------- STATE -------------------- */

  // Controls the login flow: first enter identifier, then password
  const [step, setStep] = useState<'identifier' | 'password'>('identifier');

  // User input fields
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');


  /* -------------------- ANIMATIONS -------------------- */

  // Fade-in animation for step transitions
  const fade = useRef(new Animated.Value(1)).current;

  // Slide animation for step transitions
  const translateX = useRef(new Animated.Value(0)).current;


  /* -------------------- GOOGLE AUTH -------------------- */

  // Expo Google OAuth request
  const [request, response, promptAsync] = Google.useAuthRequest({
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    scopes: ['profile', 'email'],
  });

  /**
   * Handles the OAuth response from Google.
   */
  useEffect(() => {
    if (response?.type === 'success') {
      const idToken = response.authentication?.idToken;
      if (idToken) {
        handleGoogleLoginSuccess(idToken);
      }
    }
  }, [response]);

  /**
   * Signs in using Google ID token.
   */
  const handleGoogleLoginSuccess = async (idToken: string) => {
    try {
      await signInWithGoogleCredential(idToken);
      onSuccess();
    } catch {
      Alert.alert('Sign in failed', 'Unable to connect with Google.');
    }
  };


  /* -------------------- STEP ANIMATION -------------------- */

  /**
   * Runs fade + slide animation whenever login step changes.
   */
  useEffect(() => {
    fade.setValue(0);
    translateX.setValue(-25);

    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }),
      Animated.timing(translateX, { toValue: 0, duration: 220, useNativeDriver: true }),
    ]).start();
  }, [step]);


  /* -------------------- VALIDATION -------------------- */

  // True when user entered identifier
  const canGoNext = useMemo(
    () => identifier.trim().length > 0,
    [identifier]
  );

  // True when identifier + password are filled
  const canSignIn = useMemo(
    () => identifier.trim().length > 0 && password.length > 0,
    [identifier, password]
  );


  /* -------------------- MAIN LOGIN LOGIC -------------------- */

  /**
   * Handles the main button press:
   * 1) Moves from identifier → password
   * 2) Tries to sign in when both fields are valid
   */
  const handlePrimaryPress = async () => {
    // Step 1: go to password input
    if (step === 'identifier') {
      if (!canGoNext) return;
      setStep('password');
      return;
    }

    // Step 2: try to sign in
    if (!canSignIn) return;

    try {
      await signInSmart({ identifier, password });
      onSuccess();
    } catch {
      Alert.alert('Sign in failed', 'The username or password is incorrect.');
      setPassword('');
      setStep('identifier');
    }
  };


  /* -------------------- RETURNED API -------------------- */

  return {
    // exposed state
    step,
    identifier,
    password,
    canGoNext,
    canSignIn,
    fade,
    translateX,
    request,

    // setters
    setIdentifier,
    setPassword,
    setStep,

    // actions
    promptAsync,
    handlePrimaryPress,
  };
}
