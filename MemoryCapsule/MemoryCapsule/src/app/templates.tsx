import React, { useMemo, useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  Image,
  StatusBar,
  Animated,
  Easing,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTheme } from "../context/ThemeContext";

// PHOTO DESIGN TEMPLATES
const designTemplates = [
  {
    id: "love",
    title: "Love Letter",
    category: "Love",
    description: "A beautiful romantic memory design",
    message: "Every moment with you is a memory I treasure.",
    image:
      "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=1000",
    stickers: ["❤️", "✨", "🌹"],
  },
  {
    id: "family",
    title: "Family Memories",
    category: "Family",
    description: "Keep your family moments together",
    message: "Family is where beautiful memories begin.",
    image:
      "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=1000",
    stickers: ["🏡", "❤️", "🌸"],
  },
  {
    id: "birthday",
    title: "Birthday Wishes",
    category: "Birthday",
    description: "A colorful birthday photo design",
    message: "Another year, another beautiful memory!",
    image:
      "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=1000",
    stickers: ["🎂", "🎈", "🎉"],
  },
  {
    id: "friends",
    title: "Best Friends Forever",
    category: "Friendship",
    description: "Celebrate your favorite people",
    message: "Friends make ordinary days unforgettable.",
    image:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1000",
    stickers: ["💗", "⭐", "🦋"],
  },
  {
    id: "graduation",
    title: "Graduation Day",
    category: "Graduation",
    description: "Celebrate your achievements",
    message: "One chapter ends, another begins.",
    image:
      "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1000",
    stickers: ["🎓", "✨", "🏆"],
  },
  {
    id: "future",
    title: "Letter to My Future Self",
    category: "Personal",
    description: "A design for your personal memories",
    message: "Dear future me, remember how far you have come.",
    image:
      "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1000",
    stickers: ["💌", "🌙", "⭐"],
  },
  {
    id: "special",
    title: "A Special Day",
    category: "Special",
    description: "Save a moment worth remembering",
    message: "Some moments deserve to last forever.",
    image:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1000",
    stickers: ["🌸", "✨", "💫"],
  },
];

// CAPSULE TEMPLATES
const capsuleTemplates = [
  {
    id: "love-capsule",
    title: "Love Capsule",
    category: "Love",
    description: "A romantic design for special memories",
    image:
      "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=1000",
    letter:
      "My love, every moment spent with you becomes a beautiful memory. I hope when we open this capsule, we remember all the happiness, laughter and love we shared.",
    specialMessage:
      "Every moment with you is a memory I treasure. ❤️",
    photoInscription: "Our beautiful moments together",
  },
  {
    id: "family-capsule",
    title: "Family Capsule",
    category: "Family",
    description: "Keep precious family memories safe",
    image:
      "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=1000",
    letter:
      "Dear family, these memories remind us of the love, support and happiness we share. May we always stay together and create many more beautiful moments.",
    specialMessage:
      "Family is where beautiful memories begin. ❤️",
    photoInscription: "Our precious family moments",
  },
  {
    id: "birthday-capsule",
    title: "Birthday Capsule",
    category: "Special Day",
    description: "Remember a wonderful birthday",
    image:
      "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=1000",
    letter:
      "Today was a special day filled with smiles, laughter, surprises and unforgettable moments. I hope we always remember how wonderful this celebration was.",
    specialMessage:
      "Another year, another beautiful memory! 🎂",
    photoInscription: "A birthday to remember",
  },
  {
    id: "friendship-capsule",
    title: "Friendship Capsule",
    category: "Friends",
    description: "Save memories with your best friends",
    image:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1000",
    letter:
      "Dear friends, life becomes more beautiful because of people like you. These memories capture our laughter, adventures and special moments together.",
    specialMessage:
      "Friends make ordinary days unforgettable. 💗",
    photoInscription: "Memories with my favorite people",
  },
  {
    id: "graduation-capsule",
    title: "Graduation Capsule",
    category: "Special Day",
    description: "Remember your achievement forever",
    image:
      "https://www.bing.com/images/search?view=detailV2&ccid=iJjIRKe4&id=84A925264EE3BC613CDB876CE369AB53A4F24B54&thid=OIP.iJjIRKe4UR--yr6sUrPpEgHaF7&mediaurl=https%3a%2f%2fimg.freepik.com%2fpremium-photo%2fgraduation-ceremony-with-students-caps-gowns-proudly-holding-their-diplomas_741910-47668.jpg%3fw%3d2000&cdnurl=https%3a%2f%2fth.bing.com%2fth%2fid%2fR.8898c844a7b8511fbecabeac52b3e912%3frik%3dVEvypFOraeNshw%26pid%3dImgRaw%26r%3d0&exph=1600&expw=2000&q=graduation&FORM=IRPRST&ck=E92026030990814B6887B70370699E62&selectedIndex=2&itb=0",
    letter:
      "Today marks an important achievement. Every challenge, every lesson and every effort brought us here. May this memory remind us to keep dreaming and growing.",
    specialMessage:
      "One chapter ends, another begins. 🎓",
    photoInscription: "A milestone worth remembering",
  },
];

