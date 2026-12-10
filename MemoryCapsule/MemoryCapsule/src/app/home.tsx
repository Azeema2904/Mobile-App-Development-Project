import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Pressable,
  StatusBar,
  Alert,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";

import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../context/ThemeContext";

const STORAGE_KEY = "memory_capsules";

type Capsule = {
  id: string;
  title: string;
  category: string;
  openingDate: string;
  createdAt?: string;
  status?: string;
  letter?: string;
  specialMessage?: string;
  images?: string[];
};

type HomeColors = {
  background: string;
  card: string;
  cardLight: string;
  border: string;
  lavender: string;
  white: string;
  muted: string;
  green: string;
  gold: string;
  pink: string;
  bottomNav: string;
  input: string;
};

const animalCharacters = [
  { animal: "owl", color: "#C8A8FF", name: "Luna" },
  { animal: "rabbit", color: "#F4B9D7", name: "Bunny" },
  { animal: "cat", color: "#F5D58B", name: "Milo" },
  { animal: "fox", color: "#F2A77E", name: "Foxy" },
];

const getOpeningDate = (dateString: string) => {
  const parts = dateString.split("-").map(Number);

  if (parts.length !== 3 || parts.some((part) => !part)) {
    return null;
  }

  const date = new Date(parts[0], parts[1] - 1, parts[2]);

  if (
    date.getFullYear() !== parts[0] ||
    date.getMonth() !== parts[1] - 1 ||
    date.getDate() !== parts[2]
  ) {
    return null;
  }

  return date;
};

