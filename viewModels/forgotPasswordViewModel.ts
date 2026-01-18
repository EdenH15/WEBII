import { resetPassword } from '@/services/authService';
import { useMemo, useState } from 'react';
import { Alert } from 'react-native';

/**
 * ViewModel for the "Forgot Password" screen.
 * Handles email input, validation, and sending the reset link.
 */
export function useForgotPasswordViewModel(onSuccess: () => void) {
  // User's email input
  const [email, setEmail] = useState('');

  /**
   * Checks if the email format is valid.
   * Runs again only when the email changes.
   */
  const isEmailValid = useMemo(() => {
    const value = email.trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }, [email]);

  /**
   * Sends a password reset link to the user's email.
   * Shows alerts for missing/invalid email or server problems.
   */
  const sendLink = async () => {
    const value = email.trim();

    // Check empty email
    if (!value) {
      Alert.alert('Missing email', 'Please enter your email.');
      return;
    }

    // Check invalid email format
    if (!isEmailValid) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }

    try {
      // Attempt to send reset link
      await resetPassword(value);

      Alert.alert(
        'Reset link sent',
        'If an account exists for this email, a reset link was sent.'
      );

      onSuccess();  // Usually navigation back to sign-in
    } catch (error: any) {
      Alert.alert('Reset failed', 'Unable to send reset link. Please try again.');
    }
  };

  return {
    email,
    setEmail,
    isEmailValid,
    sendLink,
  };
}
