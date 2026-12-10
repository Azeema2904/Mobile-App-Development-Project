import React, { useMemo, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
  Alert,
  StatusBar,
  Animated,
  Easing,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTheme } from "../context/ThemeContext";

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

export default function HelpSupportScreen() {
  const supportEmail = "help.memorycapsule@gmail.com";

  // Shared Dark / Light Theme
  const { colors, darkMode } = useTheme();

  const palette: any = colors;

  const theme = {
    background:
      palette.background || (darkMode ? "#080D24" : "#F5F1FF"),
    card:
      palette.card || (darkMode ? "#111A38" : "#FFFFFF"),
    cardLight:
      palette.cardLight || (darkMode ? "#182344" : "#EEE7FF"),
    border:
      palette.border || (darkMode ? "#303B60" : "#D8CDEB"),
    text:
      palette.text || palette.white || (darkMode ? "#FFFFFF" : "#241B3B"),
    secondary:
      palette.secondaryText || palette.muted || (darkMode ? "#B9C0D9" : "#625775"),
    lavender:
      palette.lavender || "#B8A9FF",
  };

  const styles = useMemo(
    () => createStyles(theme, darkMode),
    [darkMode, colors]
  );

  // Send support email
  const sendEmail = async () => {
    const url = `mailto:${supportEmail}?subject=MemoryCapsule%20Support`;

    try {
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert(
        "Error",
        "Could not open your email application."
      );
    }
  };

  // Help option popup (quick help shortcuts)
  const showHelpOptions = () => {
    Alert.alert(
      "Need Help?",
      "Choose an option below",
      [
        {
          text: "Email Support",
          onPress: sendEmail,
        },
        {
          text: "About MemoryCapsule",
          onPress: () => router.push("/about"),
        },
        { text: "Cancel", style: "cancel" },
      ],
      { cancelable: true }
    );
  };

  return (
    <View style={styles.container}>
      {/* STAR BACKGROUND */}
      <StarField color={theme.lavender} />

      <StatusBar
        barStyle={darkMode ? "light-content" : "dark-content"}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons
              name="arrow-back"
              size={23}
              color={theme.text}
            />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            Help & Support
          </Text>
        </View>

        {/* MAIN CONTENT */}
        <View style={styles.content}>
          <View style={styles.iconCircle}>
            <Ionicons
              name="headset-outline"
              size={45}
              color={theme.lavender}
            />
          </View>

          <Text style={styles.title}>
            How can we help you?
          </Text>

          <Text style={styles.description}>
            Welcome to MemoryCapsule Support! We're here to help you
            make the most of your memories and time capsules.
          </Text>

          {/* HELP INFORMATION */}
          <View style={styles.card}>
            <Ionicons
              name="information-circle-outline"
              size={26}
              color={theme.lavender}
            />

            <Text style={styles.cardTitle}>
              Need Assistance?
            </Text>

            <Text style={styles.cardText}>
              If you are facing any problems while using MemoryCapsule,
              have questions about your account, or need help with
              creating and managing time capsules, feel free to contact us.
            </Text>
          </View>

          {/* EMAIL SECTION */}
          <View style={styles.card}>
            <Ionicons
              name="mail-outline"
              size={28}
              color={theme.lavender}
            />

            <Text style={styles.cardTitle}>
              Contact Our Support Team
            </Text>

            <Text style={styles.cardText}>
              Have a question or suggestion? Send us an email.
              We'll be happy to hear from you.
            </Text>

            <TouchableOpacity
              style={styles.emailButton}
              onPress={sendEmail}
              activeOpacity={0.8}
            >
              <Ionicons
                name="mail"
                size={19}
                color="#FFFFFF"
              />

              <Text style={styles.emailButtonText}>
                {supportEmail}
              </Text>
            </TouchableOpacity>
          </View>

          {/* FOOTER */}
          <Text style={styles.footer}>
            Thank you for being part of MemoryCapsule!
          </Text>
        </View>
      </ScrollView>

      {/* HELP FLOATING BUTTON */}
      <TouchableOpacity
        style={styles.helpFab}
        onPress={showHelpOptions}
        activeOpacity={0.85}
      >
        <Ionicons name="help-buoy" size={26} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
}

// ======================================================
// DYNAMIC STYLES - DARK AND LIGHT MODE
// ======================================================

const createStyles = (theme: any, darkMode: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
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
      backgroundColor: theme.cardLight,
      alignItems: "center",
      justifyContent: "center",
    },

    headerTitle: {
      color: theme.text,
      fontSize: 21,
      fontWeight: "bold",
      marginLeft: 15,
    },

    content: {
      paddingHorizontal: 22,
      paddingTop: 25,
      paddingBottom: 40,
      alignItems: "center",
    },

    iconCircle: {
      width: 95,
      height: 95,
      borderRadius: 50,
      backgroundColor: theme.cardLight,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 22,
    },

    title: {
      fontSize: 25,
      fontWeight: "bold",
      color: theme.text,
      textAlign: "center",
      marginBottom: 12,
    },

    description: {
      color: theme.secondary,
      fontSize: 15,
      lineHeight: 24,
      textAlign: "center",
      marginBottom: 28,
    },

    card: {
      width: "100%",
      backgroundColor: theme.card,
      borderRadius: 20,
      padding: 20,
      marginBottom: 18,
      borderWidth: 1,
      borderColor: theme.border,
    },

    cardTitle: {
      color: theme.text,
      fontSize: 17,
      fontWeight: "bold",
      marginTop: 12,
      marginBottom: 10,
    },

    cardText: {
      color: theme.secondary,
      fontSize: 14,
      lineHeight: 23,
    },

    emailButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: darkMode ? "#8065B5" : "#8060BD",
      paddingVertical: 15,
      paddingHorizontal: 10,
      borderRadius: 13,
      marginTop: 18,
      gap: 9,
    },

    emailButtonText: {
      color: "#FFFFFF",
      fontSize: 14,
      fontWeight: "bold",
    },

    footer: {
      color: theme.secondary,
      fontSize: 13,
      textAlign: "center",
      marginTop: 15,
    },

    // ============ NEW: FLOATING HELP BUTTON ============
    helpFab: {
      position: "absolute",
      right: 22,
      bottom: 30,
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: theme.lavender,
      alignItems: "center",
      justifyContent: "center",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 6,
      elevation: 6,
    },
    // ==================================================
  });