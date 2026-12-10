
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useAuth } from "../hooks/useAuth";
import { showMessage } from "../utils/showMessage";

export default function LoginScreen() {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setIsLoading(true);

      console.log("Checking login details...");

      // Verify credentials using AuthContext
      await login(email.trim(), password);

      console.log("Login successful!");

      const welcomeName = email.trim().split("@")[0];

      showMessage(
        `Welcome back, ${welcomeName}! 🎉`,
        "Login successful! You are now logged in.",
        () => {
          router.replace("/home");
        }
      );

    } catch (error) {
      console.log("Login error:", error);

      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={["#080B24", "#17113D", "#090B20"]}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Back Button */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.replace("/signup")}
            disabled={isLoading}
          >
            <Text style={styles.backText}>‹ Back</Text>
          </TouchableOpacity>

          {/* Stars */}
          <View style={styles.stars}>
            <Text style={styles.star}>✦</Text>
            <Text style={styles.star2}>✧</Text>
            <Text style={styles.star3}>✦</Text>
          </View>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.logo}>✧</Text>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>
              Your memories are waiting for you.
            </Text>
          </View>

          {/* Login Card */}
          <View style={styles.card}>
            <Text style={styles.label}>Email Address</Text>

            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#9292A9"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              textContentType="username"
              importantForAutofill="yes"
              editable={!isLoading}
            />

            <Text style={styles.label}>Password</Text>

            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter your password"
                placeholderTextColor="#9292A9"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoComplete="current-password"
                textContentType="password"
                importantForAutofill="yes"
                editable={!isLoading}
              />

              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                disabled={isLoading}
              >
                <Text style={styles.showText}>
                  {showPassword ? "Hide" : "Show"}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Forgot Password */}
            <TouchableOpacity
              style={styles.forgot}
              onPress={() => router.push("/forgot-password")}
              disabled={isLoading}
            >
              <Text style={styles.forgotText}>
                Forgot Password?
              </Text>
            </TouchableOpacity>

            {/* Error Message */}
            {error ? (
              <Text style={styles.error}>{error}</Text>
            ) : null}

            {/* Login Button */}
            <TouchableOpacity
              style={[
                styles.loginButton,
                isLoading && styles.disabledButton,
              ]}
              onPress={handleLogin}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#17102F" />
              ) : (
                <Text style={styles.loginButtonText}>Log In</Text>
              )}
            </TouchableOpacity>

            {/* Sign Up */}
            <View style={styles.signupRow}>
              <Text style={styles.signupText}>
                Don't have an account?{" "}
              </Text>

              <TouchableOpacity
                onPress={() => router.push("/signup")}
                disabled={isLoading}
              >
                <Text style={styles.signupLink}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Footer */}
          <Text style={styles.footer}>
            ✧ Every memory has a story ✧
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 25,
  },

  backButton: {
    position: "absolute",
    top: 45,
    left: 25,
    zIndex: 2,
  },

  backText: {
    color: "#D7C9FF",
    fontSize: 17,
  },

  stars: {
    height: 45,
    position: "relative",
  },

  star: {
    color: "#F8DFA0",
    fontSize: 24,
    position: "absolute",
    left: "15%",
    top: 5,
  },

  star2: {
    color: "#FFFFFF",
    fontSize: 20,
    position: "absolute",
    right: "20%",
    top: 15,
  },

  star3: {
    color: "#D6B8FF",
    fontSize: 18,
    position: "absolute",
    right: "5%",
    top: 0,
  },

  header: {
    alignItems: "center",
    marginBottom: 35,
    marginTop: 45,
  },

  logo: {
    fontSize: 55,
    color: "#F5D78E",
    marginBottom: 10,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "bold",
    marginBottom: 10,
  },

  subtitle: {
    color: "#C4BEDD",
    fontSize: 15,
  },

  card: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderColor: "rgba(218,199,255,0.3)",
    borderWidth: 1,
    borderRadius: 22,
    padding: 22,
  },

  label: {
    color: "#E7DFFF",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 9,
    marginTop: 12,
  },

  input: {
    backgroundColor: "rgba(255,255,255,0.09)",
    borderWidth: 1,
    borderColor: "#625B87",
    borderRadius: 12,
    padding: 15,
    color: "#FFFFFF",
    fontSize: 15,
  },

  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.09)",
    borderWidth: 1,
    borderColor: "#625B87",
    borderRadius: 12,
    paddingHorizontal: 14,
  },

  passwordInput: {
    flex: 1,
    paddingVertical: 15,
    color: "#FFFFFF",
    fontSize: 15,
  },

  showText: {
    color: "#D8BEFF",
    fontWeight: "600",
    paddingLeft: 10,
  },

  forgot: {
    alignSelf: "flex-end",
    marginTop: 15,
  },

  forgotText: {
    color: "#D9C4FF",
    fontSize: 14,
  },

  error: {
    color: "#FF9999",
    marginTop: 15,
    textAlign: "center",
  },

  loginButton: {
    backgroundColor: "#B99AEF",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 25,
  },

  disabledButton: {
    opacity: 0.7,
  },

  loginButtonText: {
    color: "#17102F",
    fontWeight: "bold",
    fontSize: 17,
  },

  signupRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
    flexWrap: "wrap",
  },

  signupText: {
    color: "#D0C9E1",
    fontSize: 14,
  },

  signupLink: {
    color: "#E4C7FF",
    fontWeight: "bold",
    fontSize: 14,
  },

  footer: {
    color: "#BDB2D7",
    textAlign: "center",
    marginTop: 30,
    fontSize: 13,
  },
});

