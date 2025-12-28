import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated, Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { signInWithUsername } from '../services/authService';


export default function SignInScreen() {
  const router = useRouter();

  const [step, setStep] = useState<'identifier' | 'password'>('identifier');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const fade = useRef(new Animated.Value(1)).current;
const translateX = useRef(new Animated.Value(0)).current;

useEffect(() => {
  // בכל פעם שה-step משתנה נריץ אנימציה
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


  const canGoNext = useMemo(() => identifier.trim().length > 0, [identifier]);
  const canSignIn = useMemo(
    () => identifier.trim().length > 0 && password.length > 0,
    [identifier, password]
  );

  const handlePrimaryPress = async () => {
    if (step === 'identifier') {
      if (!canGoNext) return;
      setStep('password');
      return;
    }

    if (!canSignIn) return;

    try {
      await signInWithUsername({
        username: identifier,
        password,
      });

      router.replace('/dashboard');
    } catch (error: any) {
        Alert.alert(
          'Sign in failed',
          'The username or password is incorrect. Please try again.'
        );

        setPassword('');
        setIdentifier('');
        setStep('identifier');
      }

  };

  return (
    <View style={styles.container}>
      {/* Logo text */}
      <Text style={styles.logoText}>
        <Text style={styles.web}>WEB</Text>
        <Text style={styles.ii}>II</Text>
      </Text>

      {/* Title */}
      <Text style={styles.title}>Sign In</Text>
      <Text style={styles.subtitle}>Use your WEBII account</Text>

     {/* Animated input area */}
<Animated.View
  style={{
    opacity: fade,
    transform: [{ translateX: translateX }],
  }}
>
  {step === 'identifier' && (
    <TextInput
      placeholder="Email or username"
      placeholderTextColor="#999"
      style={styles.input}
      autoCapitalize="none"
      value={identifier}
      onChangeText={setIdentifier}
    />
  )}

  {step === 'password' && (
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


      {/* Primary button */}
      <TouchableOpacity
        style={[
          styles.primaryButton,
          (step === 'identifier' ? !canGoNext : !canSignIn) && styles.buttonDisabled,
        ]}
        onPress={handlePrimaryPress}
        activeOpacity={0.9}
      >
        <Text style={styles.primaryButtonText}>
          {step === 'identifier' ? 'Next' : 'Sign In'}
        </Text>
      </TouchableOpacity>

      {/* Back to email (רק בשלב הסיסמה) */}
      {step === 'password' && (
        <TouchableOpacity onPress={() => setStep('identifier')}>
          <Text style={styles.linkCenter}>Back to email</Text>
        </TouchableOpacity>
      )}

      {/* Forgot password */}
      <TouchableOpacity onPress={() => router.push('/forgot-password')}>
        <Text style={styles.linkCenter}>Forgot password?</Text>
      </TouchableOpacity>

      {/* Divider */}
      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.or}>OR</Text>
        <View style={styles.dividerLine} />
      </View>

      {/* Google button (אייקון בצד ימין בלי להגדיל מסגרת) */}
      <TouchableOpacity style={styles.googleButton} activeOpacity={0.9}>
        <Text style={styles.googleButtonText}>Continue with Google</Text>

        <Image
          source={require('../assets/images/google.png')}
          style={styles.googleIcon}
          resizeMode="contain"
        />
      </TouchableOpacity>

      {/* Create account */}
      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={() => router.push('/sign-up')}
        activeOpacity={0.9}
      >
        <Text style={styles.secondaryButtonText}>Create an account</Text>
      </TouchableOpacity>
    </View>
  );
}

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
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 3,
  },
  web: { color: '#FFD84D' },
  ii: { color: '#7B2EFF' },

  title: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 4,
  },
  subtitle: {
    textAlign: 'center',
    color: '#666',
    marginBottom: 24,
  },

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
  buttonDisabled: {
    opacity: 0.45,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },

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
  or: {
    marginHorizontal: 10,
    color: '#999',
    fontWeight: '600',
  },

  googleButton: {
    borderWidth: 2,
    borderColor: '#7B2EFF',
    backgroundColor: '#FFEFFF',
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    position: 'relative',
  },
  googleButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
  googleIcon: {
    width: 22,
    height: 22,
    position: 'absolute',
    right: 18,
  },

  secondaryButton: {
    borderWidth: 1,
    borderColor: '#7B2EFF',
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#7B2EFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
