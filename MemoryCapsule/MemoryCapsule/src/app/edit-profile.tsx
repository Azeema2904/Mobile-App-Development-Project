import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  Easing,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useAuth } from "../hooks/useAuth";
import { showMessage } from "../utils/showMessage";

// ============ STAR BACKGROUND ANIMATION ============
type Star = {
  id: number;
  x: number;
  y: number;
  size: number;
  baseOpacity: number;
  speed: number;
};

const StarField = ({ color }: { color: string }) => {
  const starsRef = useRef<Star[]>(
    Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2.5 + 1,
      baseOpacity: Math.random() * 0.5 + 0.2,
      speed: Math.random() * 0.8 + 0.4,
    }))
  );

  const anims = useRef(
    starsRef.current.map(() => new Animated.Value(0))
  ).current;

  useEffect(() => {
    const loops = anims.map((val, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(val, {
            toValue: 1,
            duration: 1500 + i * 40,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(val, {
            toValue: 0,
            duration: 1500 + i * 40,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      )
    );
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, []);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {starsRef.current.map((star, i) => {
        const opacity = anims[i].interpolate({
          inputRange: [0, 1],
          outputRange: [star.baseOpacity * 0.2, star.baseOpacity],
        });
        const scale = anims[i].interpolate({
          inputRange: [0, 1],
          outputRange: [0.6, 1.3],
        });
        return (
          <Animated.View
            key={star.id}
            style={{
              position: "absolute",
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: star.size,
              height: star.size,
              borderRadius: star.size / 2,
              backgroundColor: color,
              opacity,
              transform: [{ scale }],
            }}
          />
        );
      })}
    </View>
  );
};
// ====================================================

export default function EditProfileScreen() {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    try {
      setSaving(true);

      await updateProfile(name, email);

      showMessage(
        "Success",
        "Your profile has been updated!",
        () => router.back()
      );
    } catch (error) {
      showMessage(
        "Error",
        error instanceof Error ? error.message : "Update failed."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      {/* STAR BACKGROUND */}
      <StarField color="#B8A9FF" />

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <TouchableOpacity
          style={styles.back}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={23} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.title}>Edit Profile</Text>
        <Text style={styles.subtitle}>
          Update your personal information
        </Text>

        <View style={styles.avatar}>
          <Ionicons name="person" size={45} color="#B8A9FF" />
        </View>

        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Enter your name"
          placeholderTextColor="#B9C0D9"
        />

        <Text style={styles.label}>Email Address</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Enter your email"
          placeholderTextColor="#B9C0D9"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.buttonText}>
            {saving ? "Saving..." : "Save Changes"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#080D24",
  },
  container: {
    flex: 1,
    backgroundColor: "transparent",
  },
  content: {
    padding: 24,
    paddingTop: 35,
  },
  back: {
    marginBottom: 25,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#B9C0D9",
    marginTop: 8,
    marginBottom: 30,
  },
  avatar: {
    width: 95,
    height: 95,
    borderRadius: 50,
    backgroundColor: "#29264B",
    borderWidth: 2,
    borderColor: "#B8A9FF",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 30,
  },
  label: {
    color: "#FFFFFF",
    fontWeight: "600",
    marginBottom: 10,
    marginTop: 15,
  },
  input: {
    backgroundColor: "#111A38",
    borderWidth: 1,
    borderColor: "#303B60",
    borderRadius: 12,
    padding: 15,
    color: "#FFFFFF",
  },
  button: {
    backgroundColor: "#B8A9FF",
    padding: 17,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 35,
  },
  buttonText: {
    color: "#080D24",
    fontWeight: "bold",
    fontSize: 15,
  },
});