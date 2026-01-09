// viewModels/forgotPasswordViewModel.ts

import { resetPassword } from '@/services/authService';
import { useMemo, useState } from 'react';
import { Alert } from 'react-native';

export function useForgotPasswordViewModel(onSuccess: () => void) {
  const [email, setEmail] = useState('');

  // Email validation
  const isEmailValid = useMemo(() => {
    const value = email.trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }, [email]);

  const sendLink = async () => {
    const value = email.trim();

    if (!value) {
      Alert.alert('Missing email', 'Please enter your email.');
      return;
    }
    if (!isEmailValid) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }

    try {
      await resetPassword(value);
      Alert.alert(
        'Reset link sent',
        'If an account exists for this email, a reset link was sent.'
      );
      onSuccess();     // Usually router.replace('/sign-in')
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
