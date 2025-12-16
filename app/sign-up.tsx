import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebase';


const isValidEmail = (email: string) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
};

export default function SignUpScreen() {
  const router = useRouter();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const onCreateAccount = async () => {
    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !username.trim() ||
      !email.trim() ||
      !password.trim() ||
      !confirmPassword.trim()
    ) {
      Alert.alert('Missing info', 'Please fill in all fields.');
      return;
    }

    if (!isValidEmail(email)) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }


    if (password !== confirmPassword) {
      Alert.alert('Passwords do not match', 'Please re-check your password.');
      return;
    }

    try {
      await createUserWithEmailAndPassword(auth, email, password);

      Alert.alert(
        'Account created',
        'Your account has been created successfully.'
      );

      router.replace('/dashboard');
    } catch (error: any) {
      Alert.alert(
        'Sign up failed',
        error.message
      );
    }
  };

  return (
    <View style={styles.container}>
      {/* Logo */}
      <Text style={styles.logoText}>
        <Text style={styles.web}>WEB</Text>
        <Text style={styles.ii}>II</Text>
      </Text>

      <Text style={styles.title}>Create Account</Text>
      

      {/* Inputs */}
      <TextInput
        value={firstName}
        onChangeText={setFirstName}
        placeholder="First name"
        placeholderTextColor="#999"
        style={styles.input}
      />

      <TextInput
        value={lastName}
        onChangeText={setLastName}
        placeholder="Last name"
        placeholderTextColor="#999"
        style={styles.input}
      />

      <TextInput
        value={username}
        onChangeText={setUsername}
        placeholder="Username"
        placeholderTextColor="#999"
        style={styles.input}
        autoCapitalize="none"
      />

      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder="Email"
        placeholderTextColor="#999"
        style={styles.input}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        placeholderTextColor="#999"
        style={styles.input}
        secureTextEntry
      />

      <TextInput
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        placeholder="Confirm password"
        placeholderTextColor="#999"
        style={styles.input}
        secureTextEntry
      />

      {/* Create account */}
      <TouchableOpacity style={styles.primaryButton} onPress={onCreateAccount}>
        <Text style={styles.primaryButtonText}>Create account</Text>
      </TouchableOpacity>

      {/* Back to sign in */}
      <TouchableOpacity onPress={() => router.push('/sign-in')}>
        <Text style={styles.linkCenter}>
          Already have an account? <Text style={styles.linkBold}>Sign in</Text>
        </Text>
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
    textAlign: 'center',
    fontSize: 46,
    fontWeight: '800',
    marginBottom: 10,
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
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },

  linkCenter: {
    color: '#7B2EFF',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
  },
  linkBold: {
    fontWeight: '800',
  },
});
