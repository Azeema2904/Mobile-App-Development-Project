
import React, {
  useState,
  useCallback,
  useRef,
  useEffect,
  useMemo,
} from "react";

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  RefreshControl,
  Animated,
  Easing,
  Modal,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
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

type DemoPhase =
  | "closed"
  | "stars"
  | "box"
  | "sleepy"
  | "blow"
  | "shine"
  | "opened";

const filters = ["All", "Locked", "Ready to Open", "Opened"];

const sortOptions = [
  "Opening Date – Earliest First",
  "Opening Date – Latest First",
  "Recently Created",
  "Oldest Created",
  "Name A–Z",
  "Name Z–A",
];

const STAR_COUNT = 7;
const WAVE_STEPS = 12;

const starConfigs = Array.from({ length: STAR_COUNT }).map((_, i) => {
  const fromLeft = i % 2 === 0;
  const startX = fromLeft ? -150 : 150;
  const startY = -150 + (i % 4) * 25;
  const amplitude = 22 + (i % 3) * 8;
  const waves = 2 + (i % 2);

  const inputRange: number[] = [];
  const xOut: number[] = [];
  const yOut: number[] = [];

  for (let s = 0; s <= WAVE_STEPS; s++) {
    const t = s / WAVE_STEPS;
    inputRange.push(t);
    xOut.push(
      startX * (1 - t) +
        Math.sin(t * Math.PI * 2 * waves) * amplitude * (1 - t)
    );
    yOut.push(
      startY * (1 - t) +
        Math.cos(t * Math.PI * 2 * waves) * amplitude * 0.6 * (1 - t) +
        20 * t
    );
  }

  return {
    inputRange,
    xOut,
    yOut,
    glyph: ["✦", "✧", "⭐", "✨"][i % 4],
    size: 18 + (i % 3) * 6,
  };
});

const twinkleConfigs = [
  { x: 30, y: 240, size: 22, glyph: "✦" },
  { x: 265, y: 250, size: 26, glyph: "✧" },
  { x: 55, y: 140, size: 18, glyph: "✨" },
  { x: 250, y: 120, size: 24, glyph: "✦" },
  { x: 95, y: 55, size: 20, glyph: "✧" },
  { x: 215, y: 50, size: 22, glyph: "✨" },
  { x: 18, y: 330, size: 18, glyph: "✧" },
  { x: 275, y: 335, size: 20, glyph: "✦" },
];

const GLITTER_COUNT = 14;

const glitterConfigs = Array.from({ length: GLITTER_COUNT }).map((_, i) => {
  const angle = (i / GLITTER_COUNT) * Math.PI * 2;
  const dist = 90 + (i % 4) * 22;

  return {
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist * 0.9 - 20,
    size: 14 + (i % 3) * 7,
    glyph: ["✦", "✧", "⭐", "✨"][i % 4],
    rot: i % 2 ? "180deg" : "-180deg",
  };
});
function CapsuleBackgroundAnimation() {
  const circlePulse = useRef(new Animated.Value(0)).current;
  const boxFloat = useRef(new Animated.Value(0)).current;
  const trailProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const circleLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(circlePulse, {
          toValue: 1,
          duration: 2400,
          useNativeDriver: false,
        }),
        Animated.timing(circlePulse, {
          toValue: 0,
          duration: 2400,
          useNativeDriver: false,
        }),
      ])
    );

    const boxLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(boxFloat, {
          toValue: 1,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
        Animated.timing(boxFloat, {
          toValue: 0,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
      ])
    );

    const trailLoop = Animated.loop(
      Animated.timing(trailProgress, {
        toValue: 1,
        duration: 4200,
        easing: Easing.linear,
        useNativeDriver: false,
      })
    );

    circleLoop.start();
    boxLoop.start();
    trailLoop.start();

    return () => {
      circleLoop.stop();
      boxLoop.stop();
      trailLoop.stop();
      circlePulse.stopAnimation();
      boxFloat.stopAnimation();
      trailProgress.stopAnimation();
    };
  }, [circlePulse, boxFloat, trailProgress]);

  const circleScale = circlePulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1.08],
  });

  const circleOpacity = circlePulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.12, 0.28],
  });

  const boxY = boxFloat.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -18],
  });

  const boxRotate = boxFloat.interpolate({
    inputRange: [0, 1],
    outputRange: ["-7deg", "7deg"],
  });

  const trailX = trailProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [-115, 115],
  });

  const trailY = trailProgress.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [25, -20, -35, -10, 25],
  });

  const trailOpacity = trailProgress.interpolate({
    inputRange: [0, 0.08, 0.82, 1],
    outputRange: [0, 0.9, 0.9, 0],
  });

  return (
    <View
      pointerEvents="none"
      style={backgroundAnimationStyles.container}
    >
      {/* Soft pulsing circle */}
      <Animated.View
        style={[
          backgroundAnimationStyles.circle,
          {
            opacity: circleOpacity,
            transform: [{ scale: circleScale }],
          },
        ]}
      />

      {/* Curved trail */}
      <View style={backgroundAnimationStyles.trail}>
        <View style={backgroundAnimationStyles.trailLine} />

        {[0, 1, 2, 3, 4, 5, 6].map((dot) => (
          <View
            key={`trail-dot-${dot}`}
            style={[
              backgroundAnimationStyles.trailDot,
              {
                left: dot * 32,
                top: dot % 2 === 0 ? 8 : 22,
                opacity: 0.25 + (dot % 3) * 0.18,
              },
            ]}
          />
        ))}

        <Animated.Text
          style={[
            backgroundAnimationStyles.movingStar,
            {
              opacity: trailOpacity,
              transform: [
                { translateX: trailX },
                { translateY: trailY },
              ],
            },
          ]}
        >
          ✦
        </Animated.Text>
      </View>

      {/* Floating gift box */}
      <Animated.View
        style={[
          backgroundAnimationStyles.giftBox,
          {
            transform: [
              { translateY: boxY },
              { rotate: boxRotate },
            ],
          },
        ]}
      >
        <Text style={backgroundAnimationStyles.giftRibbon}>✦</Text>
        <View style={backgroundAnimationStyles.giftLid} />
        <View style={backgroundAnimationStyles.giftBody}>
          <View style={backgroundAnimationStyles.giftVerticalRibbon} />
        </View>
      </Animated.View>

      {/* Small scattered stars */}
      <Text style={[backgroundAnimationStyles.star, { top: 120, left: 25 }]}>
        ✧
      </Text>
      <Text style={[backgroundAnimationStyles.star, { top: 285, right: 28 }]}>
        ✦
      </Text>
      <Text style={[backgroundAnimationStyles.starSmall, { top: 410, left: 42 }]}>
        ·
      </Text>
      <Text style={[backgroundAnimationStyles.starSmall, { top: 520, right: 55 }]}>
        ·
      </Text>
    </View>
  );
}

