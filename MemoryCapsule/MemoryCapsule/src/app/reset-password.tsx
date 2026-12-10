
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const resetPassword = async () => {
    if (!password || !confirmPassword) {
      Alert.alert("Missing Fields", "Please enter both passwords.");
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        "Weak Password",
        "Password must contain at least 6 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert(
        "Password Mismatch",
        "Both passwords must match."
      );
      return;
    }

    try {
      setLoading(true);

      const email = await AsyncStorage.getItem("resetEmail");
      const savedUsers = await AsyncStorage.getItem("users");

      if (!email || !savedUsers) {
        Alert.alert(
          "Error",
          "User information not found. Please try again."
        );
        return;
      }

      const users = JSON.parse(savedUsers);

      const updatedUsers = users.map((user: any) => {
        if (user.email.toLowerCase() === email.toLowerCase()) {
          return { ...user, password: password };
        }
        return user;
      });

      const userExists = updatedUsers.some(
        (user: any) =>
          user.email.toLowerCase() === email.toLowerCase()
      );

      if (!userExists) {
        Alert.alert("Error", "No account found with this email.");
        return;
      }

      await AsyncStorage.setItem(
        "users",
        JSON.stringify(updatedUsers)
      );

      await AsyncStorage.removeItem("resetEmail");

      Alert.alert(
        "Password Reset Successfully!",
        "Your new password has been saved. You can now log in with your new password.",
        [
          {
            text: "Go to Login",
            onPress: () => router.replace("/login"),
          },
        ]
      );

    } catch (error) {
      console.log("Reset password error:", error);
      Alert.alert("Error", "Unable to reset your password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={["#080B24", "#17113D", "#090B20"]}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons
              name="arrow-back"
              size={24}
              color="#FFFFFF"
            />
          </TouchableOpacity>

          <View style={styles.iconContainer}>
            <LinearGradient
              colors={["#B99BFF", "#8060D9"]}
              style={styles.iconGradient}
            >
              <Ionicons
                name="lock-closed"
                size={42}
                color="#FFFFFF"
              />
            </LinearGradient>
          </View>

          <Text style={styles.heading}>
            Reset Password
          </Text>

          <Text style={styles.subtitle}>
            Create a new password to keep your memories safe.
          </Text>

          {/* New Password */}
          <Text style={styles.label}>New Password</Text>

          <View style={styles.inputContainer}>
            <Ionicons
              name="lock-closed-outline"
              size={21}
              color="#B99BFF"
            />

            <TextInput
              style={styles.input}
              placeholder="Enter new password"
              placeholderTextColor="#88849E"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />

            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
            >
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={22}
                color="#B99BFF"
              />
            </TouchableOpacity>
          </View>

          {/* Confirm Password */}
          <Text style={styles.label}>Confirm Password</Text>

          <View style={styles.inputContainer}>
            <Ionicons
              name="lock-closed-outline"
              size={21}
              color="#B99BFF"
            />

            <TextInput
              style={styles.input}
              placeholder="Confirm new password"
              placeholderTextColor="#88849E"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
            />

            <TouchableOpacity
              onPress={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
            >
              <Ionicons
                name={
                  showConfirmPassword
                    ? "eye-off-outline"
                    : "eye-outline"
                }
                size={22}
                color="#B99BFF"
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.resetButton}
            onPress={resetPassword}
            disabled={loading}
          >
            <LinearGradient
              colors={["#B99BFF", "#8060D9"]}
              style={styles.buttonGradient}
            >
              <Text style={styles.buttonText}>
                {loading ? "Resetting..." : "Reset Password"}
              </Text>

              <Ionicons
                name="arrow-forward"
                size={20}
                color="#FFFFFF"
              />
            </LinearGradient>
          </TouchableOpacity>

          <Text style={styles.footerText}>
            Your memories deserve to stay protected.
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
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 25,
    paddingTop: 55,
    paddingBottom: 35,
    justifyContent: "center",
  },
  backButton: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 30,
  },
  iconContainer: {
    alignItems: "center",
    marginBottom: 25,
  },
  iconGradient: {
    width: 90,
    height: 90,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  heading: {
    fontSize: 29,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 14,
    color: "#B8B3D1",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 35,
  },
  label: {
    color: "#E6DFFF",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 10,
    marginTop: 18,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1,
    borderColor: "rgba(185,155,255,0.3)",
    borderRadius: 15,
    paddingHorizontal: 15,
    height: 57,
  },
  input: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 14,
    marginLeft: 12,
  },
  resetButton: {
    marginTop: 35,
    borderRadius: 15,
    overflow: "hidden",
  },
  buttonGradient: {
    height: 57,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  footerText: {
    color: "#9189B0",
    fontSize: 12,
    textAlign: "center",
    marginTop: 35,
  },
});
