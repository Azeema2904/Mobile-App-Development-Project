
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { showMessage } from "../utils/showMessage";

export default function ChangePasswordScreen() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      showMessage("Missing Information", "Please fill in all fields.");
      return;
    }

    if (newPassword.length < 6) {
      showMessage(
        "Weak Password",
        "Your new password must contain at least 6 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      showMessage("Password Error", "New passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      showMessage(
        "Password Error",
        "Your new password must be different from your current password."
      );
      return;
    }

    try {
      setSaving(true);

      const storedAccount = await AsyncStorage.getItem("memorycapsule_account");
      if (!storedAccount) {
        showMessage("Error", "Account not found. Please log in again.");
        return;
      }

      const account = JSON.parse(storedAccount);

      if (account.password !== currentPassword) {
        showMessage("Incorrect Password", "Your current password is incorrect.");
        return;
      }

      account.password = newPassword;

    await AsyncStorage.setItem(
  "memorycapsule_account",
  JSON.stringify(account)
);

      showMessage(
        "Success",
        "Your password has been changed successfully!",
        () => router.back()
      );
    } catch (error) {
      showMessage("Error", "Unable to change your password. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
      </TouchableOpacity>

      <View style={styles.iconContainer}>
        <Ionicons name="lock-closed" size={38} color="#B8A9FF" />
      </View>

      <Text style={styles.title}>Change Password</Text>
      <Text style={styles.subtitle}>
        Create a new password to keep your memories safe.
      </Text>

      <Text style={styles.label}>Current Password</Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Enter current password"
          placeholderTextColor="#8992B2"
          secureTextEntry={!showCurrent}
          value={currentPassword}
          onChangeText={setCurrentPassword}
        />
        <TouchableOpacity onPress={() => setShowCurrent(!showCurrent)}>
          <Ionicons
            name={showCurrent ? "eye-off-outline" : "eye-outline"}
            size={22}
            color="#B9C0D9"
          />
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>New Password</Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Enter new password"
          placeholderTextColor="#8992B2"
          secureTextEntry={!showNew}
          value={newPassword}
          onChangeText={setNewPassword}
        />
        <TouchableOpacity onPress={() => setShowNew(!showNew)}>
          <Ionicons
            name={showNew ? "eye-off-outline" : "eye-outline"}
            size={22}
            color="#B9C0D9"
          />
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Confirm New Password</Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Confirm new password"
          placeholderTextColor="#8992B2"
          secureTextEntry={!showConfirm}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />
        <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}>
          <Ionicons
            name={showConfirm ? "eye-off-outline" : "eye-outline"}
            size={22}
            color="#B9C0D9"
          />
        </TouchableOpacity>
      </View>

      <Text style={styles.hint}>
        Your new password must be at least 6 characters long.
      </Text>

      <TouchableOpacity
        style={[styles.button, saving && styles.disabledButton]}
        onPress={handleChangePassword}
        disabled={saving}
      >
        <Text style={styles.buttonText}>
          {saving ? "Updating..." : "Update Password"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#080D24",
  },
  content: {
    padding: 24,
    paddingTop: 35,
    paddingBottom: 45,
  },
  backButton: {
    marginBottom: 30,
  },
  iconContainer: {
    width: 85,
    height: 85,
    borderRadius: 45,
    backgroundColor: "#29264B",
    borderWidth: 1,
    borderColor: "#B8A9FF",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 25,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "bold",
    textAlign: "center",
  },
  subtitle: {
    color: "#B9C0D9",
    fontSize: 14,
    textAlign: "center",
    marginTop: 10,
    marginBottom: 30,
    lineHeight: 21,
  },
  label: {
    color: "#FFFFFF",
    fontWeight: "600",
    marginBottom: 10,
    marginTop: 18,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111A38",
    borderWidth: 1,
    borderColor: "#303B60",
    borderRadius: 12,
    paddingHorizontal: 15,
  },
  input: {
    flex: 1,
    paddingVertical: 15,
    color: "#FFFFFF",
    fontSize: 15,
  },
  hint: {
    color: "#B9C0D9",
    fontSize: 12,
    marginTop: 15,
  },
  button: {
    backgroundColor: "#B8A9FF",
    padding: 17,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 32,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#080D24",
    fontWeight: "bold",
    fontSize: 15,
  },
});