const getTimeRemaining = (openingDate: string) => {
  const date = getOpeningDate(openingDate);

  if (!date) {
    return {
      ready: false,
      text: "Date unavailable",
      days: 0,
    };
  }

  const now = new Date();
  const difference = date.getTime() - now.getTime();

  if (difference <= 0) {
    return {
      ready: true,
      text: "Ready to open!",
      days: 0,
    };
  }

  const days = Math.floor(difference / (1000 * 60 * 60 * 24));
  const hours = Math.floor(
    (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
  );
  const minutes = Math.floor(
    (difference % (1000 * 60 * 60)) / (1000 * 60)
  );
  const seconds = Math.floor((difference % (1000 * 60)) / 1000);

  let text = "";

  if (days > 0) {
    text = `${days}d ${hours}h ${minutes}m`;
  } else if (hours > 0) {
    text = `${hours}h ${minutes}m ${seconds}s`;
  } else {
    text = `${minutes}m ${seconds}s`;
  }

  return { ready: false, text, days };
};

const getCategoryColor = (category: string) => {
  switch (category?.toLowerCase()) {
    case "family":
      return "#91E6C0";
    case "friends":
      return "#F3A6D8";
    case "love":
      return "#F39CB5";
    case "special day":
      return "#F5D58B";
    default:
      return "#C5B5FF";
  }
};

// --------------------------------------------------
// ANIMATED CARTOON ANIMAL
// --------------------------------------------------

function CapsuleAnimal({
  animal,
  color,
  styles,
}: {
  animal: string;
  color: string;
  styles: ReturnType<typeof createStyles>;
}) {
  const movement = useRef(new Animated.Value(0)).current;
  const mouth = useRef(new Animated.Value(0)).current;
  const blink = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const floatAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(movement, {
          toValue: -7,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(movement, {
          toValue: 0,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );

    const talkingAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(mouth, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(mouth, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.delay(220),
        Animated.timing(mouth, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(mouth, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.delay(850),
      ])
    );

    const blinkAnimation = Animated.loop(
      Animated.sequence([
        Animated.delay(2500),
        Animated.timing(blink, {
          toValue: 0.15,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.delay(100),
        Animated.timing(blink, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
      ])
    );

    floatAnimation.start();
    talkingAnimation.start();
    blinkAnimation.start();

    return () => {
      floatAnimation.stop();
      talkingAnimation.stop();
      blinkAnimation.stop();
    };
  }, [movement, mouth, blink]);

  const animatedMouth = mouth.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1.8],
  });

  const animalFace = () => {
    if (animal === "owl") {
      return (
        <>
          <View style={[styles.owlEar, styles.owlEarLeft]} />
          <View style={[styles.owlEar, styles.owlEarRight]} />

          <View style={styles.animalEyesRow}>
            {[0, 1].map((item) => (
              <Animated.View
                key={item}
                style={[
                  styles.animalEye,
                  { transform: [{ scaleY: blink }] },
                ]}
              >
                <View style={styles.eyePupil} />
              </Animated.View>
            ))}
          </View>

          <Animated.View
            style={[
              styles.animalMouth,
              styles.owlMouth,
              { transform: [{ scaleY: animatedMouth }] },
            ]}
          />
        </>
      );
    }

    if (animal === "rabbit") {
      return (
        <>
          <View style={styles.rabbitEarLeft} />
          <View style={styles.rabbitEarRight} />

          <View style={styles.animalEyesRow}>
            {[0, 1].map((item) => (
              <Animated.View
                key={item}
                style={[
                  styles.animalEye,
                  { transform: [{ scaleY: blink }] },
                ]}
              >
                <View style={styles.eyePupil} />
              </Animated.View>
            ))}
          </View>

          <View style={styles.rabbitNose} />

          <Animated.View
            style={[
              styles.animalMouth,
              { transform: [{ scaleY: animatedMouth }] },
            ]}
          />
        </>
      );
    }

    if (animal === "cat") {
      return (
        <>
          <View style={[styles.catEar, styles.catEarLeft]} />
          <View style={[styles.catEar, styles.catEarRight]} />

          <View style={styles.animalEyesRow}>
            {[0, 1].map((item) => (
              <Animated.View
                key={item}
                style={[
                  styles.animalEye,
                  { transform: [{ scaleY: blink }] },
                ]}
              >
                <View style={styles.eyePupil} />
              </Animated.View>
            ))}
          </View>

          <View style={styles.catNose} />

          <Animated.View
            style={[
              styles.animalMouth,
              { transform: [{ scaleY: animatedMouth }] },
            ]}
          />
        </>
      );
    }

    return (
      <>
        <View style={[styles.foxEar, styles.foxEarLeft]} />
        <View style={[styles.foxEar, styles.foxEarRight]} />

        <View style={styles.animalEyesRow}>
          {[0, 1].map((item) => (
            <Animated.View
              key={item}
              style={[
                styles.animalEye,
                { transform: [{ scaleY: blink }] },
              ]}
            >
              <View style={styles.eyePupil} />
            </Animated.View>
          ))}
        </View>

        <View style={styles.foxNose} />

        <Animated.View
          style={[
            styles.animalMouth,
            { transform: [{ scaleY: animatedMouth }] },
          ]}
        />
      </>
    );
  };

  return (
    <Animated.View
      style={[
        styles.animalBody,
        {
          backgroundColor: color,
          transform: [{ translateY: movement }],
        },
      ]}
    >
      {animalFace()}
      <View style={styles.animalCheekLeft} />
      <View style={styles.animalCheekRight} />
    </Animated.View>
  );
}

// --------------------------------------------------
// CAPSULE CARD
// --------------------------------------------------

function CapsuleCard({
  capsule,
  index,
  styles,
  colors,
}: {
  capsule: Capsule;
  index: number;
  now: number;
  styles: ReturnType<typeof createStyles>;
  colors: HomeColors;
}) {
  const character = animalCharacters[index % animalCharacters.length];
  const cardGlint = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const glintLoop = Animated.loop(
      Animated.sequence([
        Animated.delay(450 + (index % 4) * 260),
        Animated.timing(cardGlint, {
          toValue: 1,
          duration: 850,
          useNativeDriver: true,
        }),
        Animated.timing(cardGlint, {
          toValue: 0,
          duration: 1100,
          useNativeDriver: true,
        }),
        Animated.delay(1600),
      ])
    );

    glintLoop.start();
    return () => glintLoop.stop();
  }, [cardGlint, index]);

  const countdown = getTimeRemaining(capsule.openingDate);
  const alreadyOpened = capsule.status?.toLowerCase() === "opened";
  const ready = countdown.ready && !alreadyOpened;
  const categoryColor = getCategoryColor(capsule.category);

  let speech = "";

  if (alreadyOpened) {
    speech = "Yay! This memory has been opened! 💖";
  } else if (ready) {
    speech = "Your special memory is ready! Open me! ✨";
  } else if (countdown.days > 30) {
    speech = `We have ${countdown.days} days to wait. See you soon! 🌙`;
  } else if (countdown.days > 0) {
    speech = `Only ${countdown.days} days left! I am getting excited!`;
  } else {
    speech = "Almost time! Your memory is getting closer! 💫";
  }

  const formattedDate = capsule.openingDate
    ? capsule.openingDate.split("-").reverse().join("/")
    : "Date unavailable";

  const openDetails = () => {
    if (ready || alreadyOpened) {
      Alert.alert(
        capsule.title,
        alreadyOpened
          ? "This capsule has already been opened."
          : "Your capsule is ready! You can now open your memory.",
        [{ text: "OK" }]
      );
    } else {
      Alert.alert(
        "Still Locked 🔐",
        `Your capsule will be ready on ${formattedDate}.\n\n${countdown.text} remaining.`,
        [{ text: "Okay" }]
      );
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={openDetails}
      style={styles.capsuleCard}
    >
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: 7,
          right: 17,
          opacity: cardGlint.interpolate({
            inputRange: [0, 1],
            outputRange: [0.08, 0.9],
          }),
          transform: [
            {
              translateY: cardGlint.interpolate({
                inputRange: [0, 1],
                outputRange: [8, -5],
              }),
            },
            {
              scale: cardGlint.interpolate({
                inputRange: [0, 1],
                outputRange: [0.65, 1.2],
              }),
            },
          ],
        }}
      >
        <Text style={{ color: colors.gold, fontSize: 17 }}>✦</Text>
      </Animated.View>

      <View style={styles.capsuleCardTop}>
        <View style={styles.tagRow}>
          <View
            style={[
              styles.categoryTag,
              { backgroundColor: `${categoryColor}20` },
            ]}
          >
            <Text style={[styles.categoryTagText, { color: categoryColor }]}>
              {capsule.category?.toUpperCase() || "PERSONAL"}
            </Text>
          </View>

          <View
            style={[
              styles.statusTag,
              ready && styles.readyTag,
              alreadyOpened && styles.openedTag,
            ]}
          >
            <Text
              style={[
                styles.statusTagText,
                ready && { color: colors.green },
                alreadyOpened && { color: colors.gold },
              ]}
            >
              {alreadyOpened ? "OPENED" : ready ? "READY TO OPEN" : "LOCKED"}
            </Text>
          </View>
        </View>

        <Ionicons
          name={
            alreadyOpened || ready
              ? "lock-open-outline"
              : "lock-closed-outline"
          }
          size={19}
          color={ready || alreadyOpened ? colors.green : colors.lavender}
        />
      </View>

      <View style={styles.capsuleMainRow}>
        <View style={styles.capsuleDetails}>
          <Text style={styles.capsuleTitle} numberOfLines={2}>
            {capsule.title}
          </Text>

          <View style={styles.openingDateRow}>
            <Ionicons
              name="calendar-outline"
              size={13}
              color={colors.muted}
            />
            <Text style={styles.openingDateText}>
              Opens {formattedDate}
            </Text>
          </View>

          <View style={styles.countdownRow}>
            <Ionicons
              name="hourglass-outline"
              size={15}
              color={ready ? colors.green : colors.gold}
            />
            <Text
              style={[
                styles.countdownText,
                ready && { color: colors.green },
              ]}
            >
              {alreadyOpened ? "Memory opened" : countdown.text}
            </Text>
          </View>
        </View>

        <View style={styles.animalArea}>
          <View style={styles.animalGlow} />

          <CapsuleAnimal
            animal={character.animal}
            color={character.color}
            styles={styles}
          />

          <Text style={styles.animalName}>{character.name}</Text>
        </View>
      </View>

      <View style={styles.speechBubble}>
        <View style={styles.speechBubbleTail} />
        <Text style={styles.speechText}>{speech}</Text>
      </View>

      <View style={styles.cardBottom}>
        <Text style={styles.cardBottomText}>
          {alreadyOpened
            ? "Relive your memory"
            : ready
            ? "Tap to view your memory"
            : "Your memory is waiting"}
        </Text>

        <Ionicons
          name="arrow-forward-circle-outline"
          size={19}
          color={colors.lavender}
        />
      </View>
    </TouchableOpacity>
  );
}

