import { signUpWithUsername } from '@/services/authService';
import { useState } from 'react';
import { Alert } from 'react-native';

/** Simple email format validation */
const isValidEmail = (email: string) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
};

/**
 * ViewModel for the Sign-Up screen.
 * Holds all form state + validation + create-account logic.
 * Keeps the UI clean and focused.
 */
export function useSignUpViewModel(onSuccess: () => void) {

  /* -------------------- FORM STATE -------------------- */

  // Basic user details
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  // Username + email
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');

  // Password fields
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');


  /* -------------------- CREATE ACCOUNT LOGIC -------------------- */

  /**
   * Validates all fields and tries to create a new account.
   */
  const onCreateAccount = async () => {

    // Check empty fields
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

    // Email format check
    if (!isValidEmail(email)) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }

    // Password confirmation check
    if (password !== confirmPassword) {
      Alert.alert('Passwords do not match', 'Please re-check your password.');
      return;
    }

    // Attempt to create account
    try {
      await signUpWithUsername({ username, email, password });
      Alert.alert('Account created', 'Your account has been created successfully.');
      onSuccess();
    } catch (error: any) {
      Alert.alert('Sign up failed', error.message);
    }
  };


  /* -------------------- EXPORTED API -------------------- */

  return {
    // state
    firstName,
    lastName,
    username,
    email,
    password,
    confirmPassword,

    // setters
    setFirstName,
    setLastName,
    setUsername,
    setEmail,
    setPassword,
    setConfirmPassword,

    // actions
    onCreateAccount,
  };
}
