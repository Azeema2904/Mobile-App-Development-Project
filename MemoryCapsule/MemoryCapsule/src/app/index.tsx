//      welcome screen 
import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  Animated,
  Dimensions,
} from "react-native";

const { width, height } = Dimensions.get("window");

// Pine tree component
function PineTree({ left, bottom, scale = 1 }: any) {
  return (
    <View style={[styles.tree, { left, bottom, transform: [{ scale }] }]}>
      <View style={styles.treeTop} />
      <View style={styles.treeMiddle} />
      <View style={styles.treeBottom} />
      <View style={styles.trunk} />
    </View>
  );
}

// Mountain component
function Mountain({ left, bottom, size }: any) {
  return (
    <View
      style={[
        styles.mountain,
        {
          left,
          bottom,
          borderLeftWidth: size / 2,
          borderRightWidth: size / 2,
          borderBottomWidth: size * 0.7,
        },
      ]}
    />
  );
}

export default function WelcomeScreen() {
  const shooting1 = useRef(new Animated.Value(0)).current;
  const shooting2 = useRef(new Animated.Value(0)).current;
  const shooting3 = useRef(new Animated.Value(0)).current;

  const stars = [
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
  ];

  useEffect(() => {
    const animateMeteor = (value: Animated.Value, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(value, {
            toValue: 1,
            duration: 1800,
            useNativeDriver: true,
          }),
          Animated.timing(value, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    animateMeteor(shooting1, 0);
    animateMeteor(shooting2, 1100);
    animateMeteor(shooting3, 2200);

    stars.forEach((star, index) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(star, {
            toValue: 1,
            duration: 1000 + index * 200,
            useNativeDriver: true,
          }),
          Animated.timing(star, {
            toValue: 0,
            duration: 1000 + index * 200,
            useNativeDriver: true,
          }),
        ])
      ).start();
    });
  }, []);

  const meteorStyle = (value: Animated.Value) => ({
    opacity: value.interpolate({
      inputRange: [0, 0.1, 0.8, 1],
      outputRange: [0, 1, 1, 0],
    }),
    transform: [
      {
        translateX: value.interpolate({
          inputRange: [0, 1],
          outputRange: [-60, 190],
        }),
      },
      {
        translateY: value.interpolate({
          inputRange: [0, 1],
          outputRange: [0, 120],
        }),
      },
    ],
  });

  const floatingStyle = (value: Animated.Value) => ({
    opacity: value.interpolate({
      inputRange: [0, 1],
      outputRange: [0.3, 1],
    }),
    transform: [
      {
        translateY: value.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -12],
        }),
      },
      {
        scale: value.interpolate({
          inputRange: [0, 1],
          outputRange: [0.8, 1.3],
        }),
      },
    ],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* NIGHT SKY */}
      <View style={styles.sky} />

      {/* Background stars */}
      {[
        { top: "8%", left: "15%" },
        { top: "15%", left: "78%" },
        { top: "25%", left: "25%" },
        { top: "35%", left: "85%" },
        { top: "12%", left: "48%" },
        { top: "42%", left: "12%" },
        { top: "30%", left: "65%" },
        { top: "50%", left: "75%" },
      ].map((pos, index) => (
        <Animated.Text
          key={index}
          style={[
            styles.skyStar,
            floatingStyle(stars[index % 4]),
          ]}
        >
          {index % 2 === 0 ? "✦" : "✧"}
        </Animated.Text>
      ))}

      {/* SHOOTING STARS */}
      <Animated.View
        style={[
          styles.meteor,
          { top: "12%", left: "12%" },
          meteorStyle(shooting1),
        ]}
      />

      <Animated.View
        style={[
          styles.meteor,
          { top: "25%", left: "50%" },
          meteorStyle(shooting2),
        ]}
      />

      <Animated.View
        style={[
          styles.meteor,
          { top: "38%", left: "5%" },
          meteorStyle(shooting3),
        ]}
      />

      {/* PURPLE GALAXY GLOW */}
      <View style={styles.galaxyGlow} />

      {/* MOUNTAINS */}
      <View style={styles.landscape}>
        <Mountain left={-35} bottom={180} size={190} />
        <Mountain left={width * 0.30} bottom={180} size={230} />
        <Mountain left={width * 0.70} bottom={180} size={180} />

        {/* Lake */}
        <View style={styles.lake}>
          <View style={styles.waterLine} />
          <View style={styles.waterLine2} />
          <View style={styles.waterLine3} />
        </View>

        {/* Trees */}
        <PineTree left={-15} bottom={45} scale={1.8} />
        <PineTree left={45} bottom={45} scale={1.2} />
        <PineTree left={width - 75} bottom={45} scale={1.6} />
        <PineTree left={width - 35} bottom={45} scale={2} />
      </View>

      {/* MEMORY JAR */}
      <View style={styles.jarArea}>
        <View style={styles.jarGlow} />

        <View style={styles.jar}>
          <View style={styles.jarShine} />

          <Animated.Text
            style={[styles.jarStar1, floatingStyle(stars[0])]}
          >
            ★
          </Animated.Text>

          <Animated.Text
            style={[styles.jarStar2, floatingStyle(stars[1])]}
          >
            ✦
          </Animated.Text>

          <Animated.Text
            style={[styles.jarStar3, floatingStyle(stars[2])]}
          >
            ★
          </Animated.Text>

          <Text style={styles.jarStar4}>✧</Text>
        </View>

        <View style={styles.jarNeck} />
        <View style={styles.jarLid}>
          <View style={styles.lidShine} />
        </View>

        <Text style={styles.jarSparkle1}>✦</Text>
        <Text style={styles.jarSparkle2}>✧</Text>
        <Text style={styles.jarSparkle3}>✦</Text>
      </View>

      {/* APP TEXT */}
      <View style={styles.content}>
        <Text style={styles.title}>Memory Capsule</Text>

        <Text style={styles.subtitle}>
          Save your today,{"\n"}
          relive it tomorrow.
        </Text>
      </View>

      {/* BUTTONS */}
      <View style={styles.bottomContent}>
        <Pressable
          style={styles.button}
          onPress={() => router.push("/capture")}
        >
          <Text style={styles.buttonText}>
            Get Started  →
          </Text>
        </Pressable>

        <View style={styles.loginRow}>
          <Text style={styles.loginText}>
            Already have an account?
          </Text>

          <Pressable
           onPress={() => router.push("/login")}
          >
            <Text style={styles.loginLink}>Log In</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#080D28",
    overflow: "hidden",
  },

  sky: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "#080D28",
  },

  skyStar: {
    position: "absolute",
    color: "#DCCBFF",
    fontSize: 17,
    zIndex: 2,
  },

  meteor: {
    position: "absolute",
    width: 65,
    height: 3,
    backgroundColor: "#D9B7FF",
    borderRadius: 10,
    shadowColor: "#BA8CFF",
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 10,
    transform: [{ rotate: "-35deg" }],
    zIndex: 5,
  },

  galaxyGlow: {
    position: "absolute",
    top: height * 0.22,
    left: width * 0.15,
    width: width * 0.75,
    height: 240,
    backgroundColor: "#39256F",
    borderRadius: 150,
    opacity: 0.25,
  },

  landscape: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    height: height * 0.35,
    backgroundColor: "#101638",
  },

  mountain: {
    position: "absolute",
    width: 0,
    height: 0,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: "#24244C",
    borderStyle: "solid",
  },

  lake: {
    position: "absolute",
    top: 70,
    width: "100%",
    height: 65,
    backgroundColor: "#101D48",
    borderTopWidth: 1,
    borderTopColor: "#8275C8",
  },

  waterLine: {
    marginTop: 15,
    width: "65%",
    alignSelf: "center",
    height: 2,
    backgroundColor: "#A68DFF",
    opacity: 0.6,
  },

  waterLine2: {
    marginTop: 12,
    width: "40%",
    alignSelf: "center",
    height: 1,
    backgroundColor: "#C4A7FF",
  },

  waterLine3: {
    marginTop: 10,
    width: "55%",
    alignSelf: "center",
    height: 1,
    backgroundColor: "#8174C9",
  },

  tree: {
    position: "absolute",
    width: 55,
    height: 145,
    alignItems: "center",
  },

  treeTop: {
    position: "absolute",
    top: 0,
    borderLeftWidth: 14,
    borderRightWidth: 14,
    borderBottomWidth: 43,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: "#070C20",
  },

  treeMiddle: {
    position: "absolute",
    top: 25,
    borderLeftWidth: 23,
    borderRightWidth: 23,
    borderBottomWidth: 55,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: "#090E26",
  },

  treeBottom: {
    position: "absolute",
    top: 55,
    borderLeftWidth: 30,
    borderRightWidth: 30,
    borderBottomWidth: 65,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: "#070B20",
  },

  trunk: {
    position: "absolute",
    top: 115,
    width: 9,
    height: 30,
    backgroundColor: "#17132E",
  },

  jarArea: {
    position: "absolute",
    top: height * 0.205,
    width: "100%",
    height: 230,
    alignItems: "center",
    justifyContent: "center",
  },

  jarGlow: {
    position: "absolute",
    width: 210,
    height: 210,
    borderRadius: 110,
    backgroundColor: "#A17BFF",
    opacity: 0.18,
  },

  jar: {
    width: 145,
    height: 150,
    backgroundColor: "rgba(155, 133, 255, 0.20)",
    borderWidth: 3,
    borderColor: "#C0A8FF",
    borderRadius: 42,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#B89AFF",
    shadowOpacity: 0.9,
    shadowRadius: 25,
    elevation: 15,
    overflow: "hidden",
  },

  jarShine: {
    position: "absolute",
    left: 12,
    top: 25,
    width: 8,
    height: 80,
    borderRadius: 10,
    backgroundColor: "#E3D5FF",
    opacity: 0.6,
  },

  jarNeck: {
    position: "absolute",
    top: 30,
    width: 105,
    height: 17,
    backgroundColor: "#8773DB",
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#D7C6FF",
  },

  jarLid: {
    position: "absolute",
    top: 19,
    width: 115,
    height: 22,
    backgroundColor: "#9E88F2",
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#E3D5FF",
    justifyContent: "center",
    alignItems: "center",
  },

  lidShine: {
    width: 80,
    height: 3,
    backgroundColor: "#F4E9FF",
    borderRadius: 5,
  },

  jarStar1: {
    position: "absolute",
    top: 40,
    left: 38,
    color: "#FFE4A5",
    fontSize: 40,
    textShadowColor: "#FFD56C",
    textShadowRadius: 18,
  },

  jarStar2: {
    position: "absolute",
    top: 85,
    right: 28,
    color: "#E9C8FF",
    fontSize: 27,
  },

  jarStar3: {
    position: "absolute",
    bottom: 15,
    left: 35,
    color: "#FFE5A6",
    fontSize: 30,
  },

  jarStar4: {
    position: "absolute",
    bottom: 35,
    right: 35,
    color: "#FFFFFF",
    fontSize: 20,
  },

  jarSparkle1: {
    position: "absolute",
    top: 45,
    left: width * 0.18,
    color: "#FFE0A1",
    fontSize: 27,
  },

  jarSparkle2: {
    position: "absolute",
    top: 90,
    right: width * 0.16,
    color: "#C9B2FF",
    fontSize: 25,
  },

  jarSparkle3: {
    position: "absolute",
    bottom: 25,
    left: width * 0.25,
    color: "#FFE3A1",
    fontSize: 18,
  },

  content: {
    position: "absolute",
    top: height * 0.60,
    width: "100%",
    alignItems: "center",
  },

  title: {
    fontSize: 34,
    fontWeight: "bold",
    color: "#E9DFFF",
    textAlign: "center",
    letterSpacing: 0.5,
  },

  subtitle: {
    marginTop: 20,
    fontSize: 18,
    lineHeight: 29,
    textAlign: "center",
    color: "#D5D4F5",
  },

  bottomContent: {
    position: "absolute",
    bottom: height * 0.055,
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 28,
  },

  button: {
    width: "100%",
    backgroundColor: "#B7A1FF",
    paddingVertical: 18,
    borderRadius: 40,
    alignItems: "center",
    shadowColor: "#B59AFF",
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 8,
  },

  buttonText: {
    color: "#11132D",
    fontSize: 19,
    fontWeight: "bold",
  },

  loginRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 27,
    gap: 10,
  },

  loginText: {
    color: "#D1D0EA",
    fontSize: 13,
  },

  loginLink: {
    color: "#C7A9FF",
    fontSize: 14,
    fontWeight: "bold",
  },
});