// --------------------------------------------------
// SOFT GALAXY BACKGROUND + SCROLL GLINTS
// --------------------------------------------------

const galaxyDots = [
  { x: "7%", y: "9%", size: 3, drift: 16, delay: 0 },
  { x: "23%", y: "19%", size: 2, drift: 12, delay: 240 },
  { x: "81%", y: "11%", size: 3, drift: 18, delay: 500 },
  { x: "93%", y: "29%", size: 2, drift: 14, delay: 180 },
  { x: "12%", y: "43%", size: 2, drift: 20, delay: 620 },
  { x: "72%", y: "48%", size: 3, drift: 13, delay: 360 },
  { x: "34%", y: "67%", size: 2, drift: 17, delay: 820 },
  { x: "89%", y: "76%", size: 3, drift: 15, delay: 120 },
  { x: "18%", y: "86%", size: 2, drift: 12, delay: 440 },
  { x: "57%", y: "92%", size: 2, drift: 19, delay: 700 },
  { x: "48%", y: "33%", size: 2, drift: 11, delay: 300 },
  { x: "4%", y: "72%", size: 3, drift: 16, delay: 560 },
  ...[
    [5, 16],
    [17, 7],
    [31, 12],
    [44, 5],
    [59, 17],
    [68, 8],
    [77, 22],
    [96, 14],
    [3, 31],
    [19, 28],
    [29, 39],
    [41, 24],
    [53, 35],
    [63, 27],
    [84, 37],
    [97, 44],
    [8, 55],
    [22, 49],
    [38, 58],
    [49, 48],
    [60, 62],
    [76, 55],
    [91, 64],
    [2, 82],
    [27, 76],
    [43, 88],
    [55, 79],
    [70, 91],
    [80, 83],
    [98, 96],
    [34, 95],
    [14, 94],
  ].map(([x, y], index) => ({
    x: `${x}%`,
    y: `${y}%`,
    size: index % 5 === 0 ? 3 : 2,
    drift: 10 + (index % 13),
    delay: (index * 170) % 1700,
  })),
];

function GalaxyBackground({ darkMode }: { darkMode: boolean }) {
  const dotValues = useRef(
    galaxyDots.map(() => new Animated.Value(0))
  ).current;

  useEffect(() => {
    const loops = dotValues.map((value, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(galaxyDots[index].delay),
          Animated.timing(value, {
            toValue: 1,
            duration: 2200 + (index % 4) * 350,
            useNativeDriver: true,
          }),
          Animated.timing(value, {
            toValue: 0,
            duration: 2200 + (index % 4) * 350,
            useNativeDriver: true,
          }),
        ])
      )
    );

    loops.forEach((loop) => loop.start());
    return () => loops.forEach((loop) => loop.stop());
  }, [dotValues]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {galaxyDots.map((dot, index) => {
        const value = dotValues[index];

        return (
          <Animated.View
            key={`galaxy-dot-${index}`}
            style={{
              position: "absolute",
              left: dot.x,
              top: dot.y,
              width: dot.size,
              height: dot.size,
              borderRadius: dot.size,
              backgroundColor: darkMode ? "#E5D9FF" : "#9D83D7",
              opacity: value.interpolate({
                inputRange: [0, 1],
                outputRange: [0.12, 0.85],
              }),
              transform: [
                {
                  translateY: value.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -dot.drift],
                  }),
                },
                {
                  scale: value.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.65, 1.35],
                  }),
                },
              ],
            }}
          />
        );
      })}

      <View
        style={{
          position: "absolute",
          top: "22%",
          left: "16%",
          width: 2,
          height: 2,
          borderRadius: 2,
          backgroundColor: darkMode ? "#F5D58B" : "#B89A54",
          opacity: 0.45,
        }}
      />

      <View
        style={{
          position: "absolute",
          top: "61%",
          right: "13%",
          width: 2,
          height: 2,
          borderRadius: 2,
          backgroundColor: darkMode ? "#F3A6D8" : "#C779A9",
          opacity: 0.4,
        }}
      />

      {["4%", "21%", "39%", "57%", "74%", "91%"].map((left, index) => (
        <Text
          key={`tiny-star-${index}`}
          style={{
            position: "absolute",
            left,
            top: `${13 + index * 13}%`,
            color: index % 2
              ? darkMode
                ? "#F3A6D8"
                : "#C779A9"
              : darkMode
              ? "#F5D58B"
              : "#B88C35",
            fontSize: index % 3 === 0 ? 14 : 10,
            opacity: 0.65,
          }}
        >
          ✦
        </Text>
      ))}
    </View>
  );
}