const backgroundAnimationStyles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
    zIndex: 0,
  },
  circle: {
    position: "absolute",
    width: 250,
    height: 250,
    borderRadius: 125,
    top: 220,
    right: -105,
    backgroundColor: "#A78BFA",
    borderWidth: 1,
    borderColor: "#C4B5FD",
  },
  trail: {
    position: "absolute",
    top: 360,
    left: "50%",
    width: 230,
    height: 80,
    marginLeft: -115,
  },
  trailLine: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 30,
    height: 1,
    backgroundColor: "#BCA7FF",
    opacity: 0.25,
    transform: [{ rotate: "-8deg" }],
  },
  trailDot: {
    position: "absolute",
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#E9D5FF",
  },
  movingStar: {
    position: "absolute",
    top: 18,
    left: 100,
    color: "#F4D58D",
    fontSize: 22,
    textShadowColor: "#F4D58D",
    textShadowRadius: 8,
  },
  giftBox: {
    position: "absolute",
    top: 475,
    left: 28,
    width: 52,
    height: 58,
    alignItems: "center",
    opacity: 0.48,
  },
  giftLid: {
    width: 54,
    height: 13,
    borderRadius: 4,
    backgroundColor: "#A78BFA",
    borderWidth: 1,
    borderColor: "#D8B4FE",
  },
  giftBody: {
    width: 44,
    height: 39,
    backgroundColor: "#6D4DB5",
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
    borderWidth: 1,
    borderColor: "#BCA7FF",
    alignItems: "center",
  },
  giftVerticalRibbon: {
    width: 9,
    height: "100%",
    backgroundColor: "#F4D58D",
    opacity: 0.9,
  },
  giftRibbon: {
    position: "absolute",
    top: -15,
    zIndex: 2,
    color: "#F4D58D",
    fontSize: 18,
  },
  star: {
    position: "absolute",
    color: "#D8B4FE",
    fontSize: 23,
    opacity: 0.45,
  },
  starSmall: {
    position: "absolute",
    color: "#F4D58D",
    fontSize: 32,
    opacity: 0.5,
  },
});

