//splash screen
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Animated,
} from "react-native";

import { useEffect, useRef } from "react";
import { router } from "expo-router";

const { width, height } = Dimensions.get("window");

const stars = [
  { x: "12%", y: "12%", s: 3 },
  { x: "82%", y: "13%", s: 2 },
  { x: "23%", y: "28%", s: 2 },
  { x: "88%", y: "32%", s: 3 },
  { x: "9%", y: "43%", s: 2 },
  { x: "76%", y: "44%", s: 2 },
  { x: "18%", y: "58%", s: 2 },
  { x: "91%", y: "57%", s: 3 },
  { x: "35%", y: "75%", s: 2 },
  { x: "70%", y: "80%", s: 2 },
  { x: "48%", y: "17%", s: 2 },
  { x: "60%", y: "35%", s: 2 },
];

// Animated memory boxes
const memoryBoxPositions = [
  { left: "8%", top: "31%", delay: 0 },
  { left: "78%", top: "28%", delay: 500 },
  { left: "13%", top: "48%", delay: 1000 },
  { left: "79%", top: "47%", delay: 1500 },
  { left: "42%", top: "23%", delay: 700 },
];

export default function CaptureScreen() {
  const boxAnimations = useRef(
    memoryBoxPositions.map(() => new Animated.Value(0))
  ).current;

  useEffect(() => {
    const animations = boxAnimations.map((progress, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(memoryBoxPositions[index].delay),

          Animated.timing(progress, {
            toValue: 1,
            duration: 900,
            useNativeDriver: false,
          }),

          Animated.delay(1100),

          Animated.timing(progress, {
            toValue: 0,
            duration: 700,
            useNativeDriver: false,
          }),

          Animated.delay(400),
        ])
      )
    );

    animations.forEach((animation) => animation.start());

    return () => {
      animations.forEach((animation) => animation.stop());
    };
  }, [boxAnimations]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#080F29" />

      {/* Background stars */}
      {stars.map((star, index) => (
        <View
          key={index}
          style={[
            styles.star,
            {
              left: star.x as any,
              top: star.y as any,
              width: star.s,
              height: star.s,
            },
          ]}
        />
      ))}

      {/* Magical animated memory boxes */}
      {memoryBoxPositions.map((box, index) => {
        const progress = boxAnimations[index];

        const cardY = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [5, -42],
        });

        const cardOpacity = progress.interpolate({
          inputRange: [0, 0.3, 1],
          outputRange: [0, 1, 1],
        });

        const lidRotation = progress.interpolate({
          inputRange: [0, 1],
          outputRange: ["0deg", "-35deg"],
        });

        const boxScale = progress.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0.85, 1.08, 1],
        });

        return (
          <Animated.View
            key={`memory-box-${index}`}
            style={[
              styles.animatedMemoryBox,
              {
                left: box.left as any,
                top: box.top as any,
                opacity: progress.interpolate({
                  inputRange: [0, 0.2, 1],
                  outputRange: [0.65, 1, 1],
                }),
                transform: [
                  { scale: boxScale },
                  {
                    translateY: progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [8, -5],
                    }),
                  },
                ],
              },
            ]}
          >
            {/* Floating memory card */}
            <Animated.View
              style={[
                styles.floatingMemoryCard,
                {
                  opacity: cardOpacity,
                  transform: [{ translateY: cardY }],
                },
              ]}
            >
              <View style={styles.miniCardPicture}>
                <Text style={styles.miniCardMoon}>☾</Text>
              </View>

              <View style={styles.miniCardLine} />
              <View style={styles.miniCardSmallLine} />
            </Animated.View>

            {/* Memory box body */}
            <View style={styles.memoryBoxBody}>
              <View style={styles.memoryBoxFrontLine} />
              <Text style={styles.memoryBoxHeart}>♡</Text>
            </View>

            {/* Opening box lid */}
            <Animated.View
              style={[
                styles.memoryBoxLid,
                {
                  transform: [{ rotate: lidRotation }],
                },
              ]}
            />
          </Animated.View>
        );
      })}

      <Text style={styles.tinySparkle}>✧</Text>
      <Text style={styles.tinySparkleTwo}>✦</Text>
      <Text style={styles.tinySparkleThree}>·</Text>

      {/* Cyan curved arrow */}
      <Text style={styles.cyanArrow}>↷</Text>

      {/* Polaroid illustration */}
      <View style={styles.illustration}>
        <View style={styles.backPhoto} />
        <View style={styles.middlePhoto} />

        <View style={styles.polaroid}>
          <View style={styles.picture}>
            <Text style={styles.moon}>☾</Text>
            <View style={styles.mountainBack} />
            <View style={styles.mountainFront} />
          </View>
          <View style={styles.photoBottom} />
        </View>

        <Text style={styles.photoSparkle}>✦</Text>
        <Text style={styles.photoSparkleTwo}>✧</Text>
        <Text style={styles.photoSparkleThree}>·</Text>
      </View>

      {/* Main content */}
      <View style={styles.content}>
        <Text style={styles.heading}>
          Capture{"\n"}Your Moments
        </Text>

        <Text style={styles.description}>
          Keep all your special memories{"\n"}
          safe in your memory box.
        </Text>
      </View>

      {/* Page indicators */}
      <View style={styles.dots}>
        <View style={styles.dot} />
        <View style={[styles.dot, styles.activeDot]} />
        <View style={styles.dot} />
      </View>

      {/* Bottom wave decoration */}
      <View style={styles.wave} />

      {/* Next button */}
      <TouchableOpacity
        style={styles.nextButton}
        activeOpacity={0.8}
        onPress={() => router.push("/create-time-capsules")}
      >
        <Text style={styles.nextArrow}>➜</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#080F29",
    alignItems: "center",
    overflow: "hidden",
  },

  star: {
    position: "absolute",
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    opacity: 0.75,
  },

  tinySparkle: {
    position: "absolute",
    top: "23%",
    left: "20%",
    color: "#C7B9FF",
    fontSize: 17,
  },

  tinySparkleTwo: {
    position: "absolute",
    top: "35%",
    right: "17%",
    color: "#A98DFF",
    fontSize: 22,
  },

  tinySparkleThree: {
    position: "absolute",
    top: "42%",
    left: "25%",
    color: "#C8B6FF",
    fontSize: 25,
  },

  cyanArrow: {
    position: "absolute",
    top: height * 0.075,
    left: width * 0.29,
    color: "#27D8F4",
    fontSize: 105,
    fontWeight: "300",
    transform: [{ rotate: "-35deg" }],
    textShadowColor: "#22D9FF",
    textShadowRadius: 10,
  },

  illustration: {
    width: 190,
    height: 220,
    marginTop: height * 0.235,
    alignItems: "center",
    justifyContent: "center",
  },

  backPhoto: {
    position: "absolute",
    width: 137,
    height: 145,
    borderWidth: 3,
    borderColor: "#8C75E8",
    borderRadius: 7,
    transform: [{ rotate: "-12deg" }],
    backgroundColor: "#26365E",
  },

  middlePhoto: {
    position: "absolute",
    width: 137,
    height: 145,
    borderWidth: 3,
    borderColor: "#B5A4FF",
    borderRadius: 7,
    transform: [{ rotate: "10deg" }],
    backgroundColor: "#29385F",
  },

  polaroid: {
    width: 133,
    height: 151,
    backgroundColor: "#E7E2FF",
    borderRadius: 5,
    padding: 9,
    paddingBottom: 18,
    transform: [{ rotate: "-5deg" }],
    elevation: 12,
    shadowColor: "#B5A0FF",
    shadowOpacity: 0.55,
    shadowRadius: 14,
  },

  picture: {
    flex: 1,
    backgroundColor: "#849BCB",
    overflow: "hidden",
    position: "relative",
  },

  moon: {
    position: "absolute",
    top: 13,
    right: 18,
    color: "#F2EFFF",
    fontSize: 23,
    zIndex: 3,
  },

  mountainBack: {
    position: "absolute",
    width: 115,
    height: 70,
    bottom: -20,
    left: -13,
    backgroundColor: "#526DAB",
    transform: [{ rotate: "38deg" }],
  },

  mountainFront: {
    position: "absolute",
    width: 115,
    height: 70,
    bottom: -34,
    right: -18,
    backgroundColor: "#293F78",
    transform: [{ rotate: "-35deg" }],
  },

  photoBottom: {
    height: 8,
  },

  photoSparkle: {
    position: "absolute",
    right: 2,
    top: 104,
    color: "#B69AFF",
    fontSize: 29,
  },

  photoSparkleTwo: {
    position: "absolute",
    right: 2,
    top: 37,
    color: "#D6C6FF",
    fontSize: 17,
  },

  photoSparkleThree: {
    position: "absolute",
    left: 0,
    top: 115,
    color: "#C5B4FF",
    fontSize: 24,
  },

  content: {
    alignItems: "center",
    marginTop: 13,
    paddingHorizontal: 20,
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 30,
  },

  description: {
    color: "#D0CDE0",
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 25,
  },

  dots: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 13,
    position: "absolute",
    bottom: height * 0.165,
  },

  dot: {
    width: 4,
    height: 4,
    borderRadius: 5,
    backgroundColor: "#6F7195",
  },

  activeDot: {
    backgroundColor: "#C5B4FF",
    width: 6,
    height: 6,
  },

  wave: {
    position: "absolute",
    bottom: -65,
    left: -35,
    width: width + 70,
    height: 130,
    borderTopLeftRadius: 100,
    borderTopRightRadius: 100,
    backgroundColor: "#101C3B",
    opacity: 0.85,
  },

  nextButton: {
    position: "absolute",
    bottom: 38,
    right: 30,
    width: 53,
    height: 53,
    borderRadius: 30,
    backgroundColor: "#B9A8FF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
    shadowColor: "#A58AFF",
    shadowOpacity: 0.45,
    shadowRadius: 12,
  },

  nextArrow: {
    color: "#171333",
    fontSize: 25,
    fontWeight: "bold",
  },

  // Animated memory boxes
  animatedMemoryBox: {
    position: "absolute",
    width: 48,
    height: 52,
    zIndex: 2,
    alignItems: "center",
    justifyContent: "flex-end",
  },

  memoryBoxBody: {
    width: 42,
    height: 31,
    backgroundColor: "#8874D8",
    borderWidth: 1,
    borderColor: "#D1C4FF",
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: "#A991FF",
    shadowOpacity: 0.6,
    shadowRadius: 8,
  },

  memoryBoxFrontLine: {
    position: "absolute",
    top: 5,
    width: 30,
    height: 1,
    backgroundColor: "#D8CDFF",
    opacity: 0.7,
  },

  memoryBoxHeart: {
    color: "#FFF0FF",
    fontSize: 19,
    marginTop: 4,
  },

  memoryBoxLid: {
    position: "absolute",
    top: 17,
    width: 47,
    height: 12,
    backgroundColor: "#B7A5FF",
    borderWidth: 1,
    borderColor: "#E2D8FF",
    borderRadius: 4,
    zIndex: 3,
  },

  floatingMemoryCard: {
    position: "absolute",
    top: -3,
    width: 28,
    height: 37,
    backgroundColor: "#F0E9FF",
    borderRadius: 3,
    padding: 3,
    alignItems: "center",
    zIndex: 4,
    elevation: 6,
    shadowColor: "#B8A2FF",
    shadowOpacity: 0.7,
    shadowRadius: 6,
  },

  miniCardPicture: {
    width: 22,
    height: 19,
    backgroundColor: "#8C9FD1",
    borderRadius: 2,
    alignItems: "flex-end",
    justifyContent: "flex-start",
  },

  miniCardMoon: {
    color: "#FFFFFF",
    fontSize: 11,
    marginRight: 2,
  },

  miniCardLine: {
    width: 19,
    height: 2,
    marginTop: 3,
    backgroundColor: "#B4A3E8",
    borderRadius: 2,
  },

  miniCardSmallLine: {
    width: 13,
    height: 2,
    marginTop: 2,
    alignSelf: "flex-start",
    backgroundColor: "#C8BCEB",
    borderRadius: 2,
  },
});
