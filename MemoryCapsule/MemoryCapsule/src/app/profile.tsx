import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Pressable,
  StatusBar,
  Switch,
  Animated,
  Easing,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, usePathname } from "expo-router";
import { useAuth } from "../hooks/useAuth";
import { showMessage } from "../utils/showMessage";
import { useTheme } from "../context/ThemeContext";

type ProfileColors = {
  background: string;
  card: string;
  cardLight: string;
  border: string;
  lavender: string;
  white: string;
  muted: string;
  green: string;
  red: string;
  bottomNav: string;
  input: string;
};

// ============ STAR BACKGROUND ANIMATION ============

type Star = {
  id: number;
  x: number;
  y: number;
  size: number;
  baseOpacity: number;
  phase: number;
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
      phase: Math.random() * Math.PI * 2,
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

    loops.forEach((loop) => loop.start());

    return () => {
      loops.forEach((loop) => loop.stop());
    };
  }, []);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {starsRef.current.map((star, i) => {
        const opacity = anims[i].interpolate({
          inputRange: [0, 1],
          outputRange: [
            star.baseOpacity * 0.2,
            star.baseOpacity,
          ],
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

// ============ ACTIVE NAVIGATION SCALE ============

const HoverScale = ({
  children,
  style,
  onPress,
  active = false,
}: {
  children: React.ReactNode;
  style?: any;
  onPress?: () => void;
  active?: boolean;
}) => {
  const scale = useRef(
    new Animated.Value(active ? 1.12 : 1)
  ).current;

  const animateTo = (to: number) => {
    Animated.spring(scale, {
      toValue: to,
      friction: 5,
      tension: 140,
      useNativeDriver: true,
    }).start();
  };

  // Keep the selected screen slightly enlarged.
  useEffect(() => {
    animateTo(active ? 1.12 : 1);
  }, [active]);

  return (
    <Animated.View
      style={[
        {
          transform: [{ scale }],
        },
        style,
      ]}
    >
      <Pressable
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        }}
        onPress={onPress}
        onPressIn={() => animateTo(1.28)}
        onPressOut={() => animateTo(active ? 1.12 : 1)}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
};

// ================================================

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { darkMode, toggleTheme, colors } = useTheme();

  const pathname = usePathname();

  const styles = createStyles(colors);

  const [notifications, setNotifications] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = () => {
    showMessage(
      "Logout",
      "Are you sure you want to logout?",
      async () => {
        try {
          setLoggingOut(true);

          await logout();

          router.replace("/login");
        } catch (error) {
          showMessage(
            "Error",
            "Unable to logout. Please try again."
          );

          setLoggingOut(false);
        }
      }
    );
  };

  const openEditProfile = () => {
    router.push("/edit-profile");
  };

  const openChangePassword = () => {
    router.push("/change-password");
  };

  const renderOption = (
    icon: keyof typeof Ionicons.glyphMap,
    title: string,
    subtitle: string,
    onPress: () => void,
    iconColor = colors.lavender
  ) => (
    <TouchableOpacity
      style={styles.option}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View
        style={[
          styles.optionIcon,
          {
            backgroundColor: `${iconColor}20`,
          },
        ]}
      >
        <Ionicons
          name={icon}
          size={21}
          color={iconColor}
        />
      </View>

      <View style={styles.optionText}>
        <Text style={styles.optionTitle}>
          {title}
        </Text>

        <Text style={styles.optionSubtitle}>
          {subtitle}
        </Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={19}
        color={colors.muted}
      />
    </TouchableOpacity>
  );

  return (
    <View style={styles.screen}>
      {/* STAR BACKGROUND */}
      <StarField color={colors.lavender} />

      <StatusBar
        barStyle={
          darkMode ? "light-content" : "dark-content"
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.replace("/home")}
            style={styles.backButton}
          >
            <Ionicons
              name="arrow-back"
              size={22}
              color={colors.white}
            />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            My Profile
          </Text>

          <View style={{ width: 42 }} />
        </View>

        {/* PROFILE CARD */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons
              name="person"
              size={43}
              color={colors.lavender}
            />
          </View>

          <Text style={styles.userName}>
            {user?.name || "User"}
          </Text>

          <Text style={styles.userEmail}>
            {user?.email || "No email available"}
          </Text>

          <View style={styles.memberBadge}>
            <Ionicons
              name="sparkles"
              size={13}
              color={colors.lavender}
            />

            <Text style={styles.memberText}>
              MEMORYCAPSULE MEMBER
            </Text>
          </View>

          <TouchableOpacity
            style={styles.editButton}
            onPress={openEditProfile}
          >
            <Ionicons
              name="create-outline"
              size={17}
              color={darkMode ? "#080D24" : "#FFFFFF"}
            />

            <Text style={styles.editButtonText}>
              Edit Profile
            </Text>
          </TouchableOpacity>
        </View>

        {/* ACCOUNT SETTINGS */}
        <Text style={styles.sectionHeading}>
          ACCOUNT SETTINGS
        </Text>

        <View style={styles.optionsCard}>
          {renderOption(
            "person-outline",
            "Personal Information",
            "Manage your account details",
            openEditProfile
          )}

          <View style={styles.separator} />

          {renderOption(
            "lock-closed-outline",
            "Change Password",
            "Update your account password",
            openChangePassword
          )}
        </View>

        {/* APP PREFERENCES */}
        <Text style={styles.sectionHeading}>
          APP PREFERENCES
        </Text>

        <View style={styles.optionsCard}>
          {/* NOTIFICATIONS */}
          <View style={styles.switchOption}>
            <View style={styles.optionIcon}>
              <Ionicons
                name="notifications-outline"
                size={21}
                color={colors.lavender}
              />
            </View>

            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>
                Notifications
              </Text>

              <Text style={styles.optionSubtitle}>
                Receive capsule reminders
              </Text>
            </View>

            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{
                false: "#454B65",
                true: "#8272C9",
              }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.separator} />

          {/* DARK MODE */}
          <View style={styles.switchOption}>
            <View style={styles.optionIcon}>
              <Ionicons
                name={
                  darkMode
                    ? "moon-outline"
                    : "sunny-outline"
                }
                size={21}
                color={colors.lavender}
              />
            </View>

            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>
                Dark Mode
              </Text>

              <Text style={styles.optionSubtitle}>
                {darkMode
                  ? "Use the dark appearance"
                  : "Use the light appearance"}
              </Text>
            </View>

            <Switch
              value={darkMode}
              onValueChange={toggleTheme}
              trackColor={{
                false: "#454B65",
                true: "#8272C9",
              }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* SUPPORT */}
        <Text style={styles.sectionHeading}>
          SUPPORT
        </Text>

        <View style={styles.optionsCard}>
          {renderOption(
            "help-circle-outline",
            "Help & Support",
            "Get assistance with the app",
            () => router.push("/help-support")
          )}

          <View style={styles.separator} />

          {renderOption(
            "information-circle-outline",
            "About MemoryCapsule",
            "Version 1.0.0",
            () => router.push("/about")
          )}
        </View>

        {/* LOGOUT */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={loggingOut}
        >
          <Ionicons
            name="log-out-outline"
            size={21}
            color={colors.red}
          />

          <Text style={styles.logoutText}>
            {loggingOut ? "Logging out..." : "Logout"}
          </Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          Made with ♡ for your memories
        </Text>
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <View style={styles.bottomNavigation}>
        {/* HOME */}
        <HoverScale
          style={styles.navItem}
          active={pathname === "/home"}
          onPress={() => router.replace("/home")}
        >
          <Ionicons
            name="home-outline"
            size={pathname === "/home" ? 25 : 22}
            color={
              pathname === "/home"
                ? colors.lavender
                : colors.muted
            }
          />

          <Text
            style={
              pathname === "/home"
                ? styles.activeNavText
                : styles.navText
            }
          >
            Home
          </Text>
        </HoverScale>

        {/* CAPSULES */}
        <HoverScale
          style={styles.navItem}
          active={pathname === "/my-capsules"}
          onPress={() => router.push("/my-capsules")}
        >
          <Ionicons
            name="file-tray-stacked-outline"
            size={pathname === "/my-capsules" ? 25 : 22}
            color={
              pathname === "/my-capsules"
                ? colors.lavender
                : colors.muted
            }
          />

          <Text
            style={
              pathname === "/my-capsules"
                ? styles.activeNavText
                : styles.navText
            }
          >
            Capsules
          </Text>
        </HoverScale>

        {/* CREATE CAPSULE */}
        <HoverScale
          style={styles.addNavButton}
          onPress={() => router.push("/create-capsule")}
        >
          <Ionicons
            name="add"
            size={30}
            color={darkMode ? "#080D24" : "#FFFFFF"}
          />
        </HoverScale>

        {/* GALLERY */}
        <HoverScale
          style={styles.navItem}
          active={pathname === "/gallery"}
          onPress={() => router.push("/gallery")}
        >
          <Ionicons
            name="images-outline"
            size={pathname === "/gallery" ? 25 : 22}
            color={
              pathname === "/gallery"
                ? colors.lavender
                : colors.muted
            }
          />

          <Text
            style={
              pathname === "/gallery"
                ? styles.activeNavText
                : styles.navText
            }
          >
            Gallery
          </Text>
        </HoverScale>

        {/* PROFILE */}
        <HoverScale
          style={styles.navItem}
          active={pathname === "/profile"}
        >
          <Ionicons
            name="person-circle"
            size={pathname === "/profile" ? 27 : 23}
            color={
              pathname === "/profile"
                ? colors.lavender
                : colors.muted
            }
          />

          <Text
            style={
              pathname === "/profile"
                ? styles.activeNavText
                : styles.navText
            }
          >
            Profile
          </Text>
        </HoverScale>
      </View>
    </View>
  );
}

// ============ DYNAMIC PROFILE STYLES ============

function createStyles(colors: ProfileColors) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },

    scrollContent: {
      paddingHorizontal: 20,
      paddingTop: 18,
      paddingBottom: 25,
    },

    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 25,
    },

    backButton: {
      width: 42,
      height: 42,
      borderRadius: 14,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      justifyContent: "center",
      alignItems: "center",
    },

    headerTitle: {
      color: colors.white,
      fontSize: 20,
      fontWeight: "bold",
    },

    profileCard: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 23,
      padding: 23,
      alignItems: "center",
      marginBottom: 30,
    },

    avatar: {
      width: 88,
      height: 88,
      borderRadius: 44,
      backgroundColor: colors.cardLight,
      borderWidth: 2,
      borderColor: colors.lavender,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 15,
    },

    userName: {
      color: colors.white,
      fontSize: 22,
      fontWeight: "bold",
    },

    userEmail: {
      color: colors.muted,
      fontSize: 13,
      marginTop: 7,
    },

    memberBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.cardLight,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 20,
      marginTop: 16,
    },

    memberText: {
      color: colors.lavender,
      fontSize: 9,
      fontWeight: "bold",
      letterSpacing: 0.8,
    },

    editButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      backgroundColor: colors.lavender,
      borderRadius: 12,
      paddingHorizontal: 22,
      paddingVertical: 11,
      marginTop: 20,
    },

    editButtonText: {
      color: colors.background,
      fontSize: 12,
      fontWeight: "bold",
    },

    sectionHeading: {
      color: colors.lavender,
      fontSize: 11,
      fontWeight: "bold",
      letterSpacing: 1.5,
      marginBottom: 12,
      marginLeft: 3,
    },

    optionsCard: {
      backgroundColor: colors.card,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 14,
      marginBottom: 27,
    },

    option: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 16,
    },

    switchOption: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 13,
    },

    optionIcon: {
      width: 42,
      height: 42,
      borderRadius: 13,
      backgroundColor: colors.cardLight,
      justifyContent: "center",
      alignItems: "center",
    },

    optionText: {
      flex: 1,
      marginLeft: 12,
    },

    optionTitle: {
      color: colors.white,
      fontSize: 13,
      fontWeight: "bold",
    },

    optionSubtitle: {
      color: colors.muted,
      fontSize: 10,
      marginTop: 5,
    },

    separator: {
      height: 1,
      backgroundColor: colors.border,
      marginLeft: 54,
    },

    logoutButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 15,
      paddingVertical: 16,
      marginTop: 3,
    },

    logoutText: {
      color: colors.red,
      fontSize: 14,
      fontWeight: "bold",
    },

    footer: {
      color: colors.muted,
      fontSize: 11,
      textAlign: "center",
      marginTop: 23,
      marginBottom: 10,
    },

    bottomNavigation: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-around",
      backgroundColor: colors.bottomNav,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: 11,
      paddingBottom: 15,
      paddingHorizontal: 8,
    },

    navItem: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 5,
    },

    navText: {
      color: colors.muted,
      fontSize: 9,
    },

    activeNavText: {
      color: colors.lavender,
      fontSize: 9,
      fontWeight: "bold",
    },

    addNavButton: {
      width: 49,
      height: 49,
      borderRadius: 17,
      backgroundColor: colors.lavender,
      justifyContent: "center",
      alignItems: "center",
      marginHorizontal: 5,
      marginTop: -23,
      borderWidth: 4,
      borderColor: colors.background,
    },
  });
}
