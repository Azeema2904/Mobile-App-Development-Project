//splash screen
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Animated,
  Easing,
  Dimensions,
} from "react-native";

import { router } from "expo-router";
import { useEffect, useRef } from "react";

const { width } = Dimensions.get("window");

export default function ReliveMemoriesScreen() {

  // Animation values
  const shooting = useRef(new Animated.Value(0)).current;
  const blastScale = useRef(new Animated.Value(0)).current;
  const blastOpacity = useRef(new Animated.Value(0)).current;

  const cardAnimations = useRef(
    Array.from({ length: 6 }, () => new Animated.Value(0))
  ).current;

  useEffect(() => {

    Animated.sequence([

      // Shooting star animation
      Animated.delay(700),

      Animated.timing(shooting, {
        toValue: 1,
        duration: 1200,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),

      // Blast effect
      Animated.parallel([
        Animated.timing(blastScale, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),

        Animated.sequence([
          Animated.timing(blastOpacity, {
            toValue: 1,
            duration: 150,
            useNativeDriver: true,
          }),
          Animated.timing(blastOpacity, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
      ]),

      // Memory cards appearing one by one
      Animated.stagger(
        130,
        cardAnimations.map((value) =>
          Animated.spring(value, {
            toValue: 1,
            friction: 5,
            tension: 60,
            useNativeDriver: true,
          })
        )
      ),

    ]).start();

  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#080D24" />

      {/* Stars */}
      <View style={[styles.star, { top: 75, left: 45 }]} />
      <View style={[styles.star, { top: 130, right: 55 }]} />
      <View style={[styles.star, { top: 210, left: 85 }]} />
      <View style={[styles.star, { top: 300, right: 35 }]} />
      <View style={[styles.star, { top: 390, left: 40 }]} />
      <View style={[styles.star, { top: 455, right: 85 }]} />

      {/* Shooting Star */}
      <Animated.View
        style={[
          styles.shootingStar,
          {
            opacity: shooting.interpolate({
              inputRange: [0, 0.1, 0.85, 1],
              outputRange: [0, 1, 1, 0],
            }),

            transform: [
              {
                translateX: shooting.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-50, width * 0.75],
                }),
              },
              {
                translateY: shooting.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-30, 190],
                }),
              },
              {
                rotate: "35deg",
              },
            ],
          },
        ]}
      >
        <View style={styles.starTrail} />
        <Text style={styles.shootingStarIcon}>✦</Text>
      </Animated.View>

      {/* Blast Effect */}
      <Animated.View
        style={[
          styles.blast,
          {
            opacity: blastOpacity,
            transform: [
              {
                scale: blastScale.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.2, 2.5],
                }),
              },
            ],
          },
        ]}
      />

           {/* Floating Memory Cards */}
      {[
        // Left side - 3 cards
        { emoji: "♡", text: "Love", left: 8, top: 35 },
        { emoji: "✦", text: "Dreams", left: 8, top: 190 },
        { emoji: "☾", text: "Moments", left: 8, top: 105 },

        // Right side - 3 cards
        { emoji: "✉", text: "Dear Me", right: 8, top: 45 },
        { emoji: "♡", text: "Forever", right: 8, top: 185 },
        { emoji: "✉", text: "Memories", right: 8, top: 115 },
      ].map((item, index) => (
        <Animated.View
          key={index}
          style={[
            styles.memoryCard,
            {
              left: item.left,
              right: item.right,
              top: item.top,

              opacity: cardAnimations[index],

              transform: [
                {
                  scale: cardAnimations[index].interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.2, 1],
                  }),
                },
                {
                  translateY: cardAnimations[index].interpolate({
                    inputRange: [0, 1],
                    outputRange: [40, 0],
                  }),
                },
                {
                  rotate: index % 2 === 0 ? "-10deg" : "10deg",
                },
              ],
            },
          ]}
        >
          <Text style={styles.memoryEmoji}>{item.emoji}</Text>
          <Text style={styles.memoryText}>{item.text}</Text>
        </Animated.View>
      ))}
      {/* Illustration */}
      <View style={styles.illustration}>
        <View style={styles.glow} />

        <View style={styles.photoBack}>
          <View style={styles.photoBackInner} />
        </View>

        <View style={styles.photo}>
          <View style={styles.photoImage}>
            <Text style={styles.moon}>☾</Text>
            <Text style={styles.mountains}>⌁</Text>
          </View>
          <Text style={styles.photoCaption}>A beautiful memory</Text>
        </View>

        <View style={styles.smallPhoto}>
          <Text style={styles.smallHeart}>♡</Text>
        </View>

        <Text style={styles.sparkle}>✦</Text>
        <Text style={styles.sparkleTwo}>✧</Text>
        <Text style={styles.sparkleThree}>✦</Text>
      </View>

      {/* Curved arrow */}
      <Text style={styles.arrow}>↝</Text>

      {/* Text */}
      <View style={styles.textContainer}>
        <Text style={styles.heading}>Relive Your Memories</Text>

        <Text style={styles.subtitle}>
          Open your memory capsules and travel back to
          your most precious moments.
        </Text>
      </View>

      {/* Page indicators */}
      <View style={styles.dots}>
        <View style={styles.dot} />
        <View style={styles.dot} />
        <View style={styles.dotActive} />
      </View>

      {/* Let's Go Button */}
      <TouchableOpacity
        style={styles.letsGoButton}
        onPress={() => router.push("/signup")}
      >
        <Text style={styles.letsGoText}>Let's Go</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#080D24",
    alignItems: "center",
    overflow: "hidden",
  },

  star: {
    position: "absolute",
    width: 4,
    height: 4,
    borderRadius: 5,
    backgroundColor: "#FFFFFF",
    opacity: 0.8,
  },

  // Shooting star
  shootingStar: {
    position: "absolute",
    top: 65,
    left: 0,
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
  },

  shootingStarIcon: {
    fontSize: 28,
    color: "#FFFFFF",
    textShadowColor: "#65DDF5",
    textShadowRadius: 15,
  },

  starTrail: {
    width: 65,
    height: 3,
    backgroundColor: "#65DDF5",
    borderRadius: 10,
    opacity: 0.8,
  },

  // Blast
  blast: {
    position: "absolute",
    top: 240,
    left: width / 2 - 45,
    width: 90,
    height: 90,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: "#8EEBFF",
    backgroundColor: "#B8A9FF",
    zIndex: 2,
  },

  // Memory cards
  memoryCard: {
    position: "absolute",
    width: 75,
    height: 85,
    backgroundColor: "#F0EDF5",
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 5,
    elevation: 10,
    borderWidth: 2,
    borderColor: "#B8A9FF",
  },

  memoryEmoji: {
    fontSize: 27,
    color: "#7C70BB",
  },

  memoryText: {
    fontSize: 9,
    color: "#33334A",
    fontWeight: "bold",
    marginTop: 5,
  },

  // Illustration
  illustration: {
    width: 280,
    height: 280,
    marginTop: 105,
    alignItems: "center",
    justifyContent: "center",
  },

  glow: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 120,
    backgroundColor: "#263C79",
    opacity: 0.35,
  },

  photoBack: {
    position: "absolute",
    width: 155,
    height: 185,
    backgroundColor: "#B7B5D8",
    borderRadius: 8,
    transform: [{ rotate: "13deg" }],
    left: 65,
    top: 45,
  },

  photoBackInner: {
    flex: 1,
    margin: 9,
    backgroundColor: "#384B75",
  },

  photo: {
    width: 155,
    height: 190,
    padding: 9,
    paddingBottom: 12,
    backgroundColor: "#F0EDF5",
    borderRadius: 7,
    transform: [{ rotate: "-9deg" }],
    alignItems: "center",
    elevation: 12,
  },

  photoImage: {
    width: "100%",
    height: 125,
    backgroundColor: "#344D79",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
  },

  moon: {
    color: "#F9E6A7",
    fontSize: 35,
    alignSelf: "flex-end",
  },

  mountains: {
    color: "#B7C9E9",
    fontSize: 65,
  },

  photoCaption: {
    color: "#33334A",
    fontSize: 10,
    marginTop: 9,
  },

  smallPhoto: {
    position: "absolute",
    right: 15,
    bottom: 25,
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: "#AFA6E8",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#E4DFFF",
  },

  smallHeart: {
    fontSize: 30,
    color: "#FFFFFF",
  },

  sparkle: {
    position: "absolute",
    top: 15,
    left: 35,
    fontSize: 28,
    color: "#8EEBFF",
  },

  sparkleTwo: {
    position: "absolute",
    top: 70,
    right: 10,
    fontSize: 25,
    color: "#FFFFFF",
  },

  sparkleThree: {
    position: "absolute",
    bottom: 15,
    left: 35,
    fontSize: 22,
    color: "#A9A0FF",
  },

  arrow: {
    position: "absolute",
    top: 365,
    right: 65,
    color: "#65DDF5",
    fontSize: 45,
    transform: [{ rotate: "15deg" }],
  },

  textContainer: {
    position: "absolute",
    bottom: 165,
    width: "85%",
    alignItems: "center",
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "bold",
    textAlign: "center",
  },

  subtitle: {
    color: "#B9C0D9",
    fontSize: 14,
    lineHeight: 23,
    textAlign: "center",
    marginTop: 15,
    paddingHorizontal: 8,
  },

  dots: {
    position: "absolute",
    bottom: 75,
    left: 35,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: "#68708F",
  },

  dotActive: {
    width: 22,
    height: 7,
    borderRadius: 5,
    backgroundColor: "#B8A9FF",
  },

  letsGoButton: {
    position: "absolute",
    bottom: 55,
    alignSelf: "center",
    width: 180,
    height: 55,
    borderRadius: 30,
    backgroundColor: "#B8A9FF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
  },

  letsGoText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },

});
