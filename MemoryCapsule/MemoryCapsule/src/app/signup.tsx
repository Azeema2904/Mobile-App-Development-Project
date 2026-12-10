import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../hooks/useAuth";
import { showMessage } from "../utils/showMessage";

export default function SignupScreen() {
  const { signUp } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Signup Function
  const handleSignup = async () => {
    console.log("PRESSED");

    if (!name.trim() || !email.trim() || !password) {
      showMessage("Missing Information", "Please fill in all fields.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      showMessage("Invalid Email", "Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      showMessage(
        "Weak Password",
        "Your password must contain at least 6 characters."
      );
      return;
    }

    try {
      setIsLoading(true);

      console.log("Creating account...");

      await signUp(name.trim(), email.trim(), password);

      console.log("Account created successfully");

      showMessage(
        `Welcome, ${name.trim()}! 🎉`,
        "Your account has been created successfully. Let's start saving your beautiful memories!",
        () => {
          console.log("Navigating to Home");
          router.replace("/home");
        }
      );
    } catch (error) {
      console.log("Signup error:", error);

      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      showMessage("Sign Up Failed", message);
    } finally {
      setIsLoading(false);
    }
  };

  // Google Signup
  const handleGoogle = () => {
    showMessage(
      "Google Sign Up",
      "Google authentication has not been connected yet."
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          <StatusBar barStyle="light-content" backgroundColor="#080D24" />

          {/* Background Stars */}
          <View style={[styles.star, { top: 65, left: 35 }]} />
          <View style={[styles.star, { top: 120, right: 45 }]} />
          <View style={[styles.star, { top: 220, left: 65 }]} />
          <View style={[styles.star, { top: 350, right: 35 }]} />
          <View style={[styles.star, { bottom: 100, left: 45 }]} />

          <View style={styles.content}>
            <Text style={styles.logo}>✦ Memory Capsule</Text>

            <Text style={styles.heading}>Create Account</Text>

            <Text style={styles.subtitle}>
              Start saving your beautiful memories today.
            </Text>

            {/* Name */}
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your full name"
              placeholderTextColor="#858BA8"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              editable={!isLoading}
            />

            {/* Email */}
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#858BA8"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
              editable={!isLoading}
            />

            {/* Password */}
            <Text style={styles.label}>Password</Text>

            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Create a password"
                placeholderTextColor="#858BA8"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                autoCapitalize="none"
                editable={!isLoading}
              />

              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
                disabled={isLoading}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={22}
                  color="#B9C0D9"
                />
              </TouchableOpacity>
            </View>

            {/* Sign Up Button */}
            <TouchableOpacity
              style={[
                styles.signupButton,
                isLoading && styles.disabledButton,
              ]}
              onPress={handleSignup}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.signupText}>Sign Up</Text>
              )}
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.dividerContainer}>
              <View style={styles.line} />
              <Text style={styles.orText}>OR</Text>
              <View style={styles.line} />
            </View>

            {/* Google Signup */}
            <TouchableOpacity
              style={styles.googleButton}
              onPress={handleGoogle}
              disabled={isLoading}
            >
              <Text style={styles.googleIcon}>G</Text>
              <Text style={styles.googleText}>Continue with Google</Text>
            </TouchableOpacity>

            {/* Login */}
            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Already have an account? </Text>

              <TouchableOpacity
                onPress={() => router.push("/login")}
                disabled={isLoading}
              >
                <Text style={styles.loginLink}>Login</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// Styles
const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
    backgroundColor: "#080D24",
  },

  scrollContent: {
    flexGrow: 1,
  },

  container: {
    flex: 1,
    minHeight: 750,
    backgroundColor: "#080D24",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 25,
    paddingVertical: 35,
  },

  star: {
    position: "absolute",
    width: 4,
    height: 4,
    borderRadius: 5,
    backgroundColor: "#FFFFFF",
    opacity: 0.8,
  },

  content: {
    width: "100%",
    maxWidth: 420,
  },

  logo: {
    color: "#B8A9FF",
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 22,
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
  },

  subtitle: {
    color: "#B9C0D9",
    fontSize: 14,
    textAlign: "center",
    marginTop: 10,
    marginBottom: 25,
  },

  label: {
    color: "#FFFFFF",
    fontSize: 14,
    marginBottom: 8,
    marginTop: 12,
  },

  input: {
    height: 52,
    borderWidth: 1,
    borderColor: "#41496C",
    borderRadius: 12,
    paddingHorizontal: 15,
    color: "#FFFFFF",
    backgroundColor: "#111A38",
    fontSize: 14,
  },

  passwordContainer: {
    height: 52,
    borderWidth: 1,
    borderColor: "#41496C",
    borderRadius: 12,
    backgroundColor: "#111A38",
    flexDirection: "row",
    alignItems: "center",
  },

  passwordInput: {
    flex: 1,
    height: "100%",
    paddingHorizontal: 15,
    color: "#FFFFFF",
    fontSize: 14,
  },

  eyeButton: {
    paddingHorizontal: 15,
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },

  signupButton: {
    height: 53,
    borderRadius: 28,
    backgroundColor: "#B8A9FF",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 25,
  },

  disabledButton: {
    opacity: 0.7,
  },

  signupText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },

  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 22,
  },

  line: {
    flex: 1,
    height: 1,
    backgroundColor: "#41496C",
  },

  orText: {
    color: "#B9C0D9",
    marginHorizontal: 15,
    fontSize: 12,
  },

  googleButton: {
    height: 53,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "#6A7190",
    backgroundColor: "#111A38",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  googleIcon: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
    marginRight: 12,
  },

  googleText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },

  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 25,
  },

  loginText: {
    color: "#B9C0D9",
    fontSize: 13,
  },

  loginLink: {
    color: "#B8A9FF",
    fontSize: 14,
    fontWeight: "bold",
  },
});