function ScrollSparkle({
  scrollY,
  darkMode,
}: {
  scrollY: Animated.Value;
  darkMode: boolean;
}) {
  const sparkleOpacity = scrollY.interpolate({
    inputRange: [0, 45, 150, 260],
    outputRange: [0, 0.45, 0.18, 0],
    extrapolate: "clamp",
  });

  const sparkleY = scrollY.interpolate({
    inputRange: [0, 260],
    outputRange: [24, -42],
    extrapolate: "clamp",
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 260,
        opacity: sparkleOpacity,
        transform: [{ translateY: sparkleY }],
      }}
    >
      {["12%", "36%", "64%", "88%"].map((left, index) => (
        <Text
          key={`scroll-glint-${index}`}
          style={{
            position: "absolute",
            left,
            top: 55 + index * 43,
            color: darkMode ? "#F4E8FF" : "#9A7AD0",
            fontSize: index % 2 ? 10 : 13,
          }}
        >
          ✦
        </Text>
      ))}
    </Animated.View>
  );
}

// --------------------------------------------------
// FLOATING BUTTERFLY BUDDY
// --------------------------------------------------

function ButterflyBuddy({ darkMode }: { darkMode: boolean }) {
  const bounce = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const flutter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const bounceLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bounce, {
          toValue: 1,
          duration: 1050,
          useNativeDriver: true,
        }),
        Animated.timing(bounce, {
          toValue: 0,
          duration: 1050,
          useNativeDriver: true,
        }),
      ])
    );

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    );

    const flutterLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(flutter, {
          toValue: 1,
          duration: 260,
          useNativeDriver: true,
        }),
        Animated.timing(flutter, {
          toValue: 0,
          duration: 260,
          useNativeDriver: true,
        }),
      ])
    );

    bounceLoop.start();
    pulseLoop.start();
    flutterLoop.start();

    return () => {
      bounceLoop.stop();
      pulseLoop.stop();
      flutterLoop.stop();
    };
  }, [bounce, pulse, flutter]);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        top: 118,
        right: 18,
        zIndex: 3,
        alignItems: "center",
        transform: [
          {
            translateY: bounce.interpolate({
              inputRange: [0, 1],
              outputRange: [0, -13],
            }),
          },
          {
            rotate: bounce.interpolate({
              inputRange: [0, 1],
              outputRange: ["-7deg", "7deg"],
            }),
          },
          {
            scale: pulse.interpolate({
              inputRange: [0, 1],
              outputRange: [0.92, 1.08],
            }),
          },
        ],
      }}
    >
      <Animated.Text
        style={{
          fontSize: 43,
          lineHeight: 50,
          textShadowColor: darkMode ? "#F08BCB" : "#D76CA8",
          textShadowRadius: 13,
          transform: [
            {
              rotate: flutter.interpolate({
                inputRange: [0, 1],
                outputRange: ["-12deg", "12deg"],
              }),
            },
          ],
        }}
      >
        🦋
      </Animated.Text>

      <Text
        style={{
          position: "absolute",
          top: -8,
          left: -13,
          color: darkMode ? "#F5D58B" : "#B88C35",
          fontSize: 17,
        }}
      >
        ✧
      </Text>

      <Text
        style={{
          position: "absolute",
          top: 8,
          right: -12,
          color: darkMode ? "#E8D9FF" : "#9D83D7",
          fontSize: 16,
        }}
      >
        ✦
      </Text>
    </Animated.View>
  );
}

// --------------------------------------------------
// ANIMATED BOTTOM NAV ITEM
// --------------------------------------------------

