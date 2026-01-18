import { useRouter } from 'expo-router';
import React from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { useForgotPasswordViewModel } from '@/viewModels/forgotPasswordViewModel';

export default function ForgotPasswordScreen() {
  const router = useRouter();

  // ViewModel
  const vm = useForgotPasswordViewModel(() => {
    router.replace('../sign-in');
  });

  return (
    <View style={styles.container}>
      {/* Logo */}
      <Text style={styles.logoText}>
        <Text style={styles.web}>WEB</Text>
        <Text style={styles.ii}>II</Text>
      </Text>

      <Text style={styles.title}>Forgot Password</Text>
      <Text style={styles.subtitle}>
        Enter your email and we’ll send you a reset link
      </Text>

      {/* Email Input */}
      <TextInput
        value={vm.email}
        onChangeText={vm.setEmail}
        placeholder="Email"
        placeholderTextColor="#999"
        style={styles.input}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      {/* Send Link Button */}
      <TouchableOpacity
        style={[styles.primaryButton, !vm.isEmailValid && styles.buttonDisabled]}
        onPress={vm.sendLink}
        activeOpacity={0.9}
        disabled={!vm.isEmailValid}
      >
        <Text style={styles.primaryButtonText}>Send reset link</Text>
      </TouchableOpacity>

      {/* Back */}
      <TouchableOpacity
        onPress={() => router.push('./sign-in')}
        activeOpacity={0.8}
      >
        <Text style={styles.linkCenter}>Back to sign in</Text>
      </TouchableOpacity>
    </View>
  );
}

/* ======================================================== */
/*                          STYLES                          */
/* ======================================================== */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFEFFF',
    padding: 24,
    justifyContent: 'center',
  },

  logoText: {
    fontSize: 46,
    fontWeight: '800',
    marginBottom: 10,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.18)',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 3,
  },
  web: { color: '#FFD84D' },
  ii: { color: '#7B2EFF' },

  title: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 2,
  },

  subtitle: {
    textAlign: 'center',
    color: '#666',
    marginBottom: 18,
  },

  input: {
    borderBottomWidth: 1,
    borderBottomColor: '#7B2EFF',
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 14,
  },

  primaryButton: {
    backgroundColor: '#7B2EFF',
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 12,
  },

  buttonDisabled: {
    opacity: 0.45,
  },

  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },

  linkCenter: {
    color: '#7B2EFF',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 14,
  },
});
