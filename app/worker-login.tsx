import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { createWorkerSession, findOwnerByInviteCode, signInAsWorker } from '../services/authService';

/**
 * WorkerLoginScreen
 * Provides access for team workers using an invite code.
 * Workers authenticate anonymously and get linked to the owner's account.
 */
export default function WorkerLoginScreen() {
  const router = useRouter();

  const [inviteCode, setInviteCode] = React.useState('');
  const [displayName, setDisplayName] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  /**
   * Attempts worker login using:
   *  1. Invite code validation
   *  2. Anonymous Firebase authentication
   *  3. Worker session creation
   */
  const onSubmit = async () => {
    if (!inviteCode || !displayName) {
      Alert.alert('Missing details', 'Please enter code and name');
      return;
    }

    try {
      setLoading(true);

      // Resolve owner by invite code
      const { ownerId } = await findOwnerByInviteCode(inviteCode.trim().toUpperCase());

      // Anonymous authentication for worker
      const workerUser = await signInAsWorker();

      // Link worker to owner via worker session
      await createWorkerSession({
        workerUid: workerUser.uid,
        ownerId,
        displayName,
      });

      router.replace('/dashboard');

    } catch (e: any) {
      Alert.alert('Login failed', e.message ?? 'Invalid code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Team Access</Text>
      <Text style={styles.subtitle}>Enter the invite code provided by your manager</Text>

      <TextInput
        style={styles.input}
        placeholder="Invite code"
        autoCapitalize="characters"
        value={inviteCode}
        onChangeText={setInviteCode}
      />

      <TextInput
        style={styles.input}
        placeholder="Your name"
        value={displayName}
        onChangeText={setDisplayName}
      />

      <TouchableOpacity
        style={[styles.button, loading && { opacity: 0.6 }]}
        onPress={onSubmit}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Joining…' : 'Join'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

/* Styles */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFEFFF',
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
    color: '#555',
    marginBottom: 24,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(123,46,255,0.25)',
  },
  button: {
    backgroundColor: '#7B2EFF',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '900',
  },
});