const designCategories = [
  "All",
  "Love",
  "Family",
  "Birthday",
  "Friendship",
  "Graduation",
  "Personal",
  "Special",
];

// Animated background stars
const backgroundStars = [
  { left: "8%", top: "12%", size: 3, duration: 2200, delay: 0 },
  { left: "25%", top: "24%", size: 2, duration: 2800, delay: 400 },
  { left: "78%", top: "10%", size: 3, duration: 2500, delay: 800 },
  { left: "90%", top: "30%", size: 2, duration: 3200, delay: 200 },
  { left: "14%", top: "47%", size: 2, duration: 2600, delay: 700 },
  { left: "70%", top: "55%", size: 3, duration: 3000, delay: 300 },
  { left: "45%", top: "68%", size: 2, duration: 2400, delay: 900 },
  { left: "85%", top: "82%", size: 3, duration: 2900, delay: 500 },
  { left: "30%", top: "90%", size: 2, duration: 2700, delay: 100 },
];

export default function TemplatesScreen() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [previewTemplate, setPreviewTemplate] = useState<string | null>(
    null
  );

  const { colors, darkMode } = useTheme();
  const palette: any = colors;

  const theme = {
    background:
      palette.background || (darkMode ? "#080B24" : "#F5F1FF"),
    middle: darkMode ? "#17113D" : "#EEE7FF",
    card: palette.card || (darkMode ? "#17113D" : "#FFFFFF"),
    cardLight: palette.cardLight || (darkMode ? "#29234D" : "#EEE7FF"),
    border: palette.border || (darkMode ? "#49406D" : "#D8CDEB"),
    text:
      palette.text || palette.white || (darkMode ? "#FFFFFF" : "#241B3B"),
    secondary:
      palette.secondaryText ||
      palette.muted ||
      (darkMode ? "#AAA3C8" : "#625775"),
    lavender: palette.lavender || "#D8B4FE",
    button: palette.button || (darkMode ? "#D8B4FE" : "#8065B5"),
  };

  const styles = useMemo(
    () => createStyles(theme, darkMode),
    [darkMode, colors]
  );

  const filteredTemplates =
    selectedCategory === "All"
      ? designTemplates
      : designTemplates.filter(
          (item) => item.category === selectedCategory
        );

  const createOwnDesign = () => {
    router.push({
      pathname: "/template-editor",
      params: {
        mode: "gallery",
        title: "My Design",
      },
    });
  };

  const editPhotoTemplate = (
    template: (typeof designTemplates)[number]
  ) => {
    router.push({
      pathname: "/template-editor",
      params: {
        mode: "gallery",
        templateId: template.id,
        title: template.title,
        category: template.category,
        message: template.message,
        image: template.image,
        stickers: JSON.stringify(template.stickers),
      },
    });
  };

  const selectCapsuleTemplate = (
    template: (typeof capsuleTemplates)[number]
  ) => {
    router.push({
      pathname: "/template-editor",
      params: {
        mode: "capsule",
        capsuleTemplateId: template.id,
        capsuleTemplateTitle: template.title,
        capsuleTemplateCategory: template.category,
        capsuleTemplateImage: template.image,
        capsuleTemplateLetter: template.letter,
        capsuleTemplateMessage: template.specialMessage,
        capsuleTemplateInscription: template.photoInscription,
      },
    });
  };

  return (
    <LinearGradient
      colors={[theme.background, theme.middle, theme.background]}
      style={styles.container}
    >
      <StatusBar barStyle={darkMode ? "light-content" : "dark-content"} />

      {/* Animated background layer */}
      <AnimatedBackground darkMode={darkMode} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <AnimatedTouchable
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={22} color={theme.text} />
          </AnimatedTouchable>

          <View style={styles.headerText}>
            <Text style={styles.heading}>Creative Studio</Text>
            <Text style={styles.subheading}>
              Create designs and preserve memories
            </Text>
          </View>
        </View>

        {/* CREATE YOUR OWN DESIGN */}
        <View style={styles.ownDesignCard}>
          <LinearGradient
            colors={
              darkMode
                ? ["#30215B", "#17113D", "#251744"]
                : ["#E7D9FF", "#F7F1FF", "#EDE2FF"]
            }
            style={styles.ownDesignGradient}
          >
            <View style={styles.ownDesignIcon}>
              <Ionicons
                name="color-palette-outline"
                size={34}
                color={darkMode ? "#E9C9FF" : "#8060BD"}
              />
            </View>

            <Text style={styles.ownDesignTitle}>
              Create My Own Design
            </Text>

            <Text style={styles.ownDesignDescription}>
              Start with a blank canvas and create something beautiful.
            </Text>

            <AnimatedTouchable
              style={styles.createButton}
              onPress={createOwnDesign}
            >
              <Text style={styles.createButtonText}>Start Creating</Text>
              <Ionicons
                name="arrow-forward"
                size={18}
                color="#FFFFFF"
              />
            </AnimatedTouchable>
          </LinearGradient>
        </View>

        {/* PHOTO DESIGN TEMPLATES */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Photo Design Templates
            </Text>
            <Text style={styles.sectionSubtitle}>
              Customize designs and save them in My Gallery
            </Text>
          </View>

          <Ionicons
            name="images-outline"
            size={25}
            color={theme.lavender}
          />
        </View>

        {/* CATEGORY FILTERS */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
        >
          {designCategories.map((category) => (
            <AnimatedTouchable
              key={category}
              style={[
                styles.categoryButton,
                selectedCategory === category && styles.selectedCategory,
              ]}
              onPress={() => {
                setSelectedCategory(category);
                setPreviewTemplate(null);
              }}
            >
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === category &&
                    styles.selectedCategoryText,
                ]}
              >
                {category}
              </Text>
            </AnimatedTouchable>
          ))}
        </ScrollView>

        {/* DESIGN TEMPLATE CARDS */}
        {filteredTemplates.map((template, index) => (
          <AnimatedCard key={template.id} index={index}>
            <View style={styles.templateCard}>
              <AnimatedTouchable
                activeOpacity={0.9}
                onPress={() =>
                  setPreviewTemplate(
                    previewTemplate === template.id ? null : template.id
                  )
                }
              >
                <ImageBackground
                  source={{ uri: template.image }}
                  style={styles.templateImage}
                  imageStyle={styles.imageRadius}
                >
                  <LinearGradient
                    colors={[
                      "transparent",
                      "rgba(8,11,36,0.25)",
                      "rgba(8,11,36,0.95)",
                    ]}
                    style={styles.imageOverlay}
                  >
                    <View style={styles.templateTag}>
                      <Text style={styles.templateTagText}>
                        {template.category}
                      </Text>
                    </View>

                    <View>
                      <Text style={styles.templateTitle}>
                        {template.title}
                      </Text>
                      <Text style={styles.templateDescription}>
                        {template.description}
                      </Text>
                    </View>

                    <View style={styles.previewLabel}>
                      <Ionicons
                        name="eye-outline"
                        size={16}
                        color="#FFFFFF"
                      />
                      <Text style={styles.previewLabelText}>
                        {previewTemplate === template.id
                          ? "Hide Preview"
                          : "Preview"}
                      </Text>
                    </View>
                  </LinearGradient>
                </ImageBackground>
              </AnimatedTouchable>

              {/* INLINE PREVIEW */}
              {previewTemplate === template.id && (
                <View style={styles.previewContainer}>
                  <Text style={styles.previewHeading}>
                    Design Preview
                  </Text>

                  <Image
                    source={{ uri: template.image }}
                    style={styles.previewMainImage}
                  />

                  <Text style={styles.previewMessage}>
                    {template.message}
                  </Text>

                  <View style={styles.stickerRow}>
                    {template.stickers.map((sticker, stickerIndex) => (
                      <Text key={stickerIndex} style={styles.sticker}>
                        {sticker}
                      </Text>
                    ))}
                  </View>

                  <Text style={styles.previewNote}>
                    Use this ready-made design with its original photos,
                    text and decorations, or customize it in the editor.
                  </Text>

                  <AnimatedTouchable
                    style={styles.editButton}
                    onPress={() => editPhotoTemplate(template)}
                  >
                    <Ionicons
                      name="brush-outline"
                      size={19}
                      color="#FFFFFF"
                    />
                    <Text style={styles.editButtonText}>
                      Use Template
                    </Text>
                  </AnimatedTouchable>
                </View>
              )}
            </View>
          </AnimatedCard>
        ))}

        {/* CAPSULE TEMPLATES */}
        <View style={styles.capsuleSection}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Capsule Templates</Text>
              <Text style={styles.sectionSubtitle}>
                Choose a design for your time capsule
              </Text>
            </View>

            <Ionicons
              name="lock-closed-outline"
              size={25}
              color="#D5A94F"
            />
          </View>

          <View style={styles.capsuleInfo}>
            <Ionicons
              name="information-circle-outline"
              size={19}
              color={theme.lavender}
            />
            <Text style={styles.capsuleInfoText}>
              Choose a ready-made capsule and customize its original
              writing, message and pictures.
            </Text>
          </View>

          {capsuleTemplates.map((template, index) => (
            <AnimatedCard key={template.id} index={index}>
              <View style={styles.capsuleCard}>
                <Image
                  source={{ uri: template.image }}
                  style={styles.capsuleImage}
                />

                <View style={styles.capsuleDetails}>
                  <Text style={styles.capsuleTitle}>
                    {template.title}
                  </Text>
                  <Text style={styles.capsuleDescription}>
                    {template.description}
                  </Text>

                  <AnimatedTouchable
                    style={styles.capsuleButton}
                    onPress={() => selectCapsuleTemplate(template)}
                  >
                    <Text style={styles.capsuleButtonText}>
                      Customize Capsule Template
                    </Text>
                    <Ionicons
                      name="arrow-forward"
                      size={16}
                      color="#D5A94F"
                    />
                  </AnimatedTouchable>
                </View>
              </View>
            </AnimatedCard>
          ))}
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Ionicons
            name="sparkles"
            size={17}
            color={theme.lavender}
          />
          <Text style={styles.footerText}>
            Make memories beautiful. Keep them forever.
          </Text>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

// ======================================================
// ANIMATED BACKGROUND
// ======================================================

function AnimatedBackground({ darkMode }: { darkMode: boolean }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {backgroundStars.map((star, index) => (
        <TwinklingStar key={index} star={star} darkMode={darkMode} />
      ))}

      <FloatingMemoryCard
        style={{ top: "17%", left: "-13%" }}
        delay={0}
        darkMode={darkMode}
      />
      <FloatingMemoryCard
        style={{ top: "54%", right: "-12%" }}
        delay={1100}
        darkMode={darkMode}
      />

      <View
        style={[
          backgroundStyles.glow,
          {
            top: "28%",
            left: "-25%",
            backgroundColor: darkMode
              ? "rgba(126, 87, 194, 0.12)"
              : "rgba(168, 130, 224, 0.12)",
          },
        ]}
      />
      <View
        style={[
          backgroundStyles.glow,
          {
            bottom: "8%",
            right: "-25%",
            backgroundColor: darkMode
              ? "rgba(83, 106, 191, 0.10)"
              : "rgba(190, 160, 235, 0.14)",
          },
        ]}
      />
    </View>
  );
}

