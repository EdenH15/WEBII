import { useState } from 'react';
import { Alert } from 'react-native';

import {
    createWorkerSession,
    findOwnerByInviteCode,
    signInAsWorker,
} from '@/services/authService';

export function useWorkerLoginViewModel(onSuccess: () => void) {
  const [inviteCode, setInviteCode] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!inviteCode.trim() || !displayName.trim()) {
      Alert.alert('Missing details', 'Please enter code and name.');
      return;
    }

    try {
      setLoading(true);

      // 1) Validate the invite code
      const { ownerId } = await findOwnerByInviteCode(
        inviteCode.trim().toUpperCase()
      );

      // 2) Sign in anonymously as worker
      const worker = await signInAsWorker();

      // 3) Create session for this worker
      await createWorkerSession({
        workerUid: worker.uid,
        ownerId,
        displayName: displayName.trim(),
      });

      onSuccess(); // router.replace('/dashboard')
    } catch (error: any) {
      Alert.alert('Login failed', error.message ?? 'Invalid invite code');
    } finally {
      setLoading(false);
    }
  };

  return {
    inviteCode,
    setInviteCode,
    displayName,
    setDisplayName,
    loading,
    submit,
  };
}
