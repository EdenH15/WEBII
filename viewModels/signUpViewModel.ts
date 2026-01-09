import { signUpWithUsername } from '@/services/authService';
import { useState } from 'react';
import { Alert } from 'react-native';

/** Email validation */
const isValidEmail = (email: string) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
};

export function useSignUpViewModel(onSuccess: () => void) {
  // Form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  /** Create account logic */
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
      await signUpWithUsername({ username, email, password });
      Alert.alert('Account created', 'Your account has been created successfully.');
      onSuccess();
    } catch (error: any) {
      Alert.alert('Sign up failed', error.message);
    }
  };

  return {
    firstName,
    lastName,
    username,
    email,
    password,
    confirmPassword,

    setFirstName,
    setLastName,
    setUsername,
    setEmail,
    setPassword,
    setConfirmPassword,

    onCreateAccount,
  };
}