function TwinklingStar({
  star,
  darkMode,
}: {
  star: (typeof backgroundStars)[number];
  darkMode: boolean;
}) {
  const opacity = useRef(new Animated.Value(0.25)).current;
  const scale = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 1,
            duration: star.duration,
            delay: star.delay,
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1.4,
            duration: star.duration,
            delay: star.delay,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 0.2,
            duration: star.duration,
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 0.7,
            duration: star.duration,
            useNativeDriver: true,
          }),
        ]),
      ])
    );

    animation.start();
    return () => animation.stop();
  }, [opacity, scale, star.duration, star.delay]);

  return (
    <Animated.View
      style={[
        backgroundStyles.star,
        {
          left: star.left,
          top: star.top,
          width: star.size,
          height: star.size,
          opacity,
          transform: [{ scale }],
          backgroundColor: darkMode ? "#E8D7FF" : "#9874C7",
        },
      ]}
    />
  );
}

function FloatingMemoryCard({
  style,
  delay,
  darkMode,
}: {
  style: any;
  delay: number;
  darkMode: boolean;
}) {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.sequence([
            Animated.timing(translateY, {
              toValue: -17,
              duration: 2600,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true,
            }),
            Animated.timing(translateY, {
              toValue: 0,
              duration: 2600,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(opacity, {
              toValue: 0.8,
              duration: 2600,
              useNativeDriver: true,
            }),
            Animated.timing(opacity, {
              toValue: 0.35,
              duration: 2600,
              useNativeDriver: true,
            }),
          ]),
        ]),
      ])
    );

    animation.start();
    return () => animation.stop();
  }, [delay, opacity, translateY]);

  return (
    <Animated.View
      style={[
        backgroundStyles.floatingCard,
        style,
        {
          opacity,
          transform: [{ translateY }, { rotate: "-12deg" }],
          backgroundColor: darkMode
            ? "rgba(216,180,254,0.07)"
            : "rgba(128,96,189,0.06)",
          borderColor: darkMode
            ? "rgba(216,180,254,0.13)"
            : "rgba(128,96,189,0.12)",
        },
      ]}
    >
      <View
        style={[
          backgroundStyles.cardLine,
          {
            backgroundColor: darkMode
              ? "rgba(216,180,254,0.22)"
              : "rgba(128,96,189,0.18)",
          },
        ]}
      />
      <View
        style={[
          backgroundStyles.cardLineShort,
          {
            backgroundColor: darkMode
              ? "rgba(216,180,254,0.15)"
              : "rgba(128,96,189,0.12)",
          },
        ]}
      />
      <Text style={backgroundStyles.cardSparkle}>✦</Text>
    </Animated.View>
  );
}