export default function MyCapsules() {
  const router = useRouter();

  // SHARED DARK/LIGHT THEME
  const { colors, darkMode } = useTheme();

  const theme = useMemo(
    () => ({
      background: darkMode ? "#080B24" : "#F5F1FF",
      backgroundMiddle: darkMode ? "#17113D" : "#EEE7FF",
      card: darkMode ? "#211B49" : "#FFFFFF",
      cardSecondary: darkMode ? "#11152E" : "#F0EBFF",
      input: colors.input,
      border: colors.border,
      text: colors.white,
      secondaryText: colors.muted,
      lavender: colors.lavender,
      iconBackground: colors.cardLight,
      button: darkMode ? "#8060BD" : "#8065B5",
      modalBackground: darkMode ? "#080B24" : "#F5F1FF",
    }),
    [colors, darkMode]
  );

  const styles = useMemo(() => createStyles(theme), [theme]);

  const [capsules, setCapsules] = useState<Capsule[]>([]);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [sortBy, setSortBy] = useState(sortOptions[0]);
  const [showSort, setShowSort] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [showDemo, setShowDemo] = useState(false);
  const [demoPhase, setDemoPhase] = useState<DemoPhase>("closed");

  // DEMO ANIMATIONS
  const starProgress = useRef(
    starConfigs.map(() => new Animated.Value(0))
  ).current;

  const boxScale = useRef(new Animated.Value(0)).current;
  const boxPulse = useRef(new Animated.Value(0)).current;
  const boxShake = useRef(new Animated.Value(0)).current;
  const boxOpacity = useRef(new Animated.Value(1)).current;

  const cartoonY = useRef(new Animated.Value(110)).current;
  const cartoonScale = useRef(new Animated.Value(1)).current;
  const cartoonTilt = useRef(new Animated.Value(0)).current;
  const mouthScale = useRef(new Animated.Value(1)).current;
  const bubbleOpacity = useRef(new Animated.Value(0)).current;
  const zzzFloat = useRef(new Animated.Value(0)).current;

  const puffs = useRef(
    [0, 1, 2].map(() => new Animated.Value(0))
  ).current;

  const sparkleScale = useRef(new Animated.Value(0)).current;
  const sparkleSpin = useRef(new Animated.Value(0)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;
  const capsuleShow = useRef(new Animated.Value(0)).current;
  const capsuleOpen = useRef(new Animated.Value(0)).current;
  const burstScale = useRef(new Animated.Value(0)).current;

  const lidOpen = useRef(new Animated.Value(0)).current;
  const shineSweep = useRef(new Animated.Value(0)).current;

  const twinkles = useRef(
    twinkleConfigs.map(() => new Animated.Value(0))
  ).current;

  const glitter = useRef(
    glitterConfigs.map(() => new Animated.Value(0))
  ).current;

  const ambientLoops = useRef<Animated.CompositeAnimation[]>([]);
  const loops = useRef<Animated.CompositeAnimation[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // LOAD CAPSULES
  const loadCapsules = async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      setCapsules(saved ? JSON.parse(saved) : []);
    } catch (error) {
      console.log("Error loading capsules:", error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadCapsules();
    }, [])
  );

  // CAPSULE STATUS
  const getStatus = (capsule: Capsule) => {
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

    return openingDay <= todayDay ? "Ready to Open" : "Locked";
  };

  // FILTER AND SORT
  const filteredCapsules = capsules
    .filter((capsule) => {
      const name = capsule.title || capsule.name || "";
      return name.toLowerCase().includes(search.toLowerCase());
    })
    .filter((capsule) => {
      return (
        activeFilter === "All" ||
        getStatus(capsule) === activeFilter
      );
    })
    .sort((a, b) => {
      const dateA = new Date(
        a.openingDate || a.openDate || 0
      ).getTime();

      const dateB = new Date(
        b.openingDate || b.openDate || 0
      ).getTime();

      const createdA = new Date(a.createdAt || 0).getTime();
      const createdB = new Date(b.createdAt || 0).getTime();

      const nameA = (a.title || a.name || "").toLowerCase();
      const nameB = (b.title || b.name || "").toLowerCase();

      switch (sortBy) {
        case "Opening Date – Earliest First":
          return dateA - dateB;
        case "Opening Date – Latest First":
          return dateB - dateA;
        case "Recently Created":
          return createdB - createdA;
        case "Oldest Created":
          return createdA - createdB;
        case "Name A–Z":
          return nameA.localeCompare(nameB);
        case "Name Z–A":
          return nameB.localeCompare(nameA);
        default:
          return 0;
      }
    });

  // DATE FORMAT
  const formatDate = (date?: string) => {
    if (!date) return "Date not set";

    const parsed = new Date(date);

    if (isNaN(parsed.getTime())) return "Date not set";

    return parsed.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // REFRESH
  const onRefresh = async () => {
    setRefreshing(true);
    await loadCapsules();
    setRefreshing(false);
  };

  // STATUS COLORS
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Ready to Open":
        return "#62E6B5";
      case "Opened":
        return "#C5A3FF";
      default:
        return "#F4C76B";
    }
  };

  // STOP ANIMATIONS
  const stopDemoAnimations = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];

    loops.current.forEach((loop) => loop.stop());
    loops.current = [];

    ambientLoops.current.forEach((loop) => loop.stop());
    ambientLoops.current = [];

    twinkles.forEach((v) => v.stopAnimation());
    glitter.forEach((v) => v.stopAnimation());
    starProgress.forEach((v) => v.stopAnimation());

    [
      boxScale,
      boxPulse,
      boxShake,
      boxOpacity,
      cartoonY,
      cartoonScale,
      cartoonTilt,
      mouthScale,
      bubbleOpacity,
      zzzFloat,
      sparkleScale,
      sparkleSpin,
      glowOpacity,
      capsuleShow,
      capsuleOpen,
      burstScale,
      lidOpen,
      shineSweep,
    ].forEach((v) => v.stopAnimation());

    puffs.forEach((v) => v.stopAnimation());
  };

  // RESET ANIMATIONS
  const resetDemoValues = () => {
    starProgress.forEach((v) => v.setValue(0));
    puffs.forEach((v) => v.setValue(0));

    boxScale.setValue(0);
    boxPulse.setValue(0);
    boxShake.setValue(0);
    boxOpacity.setValue(1);

    cartoonY.setValue(110);
    cartoonScale.setValue(1);
    cartoonTilt.setValue(0);
    mouthScale.setValue(1);
    bubbleOpacity.setValue(0);
    zzzFloat.setValue(0);

    sparkleScale.setValue(0);
    sparkleSpin.setValue(0);
    glowOpacity.setValue(0);
    capsuleShow.setValue(0);
    capsuleOpen.setValue(0);
    burstScale.setValue(0);

    lidOpen.setValue(0);
    shineSweep.setValue(0);

    twinkles.forEach((v) => v.setValue(0));
    glitter.forEach((v) => v.setValue(0));
  };

  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };

  // GLITTER
  const burstGlitter = () => {
    glitter.forEach((g, i) => {
      g.setValue(0);

      Animated.timing(g, {
        toValue: 1,
        duration: 1100,
        delay: i * 35,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    });
  };

  // AMBIENT ANIMATION
  const startAmbient = () => {
    const shine = Animated.loop(
      Animated.sequence([
        Animated.timing(shineSweep, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.delay(1000),
        Animated.timing(shineSweep, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );

    ambientLoops.current.push(shine);
    shine.start();

    twinkles.forEach((t, i) => {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.delay(i * 260),
          Animated.timing(t, {
            toValue: 1,
            duration: 700,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(t, {
            toValue: 0,
            duration: 700,
            easing: Easing.in(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.delay(600),
        ])
      );

      ambientLoops.current.push(loop);
      loop.start();
    });
  };

  // START DEMO
  const startDemoCapsule = () => {
    stopDemoAnimations();
    resetDemoValues();

    setDemoPhase("stars");
    setShowDemo(true);

    startAmbient();

    Animated.spring(boxScale, {
      toValue: 1,
      friction: 5,
      tension: 45,
      useNativeDriver: true,
    }).start();

    starProgress.forEach((value, i) => {
      Animated.timing(value, {
        toValue: 1,
        duration: 2400,
        delay: 300 + i * 260,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }).start();
    });

    const lastStarDone =
      300 + (STAR_COUNT - 1) * 260 + 2400;

    later(() => {
      setDemoPhase("box");

      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(boxPulse, {
            toValue: 1,
            duration: 800,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(boxPulse, {
            toValue: 0,
            duration: 800,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      );

      loops.current.push(pulse);
      pulse.start();
    }, lastStarDone);
  };

  // BOX PRESS
  const onBoxPress = () => {
    if (demoPhase !== "box") return;

    loops.current.forEach((l) => l.stop());
    loops.current = [];

    boxPulse.setValue(0);

    Animated.sequence([
      Animated.timing(boxShake, {
        toValue: 1,
        duration: 70,
        useNativeDriver: true,
      }),
      Animated.timing(boxShake, {
        toValue: -1,
        duration: 70,
        useNativeDriver: true,
      }),
      Animated.timing(boxShake, {
        toValue: 1,
        duration: 70,
        useNativeDriver: true,
      }),
      Animated.timing(boxShake, {
        toValue: 0,
        duration: 70,
        useNativeDriver: true,
      }),
    ]).start();

    later(() => {
      setDemoPhase("sleepy");

      Animated.timing(lidOpen, {
        toValue: 1,
        duration: 650,
        easing: Easing.out(Easing.back(1.4)),
        useNativeDriver: true,
      }).start();

      burstGlitter();

      Animated.spring(cartoonY, {
        toValue: -95,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }).start();

      const sway = Animated.loop(
        Animated.sequence([
          Animated.timing(cartoonTilt, {
            toValue: 1,
            duration: 900,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(cartoonTilt, {
            toValue: -1,
            duration: 900,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      );

      loops.current.push(sway);
      sway.start();

      const zzz = Animated.loop(
        Animated.timing(zzzFloat, {
          toValue: 1,
          duration: 1600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        })
      );

      loops.current.push(zzz);
      zzz.start();

      Animated.sequence([
        Animated.timing(mouthScale, {
          toValue: 1.9,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(mouthScale, {
          toValue: 1.2,
          duration: 600,
          useNativeDriver: true,
        }),
      ]).start();

      later(() => {
        Animated.timing(bubbleOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }).start();
      }, 700);
    }, 350);

    // BLOW
    later(() => {
      setDemoPhase("blow");

      Animated.sequence([
        Animated.timing(mouthScale, {
          toValue: 0.7,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(mouthScale, {
          toValue: 1.1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]).start();

      puffs.forEach((p, i) => {
        p.setValue(0);

        Animated.timing(p, {
          toValue: 1,
          duration: 1100,
          delay: i * 280,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }).start();
      });
    }, 3900);

    // SHINE AND CAPSULE
    later(() => {
      setDemoPhase("shine");

      loops.current.forEach((l) => l.stop());
      loops.current = [];

      Animated.parallel([
        Animated.timing(cartoonScale, {
          toValue: 0,
          duration: 450,
          useNativeDriver: true,
        }),
        Animated.timing(bubbleOpacity, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(boxOpacity, {
          toValue: 0,
          duration: 450,
          useNativeDriver: true,
        }),
      ]).start();

      Animated.parallel([
        Animated.spring(sparkleScale, {
          toValue: 1,
          friction: 4,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(glowOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.loop(
          Animated.timing(sparkleSpin, {
            toValue: 1,
            duration: 2600,
            easing: Easing.linear,
            useNativeDriver: true,
          })
        ),
      ]).start();

      later(() => {
        Animated.spring(capsuleShow, {
          toValue: 1,
          friction: 6,
          tension: 40,
          useNativeDriver: true,
        }).start();
      }, 400);

      later(() => {
        burstGlitter();

        Animated.parallel([
          Animated.timing(capsuleOpen, {
            toValue: 1,
            duration: 900,
            easing: Easing.out(Easing.back(1.6)),
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.spring(burstScale, {
              toValue: 1.8,
              friction: 4,
              tension: 50,
              useNativeDriver: true,
            }),
            Animated.timing(burstScale, {
              toValue: 0,
              duration: 500,
              useNativeDriver: true,
            }),
          ]),
        ]).start();
      }, 1600);
    }, 5800);

    later(() => {
      sparkleSpin.stopAnimation();
      setDemoPhase("opened");
    }, 9000);
  };

  const closeDemo = () => {
    stopDemoAnimations();
    setShowDemo(false);
    setDemoPhase("closed");
  };

  useEffect(() => {
    return () => {
      timers.current.forEach(clearTimeout);
      loops.current.forEach((loop) => loop.stop());
      ambientLoops.current.forEach((loop) => loop.stop());
    };
  }, []);

  // INTERPOLATIONS
  const boxPulseScale = boxPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.1],
  });

  const boxShakeRotate = boxShake.interpolate({
    inputRange: [-1, 1],
    outputRange: ["-8deg", "8deg"],
  });

  const cartoonRotate = cartoonTilt.interpolate({
    inputRange: [-1, 1],
    outputRange: ["-7deg", "7deg"],
  });

  const zzzTranslate = zzzFloat.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -35],
  });

  const zzzOpacity = zzzFloat.interpolate({
    inputRange: [0, 0.2, 0.8, 1],
    outputRange: [0, 1, 1, 0],
  });

  const sparkleRotate = sparkleSpin.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const topHalfY = capsuleOpen.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -42],
  });

  const topHalfRotate = capsuleOpen.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "-28deg"],
  });

  const bottomHalfY = capsuleOpen.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 38],
  });

  const bottomHalfRotate = capsuleOpen.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "20deg"],
  });

  const lightBeamOpacity = capsuleOpen.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [0, 0.2, 1],
  });

  const lidY = lidOpen.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -90],
  });

  const lidRotate = lidOpen.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "-25deg"],
  });

  const lidOpacity = lidOpen.interpolate({
    inputRange: [0, 0.7, 1],
    outputRange: [1, 1, 0],
  });

  const shineX = shineSweep.interpolate({
    inputRange: [0, 1],
    outputRange: [-70, 150],
  });

  const boxGlowOpacity = boxPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.22, 0.55],
  });

  const headingFor = (phase: DemoPhase) => {
    switch (phase) {
      case "stars":
        return "Magic Is Gathering...";
      case "box":
        return "Tap the Box!";
      case "sleepy":
        return "Someone Is Waking Up...";
      case "blow":
        return "Whooosh!";
      case "shine":
        return "Here It Comes!";
      default:
        return "";
    }
  };

  const subtitleFor = (phase: DemoPhase) => {
    switch (phase) {
      case "stars":
        return "Little stars are floating to your capsule";
      case "box":
        return "Something is inside. Tap to wake it up";
      case "sleepy":
        return "Shhh, he's a little sleepy";
      case "blow":
        return "He's blowing the magic away";
      case "shine":
        return "Your capsule is opening";
      default:
        return "";
    }
  };

  const showCartoon =
    demoPhase === "sleepy" ||
    demoPhase === "blow" ||
    demoPhase === "shine";

  // REAL CAPSULE CARD
  const renderCapsule = (capsule: Capsule) => {
    const status = getStatus(capsule);
    const title = capsule.title || capsule.name || "Untitled Capsule";

    return (
      <TouchableOpacity
        key={capsule.id}
        activeOpacity={0.85}
        style={styles.card}
        onPress={() =>
          router.push({
            pathname: "/capsule-details",
            params: { id: capsule.id },
          })
        }
      >
        <LinearGradient
          colors={[theme.card, theme.cardSecondary]}
          style={styles.cardGradient}
        >
          <View style={styles.cardTop}>
            <View style={styles.iconCircle}>
              <Ionicons
                name="time-outline"
                size={25}
                color={theme.lavender}
              />
            </View>

            <View
              style={[
                styles.statusBadge,
                { borderColor: getStatusColor(status) },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: getStatusColor(status) },
                ]}
              />

              <Text
                style={[
                  styles.statusText,
                  { color: getStatusColor(status) },
                ]}
              >
                {status}
              </Text>
            </View>
          </View>

          <Text style={styles.cardTitle}>{title}</Text>

          <Text style={styles.category}>
            {capsule.category || "Personal"} Memories
          </Text>

          <View style={styles.cardDivider} />

          <View style={styles.dateRow}>
            <Ionicons
              name="calendar-outline"
              size={16}
              color={theme.secondaryText}
            />

            <Text style={styles.dateText}>
              Opens {formatDate(capsule.openingDate || capsule.openDate)}
            </Text>
          </View>

          {status === "Ready to Open" && (
            <Text style={styles.openText}>
              ✨ Your memories are ready!
            </Text>
          )}

          <View style={styles.cardArrow}>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={theme.lavender}
            />
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  return (
    <LinearGradient
      colors={[
        theme.background,
        theme.backgroundMiddle,
        theme.background,
      ]}
      style={styles.container}
    >
      <StatusBar
        barStyle={darkMode ? "light-content" : "dark-content"}
      />

      {/* MAGICAL DEMO MODAL */}
      <Modal
        visible={showDemo}
        transparent
        animationType="fade"
        onRequestClose={closeDemo}
      >
        <View style={styles.demoModal}>
          <LinearGradient
            colors={
              darkMode
                ? ["#080B24", "#24134D", "#090B20"]
                : ["#F5F1FF", "#E9DEFF", "#F9F7FF"]
            }
            style={styles.demoModalBackground}
          >
            <TouchableOpacity
              style={styles.demoClose}
              onPress={closeDemo}
            >
              <Ionicons
                name="close"
                size={25}
                color={darkMode ? "#FFFFFF" : "#302653"}
              />
            </TouchableOpacity>

            {demoPhase !== "opened" ? (
              <View style={styles.animationContent}>
                <Text style={styles.animationHeading}>
                  {headingFor(demoPhase)}
                </Text>

                <Text style={styles.animationSubtitle}>
                  {subtitleFor(demoPhase)}
                </Text>

                <View style={styles.animationStage}>
                  {/* WAVY STARS */}
                  {(demoPhase === "stars" || demoPhase === "box") &&
                    starConfigs.map((cfg, i) => (
                      <Animated.Text
                        key={i}
                        style={[
                          styles.waveStar,
                          {
                            fontSize: cfg.size,
                            opacity: starProgress[i].interpolate({
                              inputRange: [0, 0.08, 0.85, 1],
                              outputRange: [0, 1, 1, 0],
                            }),
                            transform: [
                              {
                                translateX: starProgress[i].interpolate({
                                  inputRange: cfg.inputRange,
                                  outputRange: cfg.xOut,
                                }),
                              },
                              {
                                translateY: starProgress[i].interpolate({
                                  inputRange: cfg.inputRange,
                                  outputRange: cfg.yOut,
                                }),
                              },
                              {
                                scale: starProgress[i].interpolate({
                                  inputRange: [0, 1],
                                  outputRange: [1.2, 0.5],
                                }),
                              },
                            ],
                          },
                        ]}
                      >
                        {cfg.glyph}
                      </Animated.Text>
                    ))}

                  {/* SLEEPY CARTOON */}
                  {showCartoon && (
                    <Animated.View
                      style={[
                        styles.cartoonWrap,
                        {
                          transform: [
                            { translateY: cartoonY },
                            { scale: cartoonScale },
                            { rotate: cartoonRotate },
                          ],
                        },
                      ]}
                    >
                      <Animated.Text
                        style={[
                          styles.zzz,
                          {
                            opacity: zzzOpacity,
                            transform: [{ translateY: zzzTranslate }],
                          },
                        ]}
                      >
                        💤
                      </Animated.Text>

                      <View style={styles.capTop} />
                      <View style={styles.capPom} />
                      <View style={styles.capBand} />

                      <View style={styles.face}>
                        <View style={styles.eyesRow}>
                          <View style={styles.sleepyEye} />
                          <View style={styles.sleepyEye} />
                        </View>

                        <View style={styles.cheeksRow}>
                          <View style={styles.cheek} />

                          <Animated.View
                            style={[
                              styles.mouth,
                              { transform: [{ scale: mouthScale }] },
                            ]}
                          />

                          <View style={styles.cheek} />
                        </View>
                      </View>

                      {demoPhase === "blow" &&
                        puffs.map((p, i) => (
                          <Animated.Text
                            key={i}
                            style={[
                              styles.puff,
                              {
                                opacity: p.interpolate({
                                  inputRange: [0, 0.2, 1],
                                  outputRange: [0, 1, 0],
                                }),
                                transform: [
                                  {
                                    translateX: p.interpolate({
                                      inputRange: [0, 1],
                                      outputRange: [0, 90],
                                    }),
                                  },
                                  {
                                    translateY: p.interpolate({
                                      inputRange: [0, 1],
                                      outputRange: [0, -10 - i * 8],
                                    }),
                                  },
                                  {
                                    scale: p.interpolate({
                                      inputRange: [0, 1],
                                      outputRange: [0.5, 1.4],
                                    }),
                                  },
                                ],
                              },
                            ]}
                          >
                            💨
                          </Animated.Text>
                        ))}
                    </Animated.View>
                  )}

                  {/* SPEECH BUBBLE */}
                  {(demoPhase === "sleepy" || demoPhase === "blow") && (
                    <Animated.View
                      style={[
                        styles.bubble,
                        { opacity: bubbleOpacity },
                      ]}
                    >
                      <Text style={styles.bubbleText}>
                        {demoPhase === "sleepy"
                          ? "Yaaawn... 🥱 It's time to open!"
                          : "Fine... let me help! 💨"}
                      </Text>
                      <View style={styles.bubbleTail} />
                    </Animated.View>
                  )}

                  {/* GIFT BOX */}
                  <Animated.View
                    style={[
                      styles.boxWrap,
                      {
                        opacity: boxOpacity,
                        transform: [
                          {
                            scale: Animated.multiply(
                              boxScale,
                              boxPulseScale
                            ),
                          },
                          { rotate: boxShakeRotate },
                        ],
                      },
                    ]}
                  >
                    <Animated.View
                      pointerEvents="none"
                      style={[
                        styles.boxGlow,
                        { opacity: boxGlowOpacity },
                      ]}
                    />

                    <TouchableOpacity
                      activeOpacity={0.9}
                      disabled={demoPhase !== "box"}
                      onPress={onBoxPress}
                    >
                      <View style={styles.boxStack}>
                        <Animated.View
                          style={[
                            styles.boxLid,
                            {
                              opacity: lidOpacity,
                              transform: [
                                { translateY: lidY },
                                { rotate: lidRotate },
                              ],
                            },
                          ]}
                        >
                          <View style={styles.lidRibbon} />
                          <View style={styles.bowLeft} />
                          <View style={styles.bowRight} />
                          <View style={styles.bowKnot} />
                        </Animated.View>

                        <View style={styles.boxBody}>
                          <LinearGradient
                            colors={["#A67BFF", "#6A45C9", "#4A2F99"]}
                            style={StyleSheet.absoluteFill}
                          />

                          <View style={styles.bodyRibbon} />
                          <Text style={styles.bodyStar}>✦</Text>

                          <Text
                            style={[
                              styles.bodyStar,
                              styles.bodyStarRight,
                            ]}
                          >
                            ✧
                          </Text>

                          <Animated.View
                            style={[
                              styles.shineSweep,
                              {
                                transform: [
                                  { translateX: shineX },
                                  { rotate: "20deg" },
                                ],
                              },
                            ]}
                          />
                        </View>
                      </View>
                    </TouchableOpacity>
                  </Animated.View>

                  {/* TWINKLING STARS */}
                  {twinkleConfigs.map((cfg, i) => (
                    <Animated.Text
                      key={`tw-${i}`}
                      pointerEvents="none"
                      style={[
                        styles.twinkle,
                        {
                          left: cfg.x,
                          top: cfg.y,
                          fontSize: cfg.size,
                          opacity: twinkles[i],
                          transform: [
                            {
                              scale: twinkles[i].interpolate({
                                inputRange: [0, 1],
                                outputRange: [0.3, 1.3],
                              }),
                            },
                            {
                              rotate: twinkles[i].interpolate({
                                inputRange: [0, 1],
                                outputRange: ["0deg", "90deg"],
                              }),
                            },
                          ],
                        },
                      ]}
                    >
                      {cfg.glyph}
                    </Animated.Text>
                  ))}

                  {/* GLITTER */}
                  {(demoPhase === "sleepy" ||
                    demoPhase === "blow" ||
                    demoPhase === "shine") && (
                    <View
                      pointerEvents="none"
                      style={[
                        styles.glitterOrigin,
                        { bottom: demoPhase === "shine" ? 190 : 160 },
                      ]}
                    >
                      {glitterConfigs.map((g, i) => (
                        <Animated.Text
                          key={`gl-${i}`}
                          style={[
                            styles.glitter,
                            {
                              fontSize: g.size,
                              opacity: glitter[i].interpolate({
                                inputRange: [0, 0.15, 0.8, 1],
                                outputRange: [0, 1, 1, 0],
                              }),
                              transform: [
                                {
                                  translateX: glitter[i].interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [0, g.x],
                                  }),
                                },
                                {
                                  translateY: glitter[i].interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [0, g.y],
                                  }),
                                },
                                {
                                  scale: glitter[i].interpolate({
                                    inputRange: [0, 0.3, 1],
                                    outputRange: [0.2, 1.2, 0.4],
                                  }),
                                },
                                {
                                  rotate: glitter[i].interpolate({
                                    inputRange: [0, 1],
                                    outputRange: ["0deg", g.rot],
                                  }),
                                },
                              ],
                            },
                          ]}
                        >
                          {g.glyph}
                        </Animated.Text>
                      ))}
                    </View>
                  )}

                  {/* OPENING CAPSULE */}
                  {demoPhase === "shine" && (
                    <>
                      <Animated.View
                        style={[
                          styles.glow,
                          { opacity: glowOpacity },
                        ]}
                      />

                      <Animated.Text
                        style={[
                          styles.bigSparkle,
                          {
                            transform: [
                              { scale: sparkleScale },
                              { rotate: sparkleRotate },
                            ],
                          },
                        ]}
                      >
                        ✨
                      </Animated.Text>

                      <Animated.View
                        style={[
                          styles.capsuleWrap,
                          { transform: [{ scale: capsuleShow }] },
                        ]}
                      >
                        <Animated.View
                          style={[
                            styles.lightBeam,
                            { opacity: lightBeamOpacity },
                          ]}
                        />

                        <Animated.View
                          style={[
                            styles.capsuleTop,
                            {
                              transform: [
                                { translateY: topHalfY },
                                { rotate: topHalfRotate },
                              ],
                            },
                          ]}
                        />

                        <Animated.View
                          style={[
                            styles.capsuleBottom,
                            {
                              transform: [
                                { translateY: bottomHalfY },
                                { rotate: bottomHalfRotate },
                              ],
                            },
                          ]}
                        />
                      </Animated.View>

                      <Animated.Text
                        style={[
                          styles.burst,
                          { transform: [{ scale: burstScale }] },
                        ]}
                      >
                        🌟
                      </Animated.Text>
                    </>
                  )}
                </View>

                <Text style={styles.waitText}>
                  {demoPhase === "box"
                    ? "👆 Tap the gift box"
                    : "Please wait for the magic..."}
                </Text>
              </View>
            ) : (
              <ScrollView
                contentContainerStyle={styles.openedContent}
                showsVerticalScrollIndicator={false}
              >
                <Text style={styles.openedStars}>✨ 🌟 ✨</Text>

                <Text style={styles.openedHeading}>
                  Your Capsule Is Open!
                </Text>

                <Text style={styles.openedSubtitle}>
                  A little piece of the past, preserved forever.
                </Text>

                <View style={styles.memoryCard}>
                  <Text style={styles.memoryEmoji}>💜</Text>

                  <Text style={styles.memoryTitle}>
                    Beautiful Memories
                  </Text>

                  <Text style={styles.memoryMessage}>
                    Some moments become memories, some memories
                    become treasures, and some treasures stay in
                    our hearts forever.
                  </Text>

                  <View style={styles.memoryDivider} />

                  <Text style={styles.memoryPhoto}>🌸 📸 🌟</Text>

                  <Text style={styles.memoryCaption}>
                    Every memory tells a beautiful story!
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.closeDemoButton}
                  onPress={closeDemo}
                >
                  <Text style={styles.closeDemoText}>
                    Back to My Capsules
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </LinearGradient>
        </View>
      </Modal>

      {/* MAIN SCREEN */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.lavender}
          />
        }
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Ionicons
              name="arrow-back"
              size={23}
              color={theme.text}
            />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            My Capsules ✨
          </Text>

          <Text style={styles.count}>
            {capsules.length}{" "}
            {capsules.length === 1 ? "Capsule" : "Capsules"}
          </Text>
        </View>

        {/* SEARCH */}
        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={21}
            color={theme.secondaryText}
          />

          <TextInput
            placeholder="Search capsules by name..."
            placeholderTextColor={theme.secondaryText}
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
          />

          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Ionicons
                name="close-circle"
                size={19}
                color={theme.secondaryText}
              />
            </TouchableOpacity>
          )}
        </View>

        {/* FILTERS */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter}
              onPress={() => setActiveFilter(filter)}
              style={[
                styles.filterButton,
                activeFilter === filter && styles.activeFilter,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  activeFilter === filter && styles.activeFilterText,
                ]}
              >
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* DEMO CARD */}
        <View style={styles.demoSection}>
          <Text style={styles.demoHeading}>
            ✨ Experience a Capsule
          </Text>

          <Text style={styles.demoSubtitle}>
            Try opening a magical memory capsule!
          </Text>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={startDemoCapsule}
            style={styles.demoCard}
          >
            <LinearGradient
              colors={["#50347F", "#211944", "#11152E"]}
              style={styles.demoCardGradient}
            >
              <View style={styles.demoIcon}>
                <Text style={{ fontSize: 35 }}>🎁</Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.demoTitle}>
                  Magical Demo Capsule
                </Text>

                <Text style={styles.demoDescription}>
                  Tap to experience the magical opening ✨
                </Text>

                <Text style={styles.demoButtonText}>
                  OPEN DEMO CAPSULE →
                </Text>
              </View>

              <Ionicons
                name="sparkles"
                size={25}
                color="#F4D58D"
              />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* YOUR MEMORIES */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Your Memories
            </Text>

            <Text style={styles.sectionSubtitle}>
              Every capsule holds a special story
            </Text>
          </View>

          <TouchableOpacity
            style={styles.sortButton}
            onPress={() => setShowSort(!showSort)}
          >
            <Ionicons
              name="swap-vertical"
              size={17}
              color={theme.lavender}
            />

            <Text style={styles.sortText}>Sort</Text>
          </TouchableOpacity>
        </View>

        {/* SORT MENU */}
        {showSort && (
          <View style={styles.sortMenu}>
            {sortOptions.map((option) => (
              <TouchableOpacity
                key={option}
                style={styles.sortOption}
                onPress={() => {
                  setSortBy(option);
                  setShowSort(false);
                }}
              >
                <Text
                  style={[
                    styles.sortOptionText,
                    sortBy === option && {
                      color: theme.lavender,
                    },
                  ]}
                >
                  {option}
                </Text>

                {sortBy === option && (
                  <Ionicons
                    name="checkmark"
                    size={19}
                    color={theme.lavender}
                  />
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Text style={styles.sortDescription}>
          Sorted by: {sortBy}
        </Text>

        {/* CAPSULE LIST */}
        <View style={styles.capsulesList}>
          {filteredCapsules.length > 0 ? (
            filteredCapsules.map(renderCapsule)
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="hourglass-outline"
                size={55}
                color={theme.lavender}
              />

              <Text style={styles.emptyTitle}>
                No Capsules Found
              </Text>

              <Text style={styles.emptyText}>
                {search
                  ? "Try searching with another name."
                  : "Your special memories will appear here."}
              </Text>
            </View>
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </LinearGradient>
  );
}

// ======================================================
// STYLES
// ======================================================

const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },

    header: {
      paddingTop: 55,
      paddingHorizontal: 22,
      marginBottom: 25,
    },

    backButton: {
      width: 42,
      height: 42,
      borderRadius: 14,
      backgroundColor: theme.cardSecondary,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 20,
    },

    headerTitle: {
      color: theme.text,
      fontSize: 27,
      fontWeight: "bold",
    },

    count: {
      color: theme.secondaryText,
      fontSize: 14,
      marginTop: 7,
    },

    searchBox: {
      marginHorizontal: 20,
      height: 52,
      borderRadius: 15,
      backgroundColor: theme.input,
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 15,
      borderWidth: 1,
      borderColor: theme.border,
    },

    searchInput: {
      flex: 1,
      color: theme.text,
      fontSize: 14,
      marginLeft: 10,
    },

    filterContainer: {
      paddingHorizontal: 20,
      paddingVertical: 22,
      gap: 9,
    },

    filterButton: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 20,
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.border,
    },

    activeFilter: {
      backgroundColor: theme.button,
      borderColor: theme.lavender,
    },

    filterText: {
      color: theme.secondaryText,
      fontSize: 12,
      fontWeight: "600",
    },

    activeFilterText: {
      color: "#FFFFFF",
    },

    demoSection: {
      marginHorizontal: 20,
      marginBottom: 25,
    },

    demoHeading: {
      color: theme.text,
      fontSize: 19,
      fontWeight: "bold",
    },

    demoSubtitle: {
      color: theme.secondaryText,
      fontSize: 12,
      marginTop: 6,
      marginBottom: 13,
    },

    demoCard: {
      borderRadius: 20,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: "#8868C7",
    },

    demoCardGradient: {
      padding: 17,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },

    demoIcon: {
      width: 58,
      height: 58,
      borderRadius: 17,
      backgroundColor: "#49366F",
      justifyContent: "center",
      alignItems: "center",
    },

    demoTitle: {
      color: "#FFFFFF",
      fontSize: 15,
      fontWeight: "bold",
    },

    demoDescription: {
      color: "#C2B5E3",
      fontSize: 11,
      marginTop: 5,
    },

    demoButtonText: {
      color: "#F4D58D",
      fontSize: 10,
      fontWeight: "bold",
      marginTop: 9,
    },

    demoModal: {
      flex: 1,
      backgroundColor: theme.modalBackground,
    },

    demoModalBackground: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: 22,
    },

    demoClose: {
      position: "absolute",
      top: 55,
      right: 22,
      zIndex: 10,
      width: 42,
      height: 42,
      borderRadius: 15,
      backgroundColor: theme.cardSecondary,
      justifyContent: "center",
      alignItems: "center",
    },

    animationContent: {
      width: "100%",
      alignItems: "center",
    },

    animationHeading: {
      color: theme.text,
      fontSize: 25,
      fontWeight: "bold",
      textAlign: "center",
    },

    animationSubtitle: {
      color: theme.secondaryText,
      fontSize: 13,
      marginTop: 10,
      textAlign: "center",
    },

    animationStage: {
      width: 320,
      height: 380,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 20,
    },

    waveStar: {
      position: "absolute",
      color: "#F6D98B",
      textShadowColor: "#F6D98B",
      textShadowRadius: 10,
    },

    boxWrap: {
      position: "absolute",
      bottom: 40,
      width: 140,
      alignItems: "center",
      zIndex: 5,
    },

    boxStack: {
      width: 140,
      alignItems: "center",
    },

    boxGlow: {
      position: "absolute",
      width: 200,
      height: 200,
      borderRadius: 100,
      left: -30,
      top: -45,
      backgroundColor: "#A56BFF",
      shadowColor: "#C59AFF",
      shadowOpacity: 1,
      shadowRadius: 40,
      elevation: 10,
    },

    boxLid: {
      width: 140,
      height: 34,
      borderRadius: 12,
      backgroundColor: "#B58CFF",
      borderWidth: 2.5,
      borderColor: "#F4D58D",
      marginBottom: -2,
      zIndex: 2,
    },

    lidRibbon: {
      position: "absolute",
      left: 56,
      top: -2.5,
      width: 22,
      height: 34,
      backgroundColor: "#F4D58D",
    },

    bowLeft: {
      position: "absolute",
      top: -24,
      left: 31,
      width: 36,
      height: 26,
      borderRadius: 14,
      backgroundColor: "#F4D58D",
      borderWidth: 2,
      borderColor: "#D9AE55",
      transform: [{ rotate: "-22deg" }],
    },

    bowRight: {
      position: "absolute",
      top: -24,
      left: 68,
      width: 36,
      height: 26,
      borderRadius: 14,
      backgroundColor: "#F4D58D",
      borderWidth: 2,
      borderColor: "#D9AE55",
      transform: [{ rotate: "22deg" }],
    },

    bowKnot: {
      position: "absolute",
      top: -17,
      left: 58,
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: "#FFE9A8",
      borderWidth: 2,
      borderColor: "#D9AE55",
    },

    boxBody: {
      width: 124,
      height: 86,
      borderRadius: 14,
      overflow: "hidden",
      borderWidth: 2.5,
      borderColor: "#F4D58D",
      alignItems: "center",
      justifyContent: "center",
    },

    bodyRibbon: {
      position: "absolute",
      width: 22,
      height: 86,
      backgroundColor: "#F4D58D",
    },

    bodyStar: {
      position: "absolute",
      left: 12,
      top: 10,
      color: "#FFE9A8",
      fontSize: 16,
    },

    bodyStarRight: {
      left: undefined,
      right: 12,
      top: 50,
    },

    shineSweep: {
      position: "absolute",
      top: -20,
      width: 26,
      height: 140,
      backgroundColor: "#FFFFFF",
      opacity: 0.35,
    },

    twinkle: {
      position: "absolute",
      color: "#FFF3C4",
      textShadowColor: "#F6D98B",
      textShadowRadius: 12,
      zIndex: 7,
    },

    glitterOrigin: {
      position: "absolute",
      left: 160,
      width: 0,
      height: 0,
      zIndex: 8,
    },

    glitter: {
      position: "absolute",
      left: -8,
      top: 0,
      color: "#F6D98B",
      textShadowColor: "#FFE9A8",
      textShadowRadius: 8,
    },

    cartoonWrap: {
      position: "absolute",
      bottom: 95,
      width: 130,
      alignItems: "center",
      zIndex: 2,
    },

    zzz: {
      position: "absolute",
      top: -42,
      right: -8,
      fontSize: 30,
    },

    capTop: {
      width: 0,
      height: 0,
      borderLeftWidth: 28,
      borderRightWidth: 28,
      borderBottomWidth: 40,
      borderLeftColor: "transparent",
      borderRightColor: "transparent",
      borderBottomColor: "#6C5CE7",
      marginBottom: -8,
      zIndex: 3,
      transform: [{ rotate: "12deg" }],
    },

    capPom: {
      position: "absolute",
      top: -6,
      right: 22,
      width: 16,
      height: 16,
      borderRadius: 8,
      backgroundColor: "#FFFFFF",
      zIndex: 4,
    },

    capBand: {
      width: 84,
      height: 12,
      borderRadius: 6,
      backgroundColor: "#FFFFFF",
      marginBottom: -6,
      zIndex: 3,
    },

    face: {
      width: 96,
      height: 90,
      borderRadius: 48,
      backgroundColor: "#FFD9A0",
      borderWidth: 3,
      borderColor: "#E8B97A",
      justifyContent: "center",
      alignItems: "center",
    },

    eyesRow: {
      flexDirection: "row",
      gap: 26,
      marginTop: 4,
    },

    sleepyEye: {
      width: 18,
      height: 9,
      borderBottomWidth: 3.5,
      borderBottomColor: "#5A3E2B",
      borderRadius: 9,
    },

    cheeksRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginTop: 8,
    },

    cheek: {
      width: 14,
      height: 9,
      borderRadius: 7,
      backgroundColor: "#FF9EB0",
      opacity: 0.8,
    },

    mouth: {
      width: 13,
      height: 13,
      borderRadius: 7,
      backgroundColor: "#7A3B3B",
    },

    puff: {
      position: "absolute",
      right: -20,
      top: 88,
      fontSize: 36,
    },

    bubble: {
      position: "absolute",
      top: 0,
      maxWidth: 240,
      backgroundColor: "#FFFFFF",
      borderRadius: 18,
      paddingHorizontal: 16,
      paddingVertical: 12,
      zIndex: 6,
    },

    bubbleText: {
      color: "#2A1F4D",
      fontSize: 14,
      fontWeight: "bold",
      textAlign: "center",
    },

    bubbleTail: {
      position: "absolute",
      bottom: -10,
      alignSelf: "center",
      width: 0,
      height: 0,
      borderLeftWidth: 10,
      borderRightWidth: 10,
      borderTopWidth: 12,
      borderLeftColor: "transparent",
      borderRightColor: "transparent",
      borderTopColor: "#FFFFFF",
    },

    glow: {
      position: "absolute",
      width: 240,
      height: 240,
      borderRadius: 120,
      backgroundColor: "#8F63E8",
      opacity: 0.35,
      shadowColor: "#C59AFF",
      shadowOpacity: 1,
      shadowRadius: 40,
      elevation: 20,
    },

    bigSparkle: {
      position: "absolute",
      fontSize: 150,
    },

    capsuleWrap: {
      position: "absolute",
      width: 80,
      height: 150,
      alignItems: "center",
      justifyContent: "center",
    },

    capsuleTop: {
      position: "absolute",
      top: 8,
      width: 64,
      height: 68,
      borderTopLeftRadius: 32,
      borderTopRightRadius: 32,
      backgroundColor: "#B88BFF",
      borderWidth: 3,
      borderColor: "#F4D58D",
    },

    capsuleBottom: {
      position: "absolute",
      bottom: 8,
      width: 64,
      height: 68,
      borderBottomLeftRadius: 32,
      borderBottomRightRadius: 32,
      backgroundColor: "#F4D58D",
      borderWidth: 3,
      borderColor: "#B88BFF",
    },

    lightBeam: {
      position: "absolute",
      width: 54,
      height: 70,
      borderRadius: 27,
      backgroundColor: "#FFFFFF",
      shadowColor: "#FFFFFF",
      shadowOpacity: 1,
      shadowRadius: 30,
      elevation: 25,
    },

    burst: {
      position: "absolute",
      fontSize: 110,
    },

    waitText: {
      color: theme.secondaryText,
      fontSize: 13,
      marginTop: 20,
    },

    openedContent: {
      flexGrow: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: 65,
      width: "100%",
    },

    openedStars: {
      fontSize: 40,
      marginBottom: 15,
    },

    openedHeading: {
      color: theme.text,
      fontSize: 25,
      fontWeight: "bold",
      textAlign: "center",
    },

    openedSubtitle: {
      color: theme.secondaryText,
      fontSize: 12,
      textAlign: "center",
      marginTop: 10,
    },

    memoryCard: {
      width: "100%",
      backgroundColor: theme.card,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: theme.border,
      padding: 25,
      alignItems: "center",
      marginTop: 30,
    },

    memoryEmoji: {
      fontSize: 48,
    },

    memoryTitle: {
      color: "#F4D58D",
      fontSize: 20,
      fontWeight: "bold",
      marginTop: 12,
    },

    memoryMessage: {
      color: theme.text,
      fontSize: 14,
      textAlign: "center",
      lineHeight: 23,
      marginTop: 15,
    },

    memoryDivider: {
      height: 1,
      backgroundColor: theme.border,
      width: "100%",
      marginVertical: 20,
    },

    memoryPhoto: {
      fontSize: 35,
    },

    memoryCaption: {
      color: theme.secondaryText,
      fontSize: 12,
      marginTop: 12,
      textAlign: "center",
    },

    closeDemoButton: {
      backgroundColor: theme.button,
      paddingHorizontal: 25,
      paddingVertical: 15,
      borderRadius: 15,
      marginTop: 25,
    },

    closeDemoText: {
      color: "#FFFFFF",
      fontSize: 13,
      fontWeight: "bold",
    },

    sectionHeader: {
      paddingHorizontal: 21,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 15,
    },

    sectionTitle: {
      color: theme.text,
      fontSize: 20,
      fontWeight: "bold",
    },

    sectionSubtitle: {
      color: theme.secondaryText,
      fontSize: 12,
      marginTop: 5,
    },

    sortButton: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.cardSecondary,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 9,
      gap: 5,
    },

    sortText: {
      color: theme.lavender,
      fontSize: 12,
    },

    sortMenu: {
      marginHorizontal: 20,
      backgroundColor: theme.card,
      borderRadius: 14,
      padding: 10,
      borderWidth: 1,
      borderColor: theme.border,
    },

    sortOption: {
      paddingVertical: 12,
      paddingHorizontal: 8,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },

    sortOptionText: {
      color: theme.text,
      fontSize: 13,
    },

    sortDescription: {
      color: theme.secondaryText,
      fontSize: 11,
      marginHorizontal: 22,
      marginBottom: 13,
    },

    capsulesList: {
      paddingHorizontal: 20,
      gap: 15,
    },

    card: {
      borderRadius: 20,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: theme.border,
    },

    cardGradient: {
      padding: 18,
    },

    cardTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },

    iconCircle: {
      width: 48,
      height: 48,
      borderRadius: 16,
      backgroundColor: theme.cardSecondary,
      alignItems: "center",
      justifyContent: "center",
    },

    statusBadge: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderRadius: 20,
      paddingHorizontal: 10,
      paddingVertical: 6,
      gap: 6,
    },

    statusDot: {
      width: 7,
      height: 7,
      borderRadius: 5,
    },

    statusText: {
      fontSize: 10,
      fontWeight: "600",
    },

    cardTitle: {
      color: theme.text,
      fontSize: 18,
      fontWeight: "bold",
      marginTop: 16,
    },

    category: {
      color: theme.secondaryText,
      fontSize: 12,
      marginTop: 5,
    },

    cardDivider: {
      height: 1,
      backgroundColor: theme.border,
      marginVertical: 15,
    },

    dateRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },

    dateText: {
      color: theme.secondaryText,
      fontSize: 12,
    },

    openText: {
      color: "#27865D",
      fontSize: 12,
      marginTop: 12,
    },

    cardArrow: {
      position: "absolute",
      right: 17,
      bottom: 16,
    },

    emptyContainer: {
      alignItems: "center",
      paddingVertical: 55,
    },

    emptyTitle: {
      color: theme.text,
      fontSize: 18,
      fontWeight: "bold",
      marginTop: 17,
    },

    emptyText: {
      color: theme.secondaryText,
      fontSize: 13,
      textAlign: "center",
      marginTop: 9,
    },
  });
