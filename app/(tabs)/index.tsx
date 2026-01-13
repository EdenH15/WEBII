import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>

      {/* Welcome title */}
      <Text style={styles.welcome}>WELCOME TO</Text>

      {/* Logo text */}
      <Text style={styles.logoText}>
      <Text style={styles.web}>WEB</Text>
      <Text style={styles.ii}>II</Text>
      </Text>



      {/* Subtitle */}
      <Text style={styles.subtitle}>
        Create landing pages and surveys easily
      </Text>

      {/* Buttons */}
      <TouchableOpacity
        style={styles.primaryButton}
        onPress={() => router.push('../auth/sign-in')}
      >
        <Text style={styles.primaryButtonText}>Log In</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={() => router.push('../auth/sign-up')}
      >
        <Text style={styles.secondaryButtonText}>Sign Up</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  welcome: {
      fontSize: 30,
      fontWeight: '700',
      color: '#7B2EFF',
      marginBottom: 6,
      letterSpacing: 3,
    },

  logoText: {
      flexDirection: 'row',
      fontSize: 50,
      fontWeight: '800',
      marginBottom: 12,

      // Shadow (3D effect)
      textShadowColor: 'rgba(0,0,0,0.2)',
      textShadowOffset: { width: 3, height: 3 },
      textShadowRadius: 3,
    },

    web: {
      color: '#FFD84D', // yellow
    },

    ii: {
      color: '#7B2EFF', // purple
    },

  container: {
    flex: 1,
    backgroundColor: '#FFEFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },

  logo: {
    width: 220,
    height: 120,
    marginBottom: 24,
  },

  title: {
    fontSize: 30,
    fontWeight: '700',
    color: '#7B2EFF',
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: '#444',
    marginBottom: 32,
  },

  primaryButton: {
    width: '100%',
    backgroundColor: '#7B2EFF',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },

  primaryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },

  secondaryButton: {
    width: '100%',
    borderWidth: 2,
    borderColor: '#7B2EFF',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },

  secondaryButtonText: {
    color: '#7B2EFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
