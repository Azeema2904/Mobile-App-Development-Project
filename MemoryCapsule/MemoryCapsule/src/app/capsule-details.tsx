
import React, { useEffect, useRef, useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Animated,
  Easing,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";

import { useTheme } from "../context/ThemeContext";

const STORAGE_KEY = "memory_capsules";

type Capsule = {
  id: string;
  title?: string;
  name?: string;
  category?: string;
  openingDate?: string;
  openDate?: string;
  createdAt?: string;
  status?: string;
  isOpened?: boolean;
};

export default function CapsuleDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  // Shared Dark / Light Theme
  const { colors, darkMode } = useTheme();

  const palette: any = colors;

  const theme = {
    background:
      palette.background || (darkMode ? "#080B24" : "#F5F1FF"),
    middle:
      darkMode ? "#17113D" : "#EEE7FF",
    card:
      palette.card || (darkMode ? "#211D43" : "#FFFFFF"),
    cardLight:
      palette.cardLight || (darkMode ? "#29234D" : "#EEE7FF"),
    border:
      palette.border || (darkMode ? "#49406D" : "#D8CDEB"),
    text:
      palette.text || palette.white || (darkMode ? "#FFFFFF" : "#241B3B"),
    secondary:
      palette.secondaryText || palette.muted || (darkMode ? "#AAA2CA" : "#625775"),
    lavender:
      palette.lavender || "#A98BE8",
    button:
      palette.button || (darkMode ? "#8060BD" : "#8065B5"),
  };

  const styles = useMemo(
    () => createStyles(theme),
    [darkMode, colors]
  );

  const [capsule, setCapsule] = useState<Capsule | null>(null);
  const [loading, setLoading] = useState(true);

  const scale = useRef(new Animated.Value(0)).current;
  const bounce = useRef(new Animated.Value(35)).current;
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadCapsule();

    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        friction: 5,
        tension: 65,
        useNativeDriver: true,
      }),
      Animated.timing(bounce, {
        toValue: 0,
        duration: 650,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: -9,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    return () => {
      scale.stopAnimation();
      bounce.stopAnimation();
      float.stopAnimation();
    };
  }, []);

  // Load capsule
  const loadCapsule = async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);

      const allCapsules: Capsule[] = saved
        ? JSON.parse(saved)
        : [];

      const selected = allCapsules.find(
        (item) => String(item.id) === String(id)
      );

      setCapsule(selected || null);
    } catch (error) {
      console.log("Capsule loading error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate capsule status
  const getStatus = () => {
    if (!capsule) return "Locked";

    if (capsule.isOpened || capsule.status === "Opened") {
      return "Opened";
    }

    const date = capsule.openingDate || capsule.openDate;

    if (!date) return "Locked";

    const openingDate = new Date(date);
    const today = new Date();

    if (isNaN(openingDate.getTime())) return "Locked";

    const openingDay = new Date(
      openingDate.getFullYear(),
      openingDate.getMonth(),
      openingDate.getDate()
    );

    const todayDay = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );

    return openingDay <= todayDay
      ? "Ready to Open"
      : "Locked";
  };

  // Format date
  const formatDate = (date?: string) => {
    if (!date) return "Date not set";

    const parsed = new Date(date);

    if (isNaN(parsed.getTime())) return "Date not set";

    return parsed.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Loading screen
  if (loading) {
    return (
      <LinearGradient
        colors={[
          theme.background,
          theme.middle,
          theme.background,
        ]}
        style={styles.container}
      >
        <StatusBar
          barStyle={darkMode ? "light-content" : "dark-content"}
        />
      </LinearGradient>
    );
  }

  // Capsule not found
  if (!capsule) {
    return (
      <LinearGradient
        colors={[
          theme.background,
          theme.middle,
          theme.background,
        ]}
        style={styles.container}
      >
        <StatusBar
          barStyle={darkMode ? "light-content" : "dark-content"}
      
        />

        <View style={styles.center}>
          <Text style={styles.message}>
            Capsule not found
          </Text>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.buttonText}>
              Go Back
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  const status = getStatus();

  const title =
    capsule.title || capsule.name || "My Capsule";

  const isLocked = status === "Locked";

  return (
    <LinearGradient
      colors={[
        theme.background,
        theme.middle,
        theme.background,
      ]}
      style={styles.container}
    >
      <StatusBar
        barStyle={darkMode ? "light-content" : "dark-content"}
     
      />

      {/* Back Button */}
      <TouchableOpacity
        style={styles.backIcon}
        onPress={() => router.back()}
      >
        <Ionicons
          name="arrow-back"
          size={23}
          color={theme.text}
        />
      </TouchableOpacity>

      <View style={styles.content}>
        {/* Heading */}
        <Text style={styles.heading}>
          {isLocked
            ? "Shhh... It's a Secret!"
            : status === "Ready to Open"
              ? "Your Moment Has Arrived!"
              : "Your Memory Capsule"}
        </Text>

        <Text style={styles.subheading}>
          {isLocked
            ? "Someone has a little message for you..."
            : status === "Ready to Open"
              ? "Your memories are ready and waiting."
              : "This special memory has been opened."}
        </Text>

        {/* Animated Bunny */}
        <Animated.View
          style={[
            styles.animalContainer,
            {
              opacity: scale,
              transform: [
                { scale: scale },
                {
                  translateY: Animated.add(bounce, float),
                },
              ],
            },
          ]}
        >
          <View style={styles.glowCircle} />

          <Text style={styles.animal}>
            {isLocked
              ? "🐰"
              : status === "Ready to Open"
                ? "🐻"
                : "🐰"}
          </Text>

          <View style={styles.smallStar1}>
            <Text style={styles.star}>✦</Text>
          </View>

          <View style={styles.smallStar2}>
            <Text style={styles.star}>✧</Text>
          </View>

          <View style={styles.smallStar3}>
            <Text style={styles.star}>✨</Text>
          </View>
        </Animated.View>

        {/* Speech Bubble */}
        <Animated.View
          style={[
            styles.speechBubble,
            { transform: [{ scale }] },
          ]}
        >
          <Text style={styles.speechText}>
            {isLocked
              ? "Oops! It's not time to open this capsule yet! 🐰"
              : status === "Ready to Open"
                ? "Yay! Your special memories are ready! ✨"
                : "You've already opened this special memory! 💜"}
          </Text>
        </Animated.View>

        {/* Capsule Information */}
        <Text style={styles.capsuleTitle}>
          {title}
        </Text>

        <Text style={styles.category}>
          {capsule.category || "Personal"} Memories
        </Text>

        {/* Opening Date */}
        <View style={styles.dateCard}>
          <Ionicons
            name="calendar-outline"
            size={22}
            color={theme.lavender}
          />

          <View style={{ marginLeft: 12 }}>
            <Text style={styles.dateLabel}>
              OPENING DATE
            </Text>

            <Text style={styles.dateValue}>
              {formatDate(
                capsule.openingDate || capsule.openDate
              )}
            </Text>
          </View>
        </View>

        {/* Status Message */}
        <View style={styles.lockMessage}>
          <Ionicons
            name={
              isLocked
                ? "lock-closed"
                : status === "Opened"
                  ? "lock-open"
                  : "sparkles"
            }
            size={20}
            color={isLocked ? "#F4C76B" : "#62BFA0"}
          />

          <Text style={styles.lockText}>
            {isLocked
              ? "Your precious memories are still sleeping."
              : status === "Ready to Open"
                ? "The waiting is over. It's time!"
                : "This capsule has already been opened."}
          </Text>
        </View>

        {/* Back to My Capsules */}
        <TouchableOpacity
          style={styles.homeButton}
          onPress={() => router.back()}
          activeOpacity={0.85}
        >
          <Text style={styles.buttonText}>
            Back to My Capsules
          </Text>

          <Ionicons
            name="arrow-forward"
            size={19}
            color="#FFFFFF"
          />
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

// ======================================================
// DYNAMIC STYLES - DARK AND LIGHT MODE
// ======================================================

const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },

    center: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },

    content: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 25,
    },

    backIcon: {
      position: "absolute",
      top: 55,
      left: 20,
      zIndex: 10,
      width: 43,
      height: 43,
      borderRadius: 14,
      backgroundColor: theme.cardLight,
      alignItems: "center",
      justifyContent: "center",
    },

    heading: {
      color: theme.text,
      fontSize: 25,
      fontWeight: "bold",
      textAlign: "center",
      marginTop: 40,
    },

    subheading: {
      color: theme.secondary,
      fontSize: 13,
      marginTop: 10,
      textAlign: "center",
    },

    animalContainer: {
      width: 210,
      height: 195,
      justifyContent: "center",
      alignItems: "center",
      marginTop: 20,
    },

    glowCircle: {
      position: "absolute",
      width: 155,
      height: 155,
      borderRadius: 100,
      backgroundColor: "#6E4BA6",
      opacity: 0.25,
    },

    animal: {
      fontSize: 105,
      textAlign: "center",
    },

    smallStar1: {
      position: "absolute",
      top: 15,
      left: 25,
    },

    smallStar2: {
      position: "absolute",
      right: 20,
      top: 45,
    },

    smallStar3: {
      position: "absolute",
      bottom: 15,
      right: 35,
    },

    star: {
      color: "#F5D68D",
      fontSize: 23,
    },

    speechBubble: {
      backgroundColor: "#F1E9FF",
      paddingHorizontal: 20,
      paddingVertical: 17,
      borderRadius: 20,
      width: "100%",
      alignItems: "center",
      borderWidth: 1,
      borderColor: "#D1B9FF",
    },

    speechText: {
      color: "#30234D",
      fontSize: 15,
      fontWeight: "bold",
      textAlign: "center",
      lineHeight: 23,
    },

    capsuleTitle: {
      color: theme.text,
      fontSize: 23,
      fontWeight: "bold",
      marginTop: 25,
      textAlign: "center",
    },

    category: {
      color: theme.secondary,
      fontSize: 13,
      marginTop: 6,
    },

    dateCard: {
      width: "100%",
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 17,
      padding: 17,
      flexDirection: "row",
      alignItems: "center",
      marginTop: 24,
    },

    dateLabel: {
      color: theme.secondary,
      fontSize: 10,
      letterSpacing: 1,
    },

    dateValue: {
      color: theme.text,
      fontSize: 15,
      fontWeight: "bold",
      marginTop: 5,
    },

    lockMessage: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      marginTop: 22,
      gap: 9,
    },

    lockText: {
      color: theme.secondary,
      fontSize: 12,
      textAlign: "center",
      flexShrink: 1,
    },

    homeButton: {
      width: "100%",
      backgroundColor: theme.button,
      paddingVertical: 16,
      borderRadius: 15,
      marginTop: 28,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
    },

    buttonText: {
      color: "#FFFFFF",
      fontWeight: "bold",
      fontSize: 14,
    },

    message: {
      color: theme.text,
      fontSize: 20,
    },

    backButton: {
      backgroundColor: theme.button,
      padding: 15,
      borderRadius: 12,
      marginTop: 20,
    },
  });
