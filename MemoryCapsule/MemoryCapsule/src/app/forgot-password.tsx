import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Alert,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { sendPasswordResetEmail } from "firebase/auth";

// firebaseConfig.ts must be inside "src" (NOT inside "src/app")
import { auth } from "../firebaseConfig";

// Shows a message on both phone and web
// (Alert.alert does nothing on web).
const notify = (title: string, message: string) => {
  if (Platform.OS === "web") {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
};

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleResetPassword = async () => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      notify("Missing Email", "Please enter your email address.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      notify("Invalid Email", "Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      // Firebase sends the reset link to this email
      await sendPasswordResetEmail(auth, cleanEmail);

      const message =
        "If an account exists for this email, a password reset link has been sent. Please check your inbox and your Spam folder.";

      if (Platform.OS === "web") {
        window.alert(`Check Your Email\n\n${message}`);
        router.replace("/login");
      } else {
        Alert.alert("Check Your Email", message, [
          {
            text: "Back to Login",
            onPress: () => router.replace("/login"),
          },
        ]);
      }
    } catch (error: any) {
      console.log("Forgot password error:", error?.code, error?.message);

      if (error?.code === "auth/too-many-requests") {
        notify(
          "Too Many Attempts",
          "Please wait a few minutes and try again."
        );
      } else if (error?.code === "auth/network-request-failed") {
        notify(
          "No Internet",
          "Please check your internet connection and try again."
        );
      } else if (error?.code === "auth/invalid-email") {
        notify("Invalid Email", "Please enter a valid email address.");
      } else {
        notify(
          "Error",
          "Could not send the reset email. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#080D24" />

      {/* Background Stars */}
      <View style={[styles.star, { top: 65, left: 35 }]} />
      <View style={[styles.star, { top: 120, right: 45 }]} />
      <View style={[styles.star, { top: 220, left: 65 }]} />
      <View style={[styles.star, { top: 350, right: 35 }]} />
      <View style={[styles.star, { bottom: 100, left: 45 }]} />
      <View style={[styles.star, { bottom: 190, right: 60 }]} />

      <View style={styles.content}>
        {/* Logo */}
        <Text style={styles.logo}>✦ Memory Capsule</Text>

        {/* Illustration */}
        <View style={styles.illustration}>
          <View style={styles.glow} />
          <Text style={styles.lock}>🔐</Text>
          <Text style={styles.sparkle}>✦</Text>
          <Text style={styles.sparkleTwo}>✧</Text>
        </View>

        {/* Heading */}
        <Text style={styles.heading}>Forgot Password?</Text>

        <Text style={styles.subtitle}>
          Don't worry! Enter your registered email address
          and we'll send you a link to reset your password.
        </Text>

        {/* Email */}
        <Text style={styles.label}>Email Address</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your registered email"
          placeholderTextColor="#858BA8"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          value={email}
          onChangeText={setEmail}
        />

        {/* Reset Button */}
        <TouchableOpacity
          style={[
            styles.resetButton,
            loading && { opacity: 0.6 },
          ]}
          onPress={handleResetPassword}
          disabled={loading}
        >
          <Text style={styles.resetText}>
            {loading ? "Please Wait..." : "Send Reset Link"}
          </Text>
        </TouchableOpacity>

        {/* Back to Login */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.push("/login")}
        >
          <Text style={styles.backText}>← Back to Login</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#080D24",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 25,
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
    alignItems: "center",
  },

  logo: {
    color: "#B8A9FF",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
  },

  illustration: {
    width: 150,
    height: 150,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },

  glow: {
    position: "absolute",
    width: 125,
    height: 125,
    borderRadius: 70,
    backgroundColor: "#263C79",
    opacity: 0.5,
  },

  lock: {
    fontSize: 65,
  },

  sparkle: {
    position: "absolute",
    top: 5,
    right: 5,
    color: "#8EEBFF",
    fontSize: 25,
  },

  sparkleTwo: {
    position: "absolute",
    bottom: 10,
    left: 5,
    color: "#B8A9FF",
    fontSize: 23,
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
  },

  subtitle: {
    color: "#B9C0D9",
    fontSize: 14,
    lineHeight: 23,
    textAlign: "center",
    marginTop: 12,
    marginBottom: 25,
    paddingHorizontal: 5,
  },

  label: {
    color: "#FFFFFF",
    fontSize: 14,
    alignSelf: "flex-start",
    marginBottom: 8,
  },

  input: {
    width: "100%",
    height: 52,
    borderWidth: 1,
    borderColor: "#41496C",
    borderRadius: 12,
    paddingHorizontal: 15,
    color: "#FFFFFF",
    backgroundColor: "#111A38",
    fontSize: 14,
  },

  resetButton: {
    width: "100%",
    height: 53,
    borderRadius: 28,
    backgroundColor: "#B8A9FF",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 25,
  },

  resetText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },

  backButton: {
    marginTop: 25,
    padding: 10,
  },

  backText: {
    color: "#B8A9FF",
    fontSize: 15,
    fontWeight: "600",
  },
});