function AnimatedNavItem({
  icon,
  label,
  color,
  textStyle,
  styles,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  color: string;
  textStyle: object;
  styles: ReturnType<typeof createStyles>;
  onPress: () => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (value: number) => {
    Animated.spring(scale, {
      toValue: value,
      speed: 24,
      bounciness: 7,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => animateTo(1.15)}
      onPressOut={() => animateTo(1)}
      onHoverIn={() => animateTo(1.15)}
      onHoverOut={() => animateTo(1)}
      style={styles.navItem}
    >
      <Animated.View
        style={{
          alignItems: "center",
          justifyContent: "center",
          transform: [{ scale }],
        }}
      >
        <Ionicons name={icon} size={22} color={color} />
        <Text style={textStyle}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

// --------------------------------------------------
// ANIMATED CREATE NAV BUTTON
// --------------------------------------------------

function AnimatedAddNavButton({
  styles,
  onPress,
}: {
  styles: ReturnType<typeof createStyles>;
  onPress: () => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (value: number) => {
    Animated.spring(scale, {
      toValue: value,
      speed: 24,
      bounciness: 7,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => animateTo(1.15)}
      onPressOut={() => animateTo(1)}
      onHoverIn={() => animateTo(1.15)}
      onHoverOut={() => animateTo(1)}
      style={styles.addNavButton}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <Ionicons name="add" size={30} color="#17142B" />
      </Animated.View>
    </Pressable>
  );
}

// --------------------------------------------------
// MAIN HOME SCREEN
// --------------------------------------------------

export default function HomeScreen() {
  const { user } = useAuth();
  const { darkMode, colors: themeColors } = useTheme();

  const colors: HomeColors = {
    ...themeColors,
    gold: darkMode ? "#F5D58B" : "#A87920",
    pink: darkMode ? "#F3A6D8" : "#C05B98",
  };

  const styles = createStyles(colors, darkMode);

  const [capsules, setCapsules] = useState<Capsule[]>([]);
  const [loading, setLoading] = useState(true);

  const heroFloat = useRef(new Animated.Value(0)).current;
  const sparkle = useRef(new Animated.Value(0)).current;
  const scrollY = useRef(new Animated.Value(0)).current;

  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

  const loadCapsules = useCallback(async () => {
    try {
      const savedData = await AsyncStorage.getItem(STORAGE_KEY);

      if (savedData) {
        const parsedData = JSON.parse(savedData);
        setCapsules(Array.isArray(parsedData) ? parsedData : []);
      } else {
        setCapsules([]);
      }
    } catch (error) {
      console.log("Error loading capsules:", error);
      setCapsules([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadCapsules();
    }, [loadCapsules])
  );

  useEffect(() => {
    const floatAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(heroFloat, {
          toValue: -9,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(heroFloat, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    );

    const sparkleAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(sparkle, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(sparkle, {
          toValue: 0.3,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    );

    floatAnimation.start();
    sparkleAnimation.start();

    return () => {
      floatAnimation.stop();
      sparkleAnimation.stop();
    };
  }, [heroFloat, sparkle]);

  const sortedCapsules = [...capsules].sort((a, b) => {
    const dateA = getOpeningDate(a.openingDate)?.getTime() || 0;
    const dateB = getOpeningDate(b.openingDate)?.getTime() || 0;
    return dateA - dateB;
  });

  const lockedCount = capsules.filter((capsule) => {
    const result = getTimeRemaining(capsule.openingDate);
    return !result.ready && capsule.status?.toLowerCase() !== "opened";
  }).length;

  const readyCount = capsules.filter((capsule) => {
    return (
      getTimeRemaining(capsule.openingDate).ready &&
      capsule.status?.toLowerCase() !== "opened"
    );
  }).length;

  const nextCapsule = sortedCapsules.find((capsule) => {
    return (
      !getTimeRemaining(capsule.openingDate).ready &&
      capsule.status?.toLowerCase() !== "opened"
    );
  });

  const nextCountdown = nextCapsule
    ? getTimeRemaining(nextCapsule.openingDate)
    : null;

  const goToCreate = () => {
    router.push("/create-capsule");
  };

  const goToTemplates = () => {
    router.push("/templates");
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle={darkMode ? "light-content" : "dark-content"} />

      <GalaxyBackground darkMode={darkMode} />
      <ButterflyBuddy darkMode={darkMode} />

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {firstName} ✨</Text>
            <Text style={styles.headerSubtitle}>
              Your memories, your universe.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.notificationButton}
            onPress={() =>
              Alert.alert(
                "Notifications",
                "Your capsule reminders and updates will appear here."
              )
            }
          >
            <Ionicons
              name="notifications-outline"
              size={23}
              color={colors.white}
            />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>

        {/* HERO */}
        <LinearGradient
          colors={
            darkMode
              ? ["#211B4B", "#171638", "#111A38"]
              : ["#FFFFFF", "#F0EBFF", "#E6DEFF"]
          }
          style={styles.heroCard}
        >
          <View style={styles.heroTextArea}>
            <View style={styles.heroLabel}>
              <Ionicons name="sparkles" size={13} color={colors.gold} />
              <Text style={styles.heroLabelText}>YOUR TIME UNIVERSE</Text>
            </View>

            <Text style={styles.heroTitle}>
              Every moment has{"\n"}its own little magic.
            </Text>

            <Text style={styles.heroDescription}>
              Keep today's memories safe for tomorrow.
            </Text>

            {nextCapsule ? (
              <View style={styles.heroCountdown}>
                <Ionicons
                  name="hourglass-outline"
                  size={19}
                  color={colors.gold}
                />
                <View>
                  <Text style={styles.heroCountdownTitle}>
                    {nextCountdown?.text}
                  </Text>
                  <Text style={styles.heroCountdownSubtitle}>
                    Until {nextCapsule.title} opens
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.heroCountdown}>
                <Ionicons
                  name="sparkles"
                  size={18}
                  color={colors.gold}
                />
                <View>
                  <Text style={styles.heroCountdownTitle}>
                    {capsules.length === 0
                      ? "Start your first capsule"
                      : "All caught up!"}
                  </Text>
                  <Text style={styles.heroCountdownSubtitle}>
                    Your memories are waiting
                  </Text>
                </View>
              </View>
            )}
          </View>

          <Animated.View
            style={[
              styles.hourglassDecoration,
              { transform: [{ translateY: heroFloat }] },
            ]}
          >
            <View style={styles.hourglassCircle}>
              <Ionicons
                name="hourglass"
                size={66}
                color={colors.lavender}
              />
            </View>

            <Animated.Text
              style={[styles.heroSparkleOne, { opacity: sparkle }]}
            >
              ✦
            </Animated.Text>

            <Animated.Text
              style={[styles.heroSparkleTwo, { opacity: sparkle }]}
            >
              ✧
            </Animated.Text>

            <View style={styles.floatingTimeBubble}>
              <Text style={styles.floatingTimeText}>TIME</Text>
              <Text style={styles.floatingTimeEmoji}>✨</Text>
            </View>
          </Animated.View>
        </LinearGradient>

        {/* STATISTICS */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{capsules.length}</Text>
            <Text style={styles.statLabel}>My Capsules</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: colors.gold }]}>
              {lockedCount}
            </Text>
            <Text style={styles.statLabel}>Locked</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: colors.green }]}>
              {readyCount}
            </Text>
            <Text style={styles.statLabel}>Ready</Text>
          </View>
        </View>

        {/* ACTION BUTTONS */}
        <View style={styles.actionButtonsRow}>
          <TouchableOpacity
            style={styles.createAction}
            onPress={goToCreate}
            activeOpacity={0.85}
          >
            <View style={styles.actionIconCircle}>
              <Ionicons name="add" size={23} color="#17142B" />
            </View>
            <Text style={styles.actionTitle}>Create Capsule</Text>
            <Text style={styles.actionSubtitle}>Save a memory</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.exploreAction}
            onPress={goToTemplates}
            activeOpacity={0.85}
          >
            <View style={styles.exploreIconCircle}>
              <Ionicons
                name="planet-outline"
                size={22}
                color={colors.gold}
              />
            </View>
            <Text style={styles.exploreTitle}>Explore Templates</Text>
            <Text style={styles.exploreSubtitle}>Find inspiration</Text>
          </TouchableOpacity>
        </View>

        {/* MY CAPSULES */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>My Capsules</Text>
            <Text style={styles.sectionSubtitle}>
              Little memories waiting in time
            </Text>
          </View>

          <TouchableOpacity onPress={() => router.push("/my-capsules")}>
            <Text style={styles.seeAll}>See all →</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.emptyState}>
            <Ionicons
              name="hourglass-outline"
              size={32}
              color={colors.lavender}
            />
            <Text style={styles.emptyTitle}>Loading your memories...</Text>
          </View>
        ) : sortedCapsules.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="archive-outline"
                size={34}
                color={colors.lavender}
              />
            </View>

            <Text style={styles.emptyTitle}>
              Your universe is waiting!
            </Text>

            <Text style={styles.emptyDescription}>
              You haven't created any capsules yet. Save your first special
              moment and let it travel through time.
            </Text>

            <TouchableOpacity
              style={styles.emptyButton}
              onPress={goToCreate}
            >
              <Ionicons name="add" size={19} color="#17142B" />
              <Text style={styles.emptyButtonText}>
                Create your first capsule
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.capsuleList}>
            {sortedCapsules.map((capsule, index) => (
              <CapsuleCard
                key={capsule.id}
                capsule={capsule}
                index={index}
                now={Date.now()}
                styles={styles}
                colors={colors}
              />
            ))}
          </View>
        )}

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={styles.footerStars}>✦ ✧ ✦</Text>
          <Text style={styles.footerText}>
            Every memory deserves a moment in time.
          </Text>
        </View>
      </Animated.ScrollView>

      <ScrollSparkle scrollY={scrollY} darkMode={darkMode} />

      {/* BOTTOM NAVIGATION */}
      <View style={styles.bottomNavigation}>
        <AnimatedNavItem
          icon="home"
          label="Home"
          color={colors.lavender}
          textStyle={styles.activeNavText}
          styles={styles}
          onPress={() => router.replace("/home")}
        />

        <AnimatedNavItem
          icon="file-tray-stacked-outline"
          label="Capsules"
          color={colors.muted}
          textStyle={styles.navText}
          styles={styles}
          onPress={() => router.push("/my-capsules")}
        />

        <AnimatedAddNavButton
          styles={styles}
          onPress={goToCreate}
        />

        <AnimatedNavItem
          icon="images-outline"
          label="Gallery"
          color={colors.muted}
          textStyle={styles.navText}
          styles={styles}
          onPress={() => router.push("/gallery")}
        />

        <AnimatedNavItem
          icon="person-circle-outline"
          label="Profile"
          color={colors.muted}
          textStyle={styles.navText}
          styles={styles}
          onPress={() => router.push("/profile")}
        />
      </View>
    </View>
  );
}

