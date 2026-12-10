import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Animated,
  Easing,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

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

export default function AboutScreen() {
  return (
    <View style={styles.container}>
      {/* STAR BACKGROUND */}
      <StarField color="#B8A9FF" />

      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={23} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>About MemoryCapsule</Text>
        </View>

        {/* App Logo */}
        <View style={styles.content}>
          <View style={styles.logoCircle}>
            <Ionicons
              name="hourglass-outline"
              size={48}
              color="#B8A9FF"
            />
          </View>

          <Text style={styles.appName}>MemoryCapsule</Text>
          <Text style={styles.version}>Version 1.0.0</Text>

          <Text style={styles.tagline}>
            Preserve Today. Relive Tomorrow.
          </Text>

          {/* About */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>About the App</Text>

            <Text style={styles.cardText}>
              MemoryCapsule is a personal memory-preserving application
              designed to help you save meaningful moments, create digital
              time capsules, and relive special memories.
            </Text>

            <Text style={styles.cardText}>
              Capture your thoughts, photos, and experiences today,
              then revisit them in the future. Whether it is a special
              occasion, a personal achievement, or a message for your
              future self, MemoryCapsule helps keep those moments close.
            </Text>
          </View>

          {/* Features */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Version 1.0 Features</Text>

            {[
              "Create and save personal memories",
              "Create time capsules for the future",
              "Capture and revisit special moments",
              "Explore saved memories",
              "Manage your profile and account",
            ].map((feature, index) => (
              <View style={styles.featureRow} key={index}>
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color="#91E6C0"
                />
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>

          {/* Version Details */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>App Information</Text>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>App Name</Text>
              <Text style={styles.infoValue}>MemoryCapsule</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Version</Text>
              <Text style={styles.infoValue}>1.0.0</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Release</Text>
              <Text style={styles.infoValue}>Initial Version</Text>
            </View>
          </View>

          <Text style={styles.footer}>
            Made with care to preserve your precious moments.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#080D24",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 20,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#182344",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
    marginLeft: 14,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 40,
    alignItems: "center",
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#182344",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },
  appName: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "bold",
  },
  version: {
    color: "#B8A9FF",
    fontSize: 14,
    marginTop: 7,
  },
  tagline: {
    color: "#B9C0D9",
    fontSize: 14,
    marginTop: 12,
    marginBottom: 25,
    textAlign: "center",
  },
  card: {
    width: "100%",
    backgroundColor: "#111A38",
    borderRadius: 20,
    padding: 20,
    marginBottom: 17,
    borderWidth: 1,
    borderColor: "#303B60",
  },
  cardTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },
  cardText: {
    color: "#B9C0D9",
    fontSize: 14,
    lineHeight: 23,
    marginBottom: 12,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
    gap: 10,
  },
  featureText: {
    color: "#B9C0D9",
    fontSize: 14,
    flex: 1,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#303B60",
  },
  infoLabel: {
    color: "#B9C0D9",
    fontSize: 14,
  },
  infoValue: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  footer: {
    color: "#B9C0D9",
    fontSize: 13,
    textAlign: "center",
    marginTop: 10,
  },
});