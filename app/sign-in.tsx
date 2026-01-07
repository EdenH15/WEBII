import * as Google from 'expo-auth-session/providers/google';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { signInSmart, signInWithGoogleCredential } from '../services/authService';

// Ensures the auth session is properly completed when returning from the browser
WebBrowser.maybeCompleteAuthSession();

// Sign in screen with email/username + password authentication
export default function SignInScreen() {
  const router = useRouter();

  /* STATE */
  const [step, setStep] = useState<'identifier' | 'password'>('identifier');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const fade = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(0)).current;

  /* GOOGLE AUTH CONFIG  */
  const [request, response, promptAsync] = Google.useAuthRequest({
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    scopes: ['profile', 'email'],
  });

  // Handles the result returned from the Google OAuth flow
  useEffect(() => {
    if (response?.type === 'success') {
      const idToken = response.authentication?.idToken;
      if (!idToken) return;

      handleGoogleLoginSuccess(idToken);
    }
  }, [response]);

  // Signs in the user using the Google ID token
  const handleGoogleLoginSuccess = async (idToken: string) => {
    try {
      await signInWithGoogleCredential(idToken);
      router.replace('/dashboard');
    } catch (error) {
      console.error(error);
      Alert.alert('Sign in failed', 'Unable to connect with Google.');
    }
  };

  /*STEP TRANSITION ANIMATION*/
  useEffect(() => {
    fade.setValue(0);
    translateX.setValue(-25);

    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start();
  }, [step]);

  // Validation for step transitions
  const canGoNext = useMemo(() => identifier.trim().length > 0, [identifier]);
  const canSignIn = useMemo(
    () => identifier.trim().length > 0 && password.length > 0,
    [identifier, password]
  );

  /*PRIMARY LOGIN HANDLER*/
  const handlePrimaryPress = async () => {
    if (step === 'identifier') {
      if (!canGoNext) return;
      setStep('password');
      return;
    }

    if (!canSignIn) return;

    try {
      await signInSmart({ identifier, password });
      router.replace('/dashboard');
    } catch {
      Alert.alert('Sign in failed', 'The username or password is incorrect.');
      setPassword('');
      setStep('identifier');
    }
  };

  /*UI*/
  return (
    <View style={styles.container}>
      <Text style={styles.logoText}>
        <Text style={styles.web}>WEB</Text>
        <Text style={styles.ii}>II</Text>
      </Text>

      <Text style={styles.title}>Sign In</Text>
      <Text style={styles.subtitle}>Use your WEBII account</Text>

      <Animated.View style={{ opacity: fade, transform: [{ translateX }] }}>
        {step === 'identifier' ? (
          <TextInput
            placeholder="Email or username"
            placeholderTextColor="#999"
            style={styles.input}
            autoCapitalize="none"
            value={identifier}
            onChangeText={setIdentifier}
          />
        ) : (
          <TextInput
            placeholder="Password"
            placeholderTextColor="#999"
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        )}
      </Animated.View>

      <TouchableOpacity
        style={[
          styles.primaryButton,
          (step === 'identifier' ? !canGoNext : !canSignIn) &&
            styles.buttonDisabled,
        ]}
        onPress={handlePrimaryPress}
      >
        <Text style={styles.primaryButtonText}>
          {step === 'identifier' ? 'Next' : 'Sign In'}
        </Text>
      </TouchableOpacity>

      {step === 'password' && (
        <TouchableOpacity onPress={() => setStep('identifier')}>
          <Text style={styles.linkCenter}>Back to email</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity onPress={() => router.push('/forgot-password')}>
        <Text style={styles.linkCenter}>Forgot password?</Text>
      </TouchableOpacity>
      <TouchableOpacity
  onPress={() => router.push('/worker-login')}
  activeOpacity={0.8}
>
  <Text style={styles.workerLink}>
    Team member? Join with code
  </Text>
</TouchableOpacity>


      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.or}>OR</Text>
        <View style={styles.dividerLine} />
      </View>

      {/* Opens the Google OAuth login flow via Expo */}
      <TouchableOpacity
        style={styles.googleButton}
        onPress={() => promptAsync({ useProxy: true } as any)}
        disabled={!request} // Disabled until the auth request is ready
        activeOpacity={0.9}
      >
        <Text style={styles.googleButtonText}>Continue with Google</Text>
        <Image
          source={require('../assets/images/google.png')}
          style={styles.googleIcon}
        />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={() => router.push('/sign-up')}
      >
        <Text style={styles.secondaryButtonText}>Create an account</Text>
      </TouchableOpacity>
    </View>
  );
}

/*STYLES*/
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFEFFF',
    padding: 24,
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 50,
    fontWeight: '800',
    marginBottom: 12,
    textAlign: 'center',
  },
  web: { color: '#FFD84D' },
  ii: { color: '#7B2EFF' },
  title: { fontSize: 24, fontWeight: '700', textAlign: 'center' },
  subtitle: { textAlign: 'center', color: '#666', marginBottom: 24 },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: '#7B2EFF',
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 18,
  },
  primaryButton: {
    backgroundColor: '#7B2EFF',
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonDisabled: { opacity: 0.45 },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  linkCenter: {
    color: '#7B2EFF',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 14,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(123,46,255,0.25)',
  },
  or: { marginHorizontal: 10, color: '#999', fontWeight: '600' },
  googleButton: {
    borderWidth: 2,
    borderColor: '#7B2EFF',
    backgroundColor: '#FFEFFF',
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  googleButtonText: { color: '#333', fontSize: 16, fontWeight: '600' },
  googleIcon: { width: 22, height: 22, position: 'absolute', right: 18 },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#7B2EFF',
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: 'center',
  },
  secondaryButtonText: { color: '#7B2EFF', fontSize: 16, fontWeight: '700' },
workerLink: {
  marginTop: 28,      
  marginBottom: 12,   
  textAlign: 'center',
  color: '#7B2EFF',
  fontWeight: '700',
},


});
