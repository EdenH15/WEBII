import { useSignUpViewModel } from '@/viewModels/signUpViewModel';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function SignUpScreen() {
  const router = useRouter();

  // Init ViewModel
  const vm = useSignUpViewModel(() => {
    router.replace('/dashboard');
  });

  return (
    <View style={styles.container}>
      <Text style={styles.logoText}>
        <Text style={styles.web}>WEB</Text>
        <Text style={styles.ii}>II</Text>
      </Text>

      <Text style={styles.title}>Create Account</Text>

      <TextInput
        value={vm.firstName}
        onChangeText={vm.setFirstName}
        placeholder="First name"
        placeholderTextColor="#999"
        style={styles.input}
      />

      <TextInput
        value={vm.lastName}
        onChangeText={vm.setLastName}
        placeholder="Last name"
        placeholderTextColor="#999"
        style={styles.input}
      />

      <TextInput
        value={vm.username}
        onChangeText={vm.setUsername}
        placeholder="Username"
        autoCapitalize="none"
        placeholderTextColor="#999"
        style={styles.input}
      />

      <TextInput
        value={vm.email}
        onChangeText={vm.setEmail}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        placeholderTextColor="#999"
        style={styles.input}
      />

      <TextInput
        value={vm.password}
        onChangeText={vm.setPassword}
        placeholder="Password"
        secureTextEntry
        placeholderTextColor="#999"
        style={styles.input}
      />

      <TextInput
        value={vm.confirmPassword}
        onChangeText={vm.setConfirmPassword}
        placeholder="Confirm password"
        secureTextEntry
        placeholderTextColor="#999"
        style={styles.input}
      />

      <TouchableOpacity style={styles.primaryButton} onPress={vm.onCreateAccount}>
        <Text style={styles.primaryButtonText}>Create account</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push('./sign-in')}>
        <Text style={styles.linkCenter}>
          Already have an account? <Text style={styles.linkBold}>Sign in</Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
}

/*STYLES*/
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
