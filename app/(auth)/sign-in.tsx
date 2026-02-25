import { useRouter } from "expo-router";
import React from "react";
import {
  Animated,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSignInViewModel } from "../../viewModels/signInViewModel";

/**
 * Screen that handles user login flow
 */
export default function SignInScreen() {
  const router = useRouter();

  // Initialize view model with navigation logic on success
  const vm = useSignInViewModel(() => {
    router.replace("/dashboard");
  });

  return (
    <View style={styles.container}>
      <Text style={styles.logoText}>
        <Text style={styles.web}>WEB</Text>
        <Text style={styles.ii}>II</Text>
      </Text>

      <Text style={styles.title}>Sign In</Text>
      <Text style={styles.subtitle}>Use your WEBII account</Text>

      {/* Container for input fields with smooth transitions */}
      <Animated.View
        style={{ opacity: vm.fade, transform: [{ translateX: vm.translateX }] }}
      >
        {vm.step === "identifier" ? (
          <TextInput
            placeholder="Email or username"
            placeholderTextColor="#999"
            style={styles.input}
            autoCapitalize="none"
            value={vm.identifier}
            onChangeText={vm.setIdentifier}
          />
        ) : (
          <TextInput
            placeholder="Password"
            placeholderTextColor="#999"
            style={styles.input}
            secureTextEntry
            value={vm.password}
            onChangeText={vm.setPassword}
          />
        )}
      </Animated.View>

      <TouchableOpacity
        style={[
          styles.primaryButton,
          // Disable button if input validation fails for current step
          (vm.step === "identifier" ? !vm.canGoNext : !vm.canSignIn) &&
            styles.buttonDisabled,
        ]}
        onPress={vm.handlePrimaryPress}
      >
        <Text style={styles.primaryButtonText}>
          {vm.step === "identifier" ? "Next" : "Sign In"}
        </Text>
      </TouchableOpacity>

      {/* Button to go back to email step from password step */}
      {vm.step === "password" && (
        <TouchableOpacity onPress={() => vm.setStep("identifier")}>
          <Text style={styles.linkCenter}>Back to email</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity onPress={() => router.push("./forgot-password")}>
        <Text style={styles.linkCenter}>Forgot password?</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => router.push("./worker-login")}
        activeOpacity={0.8}
      >
        <Text style={styles.workerLink}>
          Team member? <Text style={styles.linkBold}> Join with code</Text>
        </Text>
      </TouchableOpacity>

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.or}>OR</Text>
        <View style={styles.dividerLine} />
      </View>

      <TouchableOpacity
        style={styles.googleButton}
        disabled={!vm.request}
        onPress={() => vm.promptAsync({ useProxy: true } as any)}
        activeOpacity={0.9}
      >
        <Text style={styles.googleButtonText}>Continue with Google</Text>
        <Image
          source={require("../../assets/images/google.png")}
          style={styles.googleIcon}
        />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={() => router.push("./sign-up")}
      >
        <Text style={styles.secondaryButtonText}>Create an account</Text>
      </TouchableOpacity>
    </View>
  );
}

/* STYLES */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFEFFF",
    padding: 24,
    justifyContent: "center",
  },
  logoText: {
    fontSize: 50,
    fontWeight: "800",
    marginBottom: 12,
    textAlign: "center",
  },
  web: { color: "#FFD84D" },
  ii: { color: "#7B2EFF" },
  title: { fontSize: 24, fontWeight: "700", textAlign: "center" },
  subtitle: { textAlign: "center", color: "#666", marginBottom: 24 },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: "#7B2EFF",
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 18,
  },
  primaryButton: {
    backgroundColor: "#7B2EFF",
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: "center",
    marginBottom: 12,
  },
  buttonDisabled: { opacity: 0.45 },
  primaryButtonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  linkCenter: {
    color: "#7B2EFF",
    fontSize: 13,
    textAlign: "center",
    marginBottom: 14,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(123,46,255,0.25)",
  },
  or: { marginHorizontal: 10, color: "#999", fontWeight: "600" },
  googleButton: {
    borderWidth: 2,
    borderColor: "#7B2EFF",
    backgroundColor: "#FFEFFF",
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  googleButtonText: { color: "#333", fontSize: 16, fontWeight: "600" },
  googleIcon: { width: 22, height: 22, position: "absolute", right: 18 },
  secondaryButton: {
    borderWidth: 1,
    borderColor: "#7B2EFF",
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: "center",
  },
  secondaryButtonText: { color: "#7B2EFF", fontSize: 16, fontWeight: "700" },
  workerLink: {
    marginTop: 15,
    marginBottom: 12,
    textAlign: "center",
    color: "#7B2EFF",
    fontWeight: "300",
  },
  linkBold: {
    fontWeight: "800",
    fontSize: 12,
  },
});
