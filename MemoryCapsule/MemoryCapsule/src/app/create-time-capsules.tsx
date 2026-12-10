//splash screen
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Animated,
  Easing,
} from "react-native";
import { router } from "expo-router";
import { useEffect, useRef } from "react";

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

export default function CreateTimeCapsulesScreen() {

  // Star animation
  const starAnimation = useRef(new Animated.Value(0)).current;

  // Capsule animation
  const capsuleAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {

    const starLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(starAnimation, {
          toValue: 1,
          duration: 750,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(starAnimation, {
          toValue: 0,
          duration: 750,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    const capsuleLoop = Animated.loop(
      Animated.sequence([
        Animated.delay(700),
        Animated.timing(capsuleAnimation, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.delay(900),
        Animated.timing(capsuleAnimation, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.delay(700),
      ])
    );

    starLoop.start();
    capsuleLoop.start();

    return () => {
      starLoop.stop();
      capsuleLoop.stop();
    };

  }, []);

  const starScale = starAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1.4],
  });

  const starOpacity = starAnimation.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: [0.15, 1, 0.4],
  });

  const capsuleScale = capsuleAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.2, 1],
  });

  const capsuleOpacity = capsuleAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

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

      <Text style={styles.sparkleOne}>✧</Text>
      <Text style={styles.sparkleTwo}>✦</Text>
      <Text style={styles.sparkleThree}>·</Text>

      {/* Cyan curved arrow */}
      <Text style={styles.cyanArrow}>↷</Text>

      {/* Calendar illustration */}
      <View style={styles.illustration}>

        <View style={styles.calendarShadow} />

        <View style={styles.calendar}>
          <View style={styles.calendarTop}>
            <View style={styles.ringLeft} />
            <View style={styles.ringRight} />
          </View>

          <View style={styles.calendarBody}>
            <View style={styles.calendarGrid}>
              {Array.from({ length: 12 }).map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.calendarCell,
                    index === 7 && styles.selectedCell,
                  ]}
                >
                  <Text
                    style={[
                      styles.calendarNumber,
                      index === 7 && styles.selectedNumber,
                    ]}
                  >
                    {index + 1}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Clock badge */}
        <View style={styles.clock}>
          <View style={styles.clockFace}>
            <View style={styles.clockHandVertical} />
            <View style={styles.clockHandHorizontal} />
          </View>
        </View>

        <Text style={styles.illustrationSparkle}>✦</Text>
        <Text style={styles.illustrationSparkleTwo}>✧</Text>

        {/* Animated Date Stars */}
        <Animated.Text
          style={[
            styles.dateStarOne,
            {
              opacity: starOpacity,
              transform: [{ scale: starScale }],
            },
          ]}
        >
          ✦
        </Animated.Text>

        <Text style={styles.dateOne}>12</Text>

        <Animated.Text
          style={[
            styles.dateStarTwo,
            {
              opacity: starOpacity,
              transform: [{ scale: starScale }],
            },
          ]}
        >
          ✧
        </Animated.Text>

        <Text style={styles.dateTwo}>18</Text>

        <Animated.Text
          style={[
            styles.dateStarThree,
            {
              opacity: starOpacity,
              transform: [{ scale: starScale }],
            },
          ]}
        >
          ✦
        </Animated.Text>

        <Text style={styles.dateThree}>24</Text>

        <Animated.Text
          style={[
            styles.dateStarFour,
            {
              opacity: starOpacity,
              transform: [{ scale: starScale }],
            },
          ]}
        >
          ✧
        </Animated.Text>

        <Text style={styles.dateFour}>30</Text>

        {/* Appearing and Disappearing Time Capsule */}
        <Animated.View
          style={[
            styles.capsule,
            {
              opacity: capsuleOpacity,
              transform: [
                { scale: capsuleScale },
                { rotate: "-35deg" },
              ],
            },
          ]}
        >
          <View style={styles.capsuleLeft} />
          <View style={styles.capsuleRight} />
        </Animated.View>

      </View>

      {/* Main content */}
      <View style={styles.content}>
        <Text style={styles.heading}>
          Create{"\n"}Time Capsules
        </Text>

        <Text style={styles.description}>
          Choose a special date and lock away{"\n"}
          your memories for the future.
        </Text>
      </View>

      {/* Page indicators */}
      <View style={styles.dots}>
        <View style={styles.dot} />
        <View style={styles.dot} />
        <View style={[styles.dot, styles.activeDot]} />
      </View>

      {/* Bottom decoration */}
      <View style={styles.wave} />

      {/* Next button */}
      <TouchableOpacity
        style={styles.nextButton}
        activeOpacity={0.8}
        onPress={() => router.push("/relive-memories")}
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

  sparkleOne: {
    position: "absolute",
    top: "23%",
    left: "20%",
    color: "#C7B9FF",
    fontSize: 17,
  },

  sparkleTwo: {
    position: "absolute",
    top: "35%",
    right: "17%",
    color: "#A98DFF",
    fontSize: 22,
  },

  sparkleThree: {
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

  calendarShadow: {
    position: "absolute",
    width: 145,
    height: 145,
    backgroundColor: "#252B69",
    borderRadius: 15,
    transform: [{ rotate: "-9deg" }],
    opacity: 0.7,
  },

  calendar: {
    width: 135,
    height: 139,
    backgroundColor: "#D9D4FF",
    borderRadius: 13,
    overflow: "visible",
    elevation: 12,
    shadowColor: "#A78AFF",
    shadowOpacity: 0.6,
    shadowRadius: 16,
  },

  calendarTop: {
    height: 28,
    backgroundColor: "#A995F2",
    borderTopLeftRadius: 13,
    borderTopRightRadius: 13,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },

  ringLeft: {
    width: 7,
    height: 20,
    backgroundColor: "#E8E1FF",
    borderRadius: 5,
    marginTop: -14,
    borderWidth: 1,
    borderColor: "#8170C5",
  },

  ringRight: {
    width: 7,
    height: 20,
    backgroundColor: "#E8E1FF",
    borderRadius: 5,
    marginTop: -14,
    borderWidth: 1,
    borderColor: "#8170C5",
  },

  calendarBody: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 5,
  },

  calendarCell: {
    width: 27,
    height: 25,
    borderRadius: 5,
    backgroundColor: "#B8ADEE",
    alignItems: "center",
    justifyContent: "center",
  },

  selectedCell: {
    backgroundColor: "#806BD1",
  },

  calendarNumber: {
    color: "#40366F",
    fontSize: 10,
    fontWeight: "600",
  },

  selectedNumber: {
    color: "#FFFFFF",
  },

  clock: {
    position: "absolute",
    right: 8,
    bottom: 20,
    width: 58,
    height: 58,
    borderRadius: 30,
    backgroundColor: "#B6A5FF",
    borderWidth: 4,
    borderColor: "#E6DFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
    shadowColor: "#A78AFF",
    shadowOpacity: 0.6,
    shadowRadius: 12,
  },

  clockFace: {
    width: 39,
    height: 39,
    borderRadius: 20,
    backgroundColor: "#EDE9FF",
    alignItems: "center",
    justifyContent: "center",
  },

  clockHandVertical: {
    position: "absolute",
    width: 2,
    height: 12,
    backgroundColor: "#6555A8",
    top: 7,
    borderRadius: 2,
  },

  clockHandHorizontal: {
    position: "absolute",
    width: 10,
    height: 2,
    backgroundColor: "#6555A8",
    right: 7,
    top: 18,
    borderRadius: 2,
  },

  illustrationSparkle: {
    position: "absolute",
    left: 5,
    top: 50,
    color: "#D7C5FF",
    fontSize: 22,
  },

  illustrationSparkleTwo: {
    position: "absolute",
    right: 5,
    top: 30,
    color: "#D7C5FF",
    fontSize: 17,
  },

  /* Date Stars */

  dateStarOne: {
    position: "absolute",
    top: 5,
    left: 5,
    color: "#E3C7FF",
    fontSize: 23,
    textShadowColor: "#C69AFF",
    textShadowRadius: 10,
  },

  dateOne: {
    position: "absolute",
    top: 30,
    left: 0,
    color: "#D8C5FF",
    fontSize: 10,
  },

  dateStarTwo: {
    position: "absolute",
    top: 0,
    right: 5,
    color: "#FFFFFF",
    fontSize: 20,
    textShadowColor: "#B99AFF",
    textShadowRadius: 10,
  },

  dateTwo: {
    position: "absolute",
    top: 25,
    right: 0,
    color: "#D8C5FF",
    fontSize: 10,
  },

  dateStarThree: {
    position: "absolute",
    bottom: 15,
    left: 0,
    color: "#C7A8FF",
    fontSize: 22,
    textShadowColor: "#B99AFF",
    textShadowRadius: 10,
  },

  dateThree: {
    position: "absolute",
    bottom: 0,
    left: 5,
    color: "#D8C5FF",
    fontSize: 10,
  },

  dateStarFour: {
    position: "absolute",
    bottom: 40,
    right: 0,
    color: "#FFFFFF",
    fontSize: 20,
    textShadowColor: "#B99AFF",
    textShadowRadius: 10,
  },

  dateFour: {
    position: "absolute",
    bottom: 20,
    right: 0,
    color: "#D8C5FF",
    fontSize: 10,
  },

  /* Animated Time Capsule */

  capsule: {
    position: "absolute",
    left: 2,
    bottom: 75,
    width: 43,
    height: 19,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#E7D9FF",
    flexDirection: "row",
    overflow: "hidden",
    elevation: 12,
    shadowColor: "#C59AFF",
    shadowOpacity: 1,
    shadowRadius: 12,
  },

  capsuleLeft: {
    flex: 1,
    backgroundColor: "#B9A2FF",
    borderRightWidth: 1,
    borderRightColor: "#806BD1",
  },

  capsuleRight: {
    flex: 1,
    backgroundColor: "#806BD1",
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
});
