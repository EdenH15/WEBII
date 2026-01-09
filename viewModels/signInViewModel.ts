import { signInSmart, signInWithGoogleCredential } from '@/services/authService';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Animated } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

export function useSignInViewModel(onSuccess: () => void) {
  /* STATE */
  const [step, setStep] = useState<'identifier' | 'password'>('identifier');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  /* ANIMATION */
  const fade = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(0)).current;

  /* GOOGLE AUTH */
  const [request, response, promptAsync] = Google.useAuthRequest({
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    scopes: ['profile', 'email'],
  });

  useEffect(() => {
    if (response?.type === 'success') {
      const idToken = response.authentication?.idToken;
      if (idToken) {
        handleGoogleLoginSuccess(idToken);
      }
    }
  }, [response]);

  const handleGoogleLoginSuccess = async (idToken: string) => {
    try {
      await signInWithGoogleCredential(idToken);
      onSuccess();
    } catch {
      Alert.alert('Sign in failed', 'Unable to connect with Google.');
    }
  };

  /* ANIMATION STEP CHANGE */
  useEffect(() => {
    fade.setValue(0);
    translateX.setValue(-25);

    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }),
      Animated.timing(translateX, { toValue: 0, duration: 220, useNativeDriver: true }),
    ]).start();
  }, [step]);

  /* VALIDATION */
  const canGoNext = useMemo(() => identifier.trim().length > 0, [identifier]);
  const canSignIn = useMemo(
    () => identifier.trim().length > 0 && password.length > 0,
    [identifier, password]
  );

  /* MAIN LOGIN LOGIC */
  const handlePrimaryPress = async () => {
    if (step === 'identifier') {
      if (!canGoNext) return;
      setStep('password');
      return;
    }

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
