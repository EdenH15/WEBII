import { useRouter } from 'expo-router';
import React from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { useWorkerLoginViewModel } from '@/viewModels/workerLoginViewModel';

export default function WorkerLoginScreen() {
  const router = useRouter();

  // ViewModel
  const vm = useWorkerLoginViewModel(() => {
    router.replace('/dashboard');
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Worker Login</Text>

      <TextInput
        style={styles.input}
        placeholder="Invite code"
        autoCapitalize="characters"
        placeholderTextColor="#999"
        value={vm.inviteCode}
        onChangeText={vm.setInviteCode}
      />

      <TextInput
        style={styles.input}
        placeholder="Your name"
        placeholderTextColor="#999"
        value={vm.displayName}
        onChangeText={vm.setDisplayName}
      />

      <TouchableOpacity
        style={[styles.button, vm.loading && { opacity: 0.5 }]}
        onPress={vm.submit}
        disabled={vm.loading}
      >
        <Text style={styles.buttonText}>
          {vm.loading ? 'Joining…' : 'Join'}
        </Text>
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
   linkCenter: {
    color: '#7B2EFF',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 17,
  },
});