// ======================================================
// BUTTON PRESS ANIMATION
// ======================================================

function AnimatedTouchable({
  children,
  style,
  onPress,
  activeOpacity = 0.85,
}: {
  children: React.ReactNode;
  style?: any;
  onPress?: () => void;
  activeOpacity?: number;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (value: number) => {
    Animated.spring(scale, {
      toValue: value,
      speed: 35,
      bounciness: 5,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <TouchableOpacity
        activeOpacity={activeOpacity}
        onPress={onPress}
        onPressIn={() => animateTo(0.96)}
        onPressOut={() => animateTo(1)}
      >
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
}

// ======================================================
// ANIMATED CARD ENTRANCE
// ======================================================

function AnimatedCard({
  children,
  index,
}: {
  children: React.ReactNode;
  index: number;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 550,
        delay: Math.min(index * 90, 450),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 550,
        delay: Math.min(index * 90, 450),
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    animation.start();
    return () => animation.stop();
  }, [index, opacity, translateY]);

  return (
    <Animated.View
      style={{
        opacity,
        transform: [{ translateY }],
      }}
    >
      {children}
    </Animated.View>
  );
}

// ======================================================
// BACKGROUND STYLES
// ======================================================

const backgroundStyles = StyleSheet.create({
  star: {
    position: "absolute",
    borderRadius: 20,
  },
  glow: {
    position: "absolute",
    width: 250,
    height: 250,
    borderRadius: 150,
  },
  floatingCard: {
    position: "absolute",
    width: 145,
    height: 105,
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    justifyContent: "center",
  },
  cardLine: {
    height: 5,
    width: "72%",
    borderRadius: 5,
    marginBottom: 10,
  },
  cardLineShort: {
    height: 4,
    width: "48%",
    borderRadius: 5,
  },
  cardSparkle: {
    position: "absolute",
    right: 14,
    bottom: 10,
    color: "rgba(216,180,254,0.45)",
    fontSize: 17,
  },
});

// ======================================================
// DYNAMIC STYLES - DARK AND LIGHT MODE
// ======================================================

const createStyles = (theme: any, darkMode: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },

    scrollContent: {
      padding: 20,
      paddingBottom: 45,
    },

    header: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 35,
      marginBottom: 25,
    },

    backButton: {
      width: 43,
      height: 43,
      borderRadius: 14,
      backgroundColor: theme.cardLight,
      justifyContent: "center",
      alignItems: "center",
      marginRight: 14,
    },

    headerText: {
      flex: 1,
    },

    heading: {
      color: theme.text,
      fontSize: 25,
      fontWeight: "bold",
    },

    subheading: {
      color: theme.secondary,
      fontSize: 12,
      marginTop: 5,
    },

    ownDesignCard: {
      borderRadius: 22,
      overflow: "hidden",
      marginBottom: 32,
      borderWidth: 1,
      borderColor: theme.border,
    },

    ownDesignGradient: {
      padding: 22,
    },

    ownDesignIcon: {
      width: 58,
      height: 58,
      borderRadius: 18,
      backgroundColor: darkMode
        ? "rgba(216,180,254,0.14)"
        : "rgba(128,96,189,0.12)",
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 15,
    },

    ownDesignTitle: {
      color: darkMode ? "#FFFFFF" : "#30215B",
      fontSize: 21,
      fontWeight: "bold",
    },

    ownDesignDescription: {
      color: darkMode ? "#C4B9DB" : "#625775",
      fontSize: 13,
      lineHeight: 20,
      marginTop: 8,
      marginBottom: 18,
    },

    createButton: {
      backgroundColor: darkMode ? "#E4C4FF" : "#8060BD",
      borderRadius: 13,
      paddingVertical: 13,
      paddingHorizontal: 17,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      alignSelf: "flex-start",
      gap: 9,
    },

    createButtonText: {
      color: darkMode ? "#17113D" : "#FFFFFF",
      fontWeight: "bold",
      fontSize: 14,
    },

    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 16,
    },

    sectionTitle: {
      color: theme.text,
      fontSize: 19,
      fontWeight: "bold",
    },

    sectionSubtitle: {
      color: theme.secondary,
      fontSize: 11,
      marginTop: 5,
    },

    categoryScroll: {
      marginBottom: 18,
    },

    categoryButton: {
      paddingHorizontal: 16,
      paddingVertical: 9,
      borderRadius: 20,
      backgroundColor: theme.cardLight,
      marginRight: 9,
      borderWidth: 1,
      borderColor: theme.border,
    },

    selectedCategory: {
      backgroundColor: darkMode ? "#D8B4FE" : "#8060BD",
      borderColor: "transparent",
    },

    categoryText: {
      color: theme.secondary,
      fontSize: 12,
    },

    selectedCategoryText: {
      color: "#FFFFFF",
      fontWeight: "bold",
    },

    templateCard: {
      backgroundColor: theme.card,
      borderRadius: 19,
      overflow: "hidden",
      marginBottom: 19,
      borderWidth: 1,
      borderColor: theme.border,
    },

    templateImage: {
      height: 215,
      justifyContent: "flex-end",
    },

    imageRadius: {
      borderRadius: 19,
    },

    imageOverlay: {
      flex: 1,
      justifyContent: "space-between",
      padding: 16,
    },

    templateTag: {
      alignSelf: "flex-start",
      backgroundColor: "rgba(216,180,254,0.9)",
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
    },

    templateTagText: {
      color: "#17113D",
      fontSize: 11,
      fontWeight: "bold",
    },

    templateTitle: {
      color: "#FFFFFF",
      fontSize: 20,
      fontWeight: "bold",
    },

    templateDescription: {
      color: "#E1D9F0",
      fontSize: 12,
      marginTop: 5,
    },

    previewLabel: {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-end",
      gap: 6,
      marginTop: 10,
    },

    previewLabelText: {
      color: "#FFFFFF",
      fontSize: 12,
    },

    previewContainer: {
      padding: 16,
      backgroundColor: theme.cardLight,
    },

    previewHeading: {
      color: theme.lavender,
      fontSize: 16,
      fontWeight: "bold",
      marginBottom: 12,
    },

    previewMainImage: {
      width: "100%",
      height: 190,
      borderRadius: 13,
    },

    previewMessage: {
      color: theme.text,
      fontSize: 15,
      textAlign: "center",
      lineHeight: 23,
      marginTop: 15,
    },

    stickerRow: {
      flexDirection: "row",
      justifyContent: "center",
      gap: 16,
      marginTop: 13,
    },

    sticker: {
      fontSize: 25,
    },

    previewNote: {
      color: theme.secondary,
      fontSize: 11,
      textAlign: "center",
      lineHeight: 18,
      marginTop: 13,
    },

    editButton: {
      backgroundColor: theme.button,
      padding: 13,
      borderRadius: 12,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 8,
      marginTop: 16,
    },

    editButtonText: {
      color: "#FFFFFF",
      fontWeight: "bold",
      fontSize: 14,
    },

    capsuleSection: {
      marginTop: 22,
    },

    capsuleInfo: {
      flexDirection: "row",
      alignItems: "flex-start",
      backgroundColor: theme.cardLight,
      padding: 12,
      borderRadius: 12,
      marginBottom: 17,
      gap: 9,
      borderWidth: 1,
      borderColor: theme.border,
    },

    capsuleInfoText: {
      flex: 1,
      color: theme.secondary,
      fontSize: 11,
      lineHeight: 17,
    },

    capsuleCard: {
      flexDirection: "row",
      backgroundColor: theme.card,
      borderRadius: 16,
      padding: 10,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: theme.border,
    },

    capsuleImage: {
      width: 105,
      height: 125,
      borderRadius: 12,
    },

    capsuleDetails: {
      flex: 1,
      paddingLeft: 12,
      justifyContent: "center",
    },

    capsuleTitle: {
      color: theme.text,
      fontSize: 15,
      fontWeight: "bold",
    },

    capsuleDescription: {
      color: theme.secondary,
      fontSize: 11,
      lineHeight: 17,
      marginTop: 6,
    },

    capsuleButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginTop: 13,
    },

    capsuleButtonText: {
      color: darkMode ? "#F2D28B" : "#8060BD",
      fontSize: 11,
      fontWeight: "bold",
    },

    footer: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 8,
      marginTop: 28,
    },

    footerText: {
      color: theme.secondary,
      fontSize: 11,
    },
  });