// --------------------------------------------------
// DYNAMIC HOME STYLES
// --------------------------------------------------

function createStyles(colors: HomeColors, darkMode: boolean) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      position: "relative",
      backgroundColor: colors.background,
    },

    scrollContent: {
      paddingHorizontal: 19,
      paddingTop: 20,
      paddingBottom: 30,
    },

    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 23,
    },

    greeting: {
      color: colors.white,
      fontSize: 25,
      fontWeight: "bold",
    },

    headerSubtitle: {
      color: colors.muted,
      fontSize: 12,
      marginTop: 5,
    },

    notificationButton: {
      width: 46,
      height: 46,
      borderRadius: 16,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },

    notificationDot: {
      position: "absolute",
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.pink,
      top: 9,
      right: 10,
    },

    heroCard: {
      borderRadius: 25,
      borderWidth: 1,
      borderColor: darkMode ? "#514579" : "#D5C9EF",
      padding: 19,
      minHeight: 230,
      marginBottom: 17,
      overflow: "hidden",
      flexDirection: "row",
    },

    heroTextArea: {
      flex: 1,
      zIndex: 2,
    },

    heroLabel: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },

    heroLabelText: {
      color: colors.lavender,
      fontSize: 10,
      fontWeight: "bold",
      letterSpacing: 1.4,
    },

    heroTitle: {
      color: darkMode ? "#FFFFFF" : "#29213F",
      fontSize: 21,
      lineHeight: 29,
      fontWeight: "bold",
      marginTop: 17,
    },

    heroDescription: {
      color: darkMode ? "#B8B7D4" : "#746B89",
      fontSize: 11,
      lineHeight: 17,
      marginTop: 8,
      maxWidth: 205,
    },

    heroCountdown: {
      flexDirection: "row",
      alignItems: "center",
      gap: 9,
      backgroundColor: darkMode ? "#29264B" : "#FFFFFF",
      borderWidth: 1,
      borderColor: darkMode ? "#50466F" : "#DCD1F1",
      borderRadius: 13,
      paddingHorizontal: 11,
      paddingVertical: 9,
      alignSelf: "flex-start",
      marginTop: 16,
    },

    heroCountdownTitle: {
      color: colors.gold,
      fontSize: 13,
      fontWeight: "bold",
    },

    heroCountdownSubtitle: {
      color: colors.muted,
      fontSize: 9,
      marginTop: 3,
    },

    hourglassDecoration: {
      width: 100,
      alignItems: "center",
      justifyContent: "center",
      marginLeft: -7,
    },

    hourglassCircle: {
      width: 95,
      height: 95,
      borderRadius: 48,
      backgroundColor: darkMode ? "#B8A9FF18" : "#B8A9FF35",
      borderWidth: 1,
      borderColor: darkMode ? "#B8A9FF45" : "#B8A9FF80",
      alignItems: "center",
      justifyContent: "center",
    },

    heroSparkleOne: {
      position: "absolute",
      top: 10,
      right: 1,
      color: colors.gold,
      fontSize: 22,
    },

    heroSparkleTwo: {
      position: "absolute",
      bottom: 12,
      left: 0,
      color: colors.lavender,
      fontSize: 20,
    },

    floatingTimeBubble: {
      position: "absolute",
      right: -2,
      bottom: 14,
      backgroundColor: darkMode ? "#322B59" : "#FFFFFF",
      borderWidth: 1,
      borderColor: darkMode ? "#75649E" : "#D5C9EF",
      borderRadius: 12,
      paddingHorizontal: 9,
      paddingVertical: 6,
      alignItems: "center",
    },

    floatingTimeText: {
      color: colors.white,
      fontSize: 8,
      fontWeight: "bold",
      letterSpacing: 1,
    },

    floatingTimeEmoji: {
      fontSize: 12,
      marginTop: 2,
    },

    statsRow: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 17,
      paddingVertical: 14,
      marginBottom: 21,
    },

    statItem: {
      flex: 1,
      alignItems: "center",
    },

    statNumber: {
      color: colors.lavender,
      fontSize: 21,
      fontWeight: "bold",
    },

    statLabel: {
      color: colors.muted,
      fontSize: 10,
      marginTop: 4,
    },

    statDivider: {
      height: 32,
      width: 1,
      backgroundColor: colors.border,
    },

    actionButtonsRow: {
      flexDirection: "row",
      gap: 12,
      marginBottom: 29,
    },

    createAction: {
      flex: 1,
      backgroundColor: colors.lavender,
      borderRadius: 18,
      padding: 14,
      minHeight: 112,
    },

    exploreAction: {
      flex: 1,
      backgroundColor: darkMode ? "#202044" : "#FFFFFF",
      borderWidth: 1,
      borderColor: darkMode ? "#7565A5" : "#D5C9EF",
      borderRadius: 18,
      padding: 14,
      minHeight: 112,
    },

    actionIconCircle: {
      width: 34,
      height: 34,
      borderRadius: 12,
      backgroundColor: "#FFFFFF",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 10,
    },

    exploreIconCircle: {
      width: 34,
      height: 34,
      borderRadius: 12,
      backgroundColor: darkMode ? "#3A315D" : "#F0EBFF",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 10,
    },

    actionTitle: {
      color: "#FFFFFF",
      fontSize: 12,
      fontWeight: "bold",
    },

    actionSubtitle: {
      color: "#FFFFFF",
      fontSize: 10,
      marginTop: 4,
      opacity: 0.85,
    },

    exploreTitle: {
      color: colors.white,
      fontSize: 12,
      fontWeight: "bold",
    },

    exploreSubtitle: {
      color: colors.muted,
      fontSize: 10,
      marginTop: 4,
    },

    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 15,
    },

    sectionTitle: {
      color: colors.white,
      fontSize: 19,
      fontWeight: "bold",
    },

    sectionSubtitle: {
      color: colors.muted,
      fontSize: 10,
      marginTop: 5,
    },

    seeAll: {
      color: colors.lavender,
      fontSize: 11,
      fontWeight: "600",
    },

    capsuleList: {
      gap: 15,
    },

    capsuleCard: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 21,
      padding: 15,
      overflow: "hidden",
    },

    capsuleCardTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },

    tagRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 7,
      flex: 1,
    },

    categoryTag: {
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 7,
    },

    categoryTagText: {
      fontSize: 8,
      fontWeight: "bold",
      letterSpacing: 0.6,
    },

    statusTag: {
      backgroundColor: darkMode ? "#34304F" : "#EEE9F8",
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 7,
    },

    readyTag: {
      backgroundColor: darkMode ? "#1C493E" : "#DDF5E9",
    },

    openedTag: {
      backgroundColor: darkMode ? "#51402A" : "#F8EDD7",
    },

    statusTagText: {
      color: colors.lavender,
      fontSize: 8,
      fontWeight: "bold",
      letterSpacing: 0.5,
    },

    capsuleMainRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 14,
      minHeight: 100,
    },

    capsuleDetails: {
      flex: 1,
      paddingRight: 8,
    },

    capsuleTitle: {
      color: colors.white,
      fontSize: 16,
      fontWeight: "bold",
      marginBottom: 9,
    },

    openingDateRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
    },

    openingDateText: {
      color: colors.muted,
      fontSize: 10,
    },

    countdownRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginTop: 9,
    },

    countdownText: {
      color: colors.gold,
      fontSize: 12,
      fontWeight: "bold",
    },

    animalArea: {
      width: 105,
      height: 105,
      alignItems: "center",
      justifyContent: "center",
    },

    animalGlow: {
      position: "absolute",
      width: 85,
      height: 85,
      borderRadius: 45,
      backgroundColor: darkMode ? "#B8A9FF18" : "#B8A9FF30",
    },

    animalBody: {
      width: 68,
      height: 68,
      borderRadius: 35,
      borderWidth: 2,
      borderColor: "#FFFFFF80",
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
      marginTop: 5,
    },

    animalEyesRow: {
      flexDirection: "row",
      gap: 13,
      marginTop: 9,
    },

    animalEye: {
      width: 10,
      height: 12,
      borderRadius: 6,
      backgroundColor: "#FFFFFF",
      alignItems: "center",
      justifyContent: "center",
    },

    eyePupil: {
      width: 5,
      height: 7,
      borderRadius: 4,
      backgroundColor: "#24213A",
    },

    animalMouth: {
      width: 10,
      height: 6,
      borderRadius: 7,
      backgroundColor: "#4A263D",
      marginTop: 5,
    },

    owlEar: {
      position: "absolute",
      top: -5,
      width: 20,
      height: 22,
      backgroundColor: "#C8A8FF",
      borderWidth: 1,
      borderColor: "#FFFFFF80",
    },

    owlEarLeft: {
      left: 5,
      transform: [{ rotate: "-30deg" }],
      borderTopLeftRadius: 15,
    },

    owlEarRight: {
      right: 5,
      transform: [{ rotate: "30deg" }],
      borderTopRightRadius: 15,
    },

    owlMouth: {
      width: 9,
      height: 9,
      backgroundColor: "#F5B84D",
      marginTop: 4,
    },

    rabbitEarLeft: {
      position: "absolute",
      top: -24,
      left: 12,
      width: 15,
      height: 34,
      borderRadius: 15,
      backgroundColor: "#F4B9D7",
      borderWidth: 1,
      borderColor: "#FFFFFF80",
      transform: [{ rotate: "-15deg" }],
    },

    rabbitEarRight: {
      position: "absolute",
      top: -24,
      right: 12,
      width: 15,
      height: 34,
      borderRadius: 15,
      backgroundColor: "#F4B9D7",
      borderWidth: 1,
      borderColor: "#FFFFFF80",
      transform: [{ rotate: "15deg" }],
    },

    rabbitNose: {
      width: 7,
      height: 6,
      borderRadius: 5,
      backgroundColor: "#D875A5",
      marginTop: 3,
    },

    catEar: {
      position: "absolute",
      top: -8,
      width: 24,
      height: 25,
      backgroundColor: "#F5D58B",
      borderWidth: 1,
      borderColor: "#FFFFFF80",
    },

    catEarLeft: {
      left: 1,
      transform: [{ rotate: "-30deg" }],
      borderTopLeftRadius: 5,
    },

    catEarRight: {
      right: 1,
      transform: [{ rotate: "30deg" }],
      borderTopRightRadius: 5,
    },

    catNose: {
      width: 7,
      height: 6,
      backgroundColor: "#B36B72",
      borderRadius: 5,
      marginTop: 3,
    },

    foxEar: {
      position: "absolute",
      top: -11,
      width: 25,
      height: 30,
      backgroundColor: "#F2A77E",
      borderWidth: 1,
      borderColor: "#FFFFFF80",
    },

    foxEarLeft: {
      left: 2,
      transform: [{ rotate: "-20deg" }],
      borderTopLeftRadius: 12,
    },

    foxEarRight: {
      right: 2,
      transform: [{ rotate: "20deg" }],
      borderTopRightRadius: 12,
    },

    foxNose: {
      width: 7,
      height: 7,
      borderRadius: 5,
      backgroundColor: "#49313A",
      marginTop: 3,
    },

    animalCheekLeft: {
      position: "absolute",
      width: 8,
      height: 5,
      borderRadius: 5,
      backgroundColor: "#F28EAE",
      left: 8,
      top: 38,
    },

    animalCheekRight: {
      position: "absolute",
      width: 8,
      height: 5,
      borderRadius: 5,
      backgroundColor: "#F28EAE",
      right: 8,
      top: 38,
    },

    animalName: {
      color: colors.muted,
      fontSize: 9,
      marginTop: 4,
      fontWeight: "600",
    },

    speechBubble: {
      backgroundColor: darkMode ? "#29264B" : "#F0EBFF",
      borderWidth: 1,
      borderColor: darkMode ? "#514579" : "#DCD1F1",
      borderRadius: 13,
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginTop: 9,
      position: "relative",
    },

    speechBubbleTail: {
      position: "absolute",
      top: -6,
      right: 40,
      width: 11,
      height: 11,
      backgroundColor: darkMode ? "#29264B" : "#F0EBFF",
      borderLeftWidth: 1,
      borderTopWidth: 1,
      borderColor: darkMode ? "#514579" : "#DCD1F1",
      transform: [{ rotate: "45deg" }],
    },

    speechText: {
      color: colors.white,
      fontSize: 10,
      lineHeight: 16,
    },

    cardBottom: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 12,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },

    cardBottomText: {
      color: colors.muted,
      fontSize: 9,
    },

    emptyState: {
      alignItems: "center",
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 20,
      padding: 24,
      marginTop: 3,
    },

    emptyIcon: {
      width: 65,
      height: 65,
      borderRadius: 33,
      backgroundColor: darkMode ? "#29264B" : "#F0EBFF",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 14,
    },

    emptyTitle: {
      color: colors.white,
      fontSize: 15,
      fontWeight: "bold",
      textAlign: "center",
      marginTop: 8,
    },

    emptyDescription: {
      color: colors.muted,
      fontSize: 11,
      lineHeight: 18,
      textAlign: "center",
      marginTop: 8,
    },

    emptyButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      backgroundColor: colors.lavender,
      paddingHorizontal: 16,
      paddingVertical: 11,
      borderRadius: 12,
      marginTop: 17,
    },

    emptyButtonText: {
      color: darkMode ? "#17142B" : "#FFFFFF",
      fontSize: 11,
      fontWeight: "bold",
    },

    footer: {
      alignItems: "center",
      marginTop: 28,
      marginBottom: 8,
    },

    footerStars: {
      color: colors.gold,
      fontSize: 17,
      letterSpacing: 5,
    },

    footerText: {
      color: colors.muted,
      fontSize: 10,
      marginTop: 8,
    },

    bottomNavigation: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-around",
      backgroundColor: colors.bottomNav,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: 10,
      paddingBottom: 14,
      paddingHorizontal: 7,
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
      marginTop: -22,
      borderWidth: 4,
      borderColor: colors.background,
    },
  });
}