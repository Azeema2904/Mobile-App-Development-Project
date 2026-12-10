import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  StatusBar,
  useWindowDimensions,
  Animated,
  Easing,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useTheme } from "../context/ThemeContext";

const STORAGE_KEY = "memory_capsules";

const categories = [
  "Personal",
  "Family",
  "Friends",
  "Love",
  "Special Day",
  "Birthday",
  "Graduation",
];

type CanvasElement = {
  id: string;
  type: "photo" | "text" | "sticker";
  uri?: string;
  text?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  fontSize?: number;
  color?: string;
  kind?: string;
};

type CapsuleParams = {
  capsuleTemplateId?: string | string[];
  capsuleTemplateTitle?: string | string[];
  capsuleTemplateCategory?: string | string[];
  capsuleTemplateImage?: string | string[];
  capsuleTemplateLetter?: string | string[];
  capsuleTemplateMessage?: string | string[];
  capsuleTemplateInscription?: string | string[];
  designElements?: string | string[];
  designBackground?: string | string[];
  designLayout?: string | string[];
  images?: string | string[];
};

const getParam = (value?: string | string[]) => {
  if (Array.isArray(value)) return value[0] || "";
  return value || "";
};

const parseDesignElements = (value: string): CanvasElement[] => {
  if (!value) return [];

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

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
    Array.from({ length: 45 }).map((_, i) => ({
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

// ============ BOUNCING RING WRAPPER ============
// A glowing ring that wraps the card, bounces around the edges,
// then fades away — repeating continuously.
const BounceRing = ({
  color,
  delay = 0,
  borderRadius = 16,
}: {
  color: string;
  delay?: number;
  borderRadius?: number;
}) => {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let loop: Animated.CompositeAnimation;
    const start = () => {
      loop = Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          // fade + grow in
          Animated.timing(anim, {
            toValue: 1,
            duration: 500,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          // bounce hold
          Animated.timing(anim, {
            toValue: 1.5,
            duration: 600,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          // fade away
          Animated.timing(anim, {
            toValue: 0,
            duration: 700,
            easing: Easing.in(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.delay(500),
        ])
      );
      loop.start();
    };
    start();
    return () => loop?.stop();
  }, []);

  const opacity = anim.interpolate({
    inputRange: [0, 0.6, 1, 1.5],
    outputRange: [0, 1, 0.85, 0],
    extrapolate: "clamp",
  });

  const scale = anim.interpolate({
    inputRange: [0, 1, 1.5],
    outputRange: [0.94, 1.02, 1.06],
    extrapolate: "clamp",
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        {
          borderRadius,
          borderWidth: 2,
          borderColor: color,
          opacity,
          transform: [{ scale }],
        },
      ]}
    />
  );
};
// ================================================

export default function CreateCapsulScreen() {
  const params = useLocalSearchParams<CapsuleParams>();
  const { width: screenWidth } = useWindowDimensions();

  // GLOBAL DARK/LIGHT THEME
  const { darkMode, colors } = useTheme();

  const theme = {
    background: colors.background,
    gradientMiddle: darkMode ? "#17113D" : "#F0EBFF",
    gradientEnd: darkMode ? "#090B20" : "#E6DEFF",
    text: colors.white,
    muted: colors.muted,
    card: colors.card,
    cardLight: colors.cardLight,
    border: colors.border,
    lavender: colors.lavender,
    input: colors.input,
    gold: darkMode ? "#F5D58B" : "#A87920",
  };

  const styles = useMemo(
    () => createStyles(theme, darkMode),
    [darkMode, colors]
  );

  const designElements = useMemo(
    () => parseDesignElements(getParam(params.designElements)),
    [params.designElements]
  );

  // Keep custom template design colors unchanged.
  const designBackground =
    getParam(params.designBackground) || "#211B43";

  const designLayout =
    getParam(params.designLayout) || "Grid";

  const hasEditedDesign = designElements.length > 0;

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Personal");
  const [letter, setLetter] = useState("");
  const [specialMessage, setSpecialMessage] = useState("");
  const [photoInscription, setPhotoInscription] = useState("");
  const [openingDate, setOpeningDate] = useState("");
  const [minimumPeriod, setMinimumPeriod] = useState("1 Year");
  const [publishCapsule, setPublishCapsule] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [templateImage, setTemplateImage] = useState("");
  const [loading, setLoading] = useState(false);

  // LOAD TEMPLATE INFORMATION
  useEffect(() => {
    setTitle(getParam(params.capsuleTemplateTitle));
    setCategory(
      getParam(params.capsuleTemplateCategory) || "Personal"
    );
    setLetter(getParam(params.capsuleTemplateLetter));
    setSpecialMessage(getParam(params.capsuleTemplateMessage));
    setPhotoInscription(
      getParam(params.capsuleTemplateInscription)
    );
    setTemplateImage(getParam(params.capsuleTemplateImage));

    const receivedImages = getParam(params.images);

    if (receivedImages) {
      try {
        const parsedImages = JSON.parse(receivedImages);

        if (Array.isArray(parsedImages)) {
          setImages(parsedImages);
        }
      } catch (error) {
        console.log("Image parameter error:", error);
      }
    }
  }, []);

  // BACK NAVIGATION
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/home");
    }
  };

  // SELECT PHOTOS
  const pickImages = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow gallery access to select your photos."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        selectionLimit: 10,
        quality: 0.8,
      });

      if (!result.canceled && result.assets) {
        const selectedImages = result.assets.map(
          (asset) => asset.uri
        );

        setImages((previous) =>
          [...previous, ...selectedImages].slice(0, 10)
        );
      }
    } catch (error) {
      console.log("Image picker error:", error);
      Alert.alert("Error", "Unable to select images.");
    }
  };

  // REMOVE PHOTO
  const removeImage = (index: number) => {
    setImages((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  // EARLIEST OPENING DATE
  const getEarliestDate = () => {
    const date = new Date();

    switch (minimumPeriod) {
      case "1 Month":
        date.setMonth(date.getMonth() + 1);
        break;
      case "3 Months":
        date.setMonth(date.getMonth() + 3);
        break;
      case "6 Months":
        date.setMonth(date.getMonth() + 6);
        break;
      case "1 Year":
        date.setFullYear(date.getFullYear() + 1);
        break;
      case "2 Years":
        date.setFullYear(date.getFullYear() + 2);
        break;
      case "5 Years":
        date.setFullYear(date.getFullYear() + 5);
        break;
    }

    return date;
  };

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // SAVE CAPSULE
  const saveCapsule = async () => {
    if (loading) return;

    if (!title.trim()) {
      Alert.alert(
        "Missing Title",
        "Please enter your capsule title."
      );
      return;
    }

    if (
      !letter.trim() &&
      !specialMessage.trim() &&
      images.length === 0 &&
      !templateImage &&
      designElements.length === 0
    ) {
      Alert.alert(
        "Empty Capsule",
        "Please add a letter, message, photo, or template design."
      );
      return;
    }

    if (!openingDate.trim()) {
      Alert.alert(
        "Opening Date Required",
        "Please enter your capsule opening date."
      );
      return;
    }

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (!datePattern.test(openingDate)) {
      Alert.alert(
        "Invalid Date",
        "Enter the date in YYYY-MM-DD format."
      );
      return;
    }

    const selectedDate = new Date(`${openingDate}T00:00:00`);

    if (
      isNaN(selectedDate.getTime()) ||
      formatDate(selectedDate) !== openingDate
    ) {
      Alert.alert("Invalid Date", "Please enter a valid date.");
      return;
    }

    const earliestDate = formatDate(getEarliestDate());

    if (openingDate < earliestDate) {
      Alert.alert(
        "Choose a Later Date",
        `Your capsule must remain locked for at least ${minimumPeriod}. Earliest opening date: ${earliestDate}.`
      );
      return;
    }

    setLoading(true);

    try {
      const existingData = await AsyncStorage.getItem(STORAGE_KEY);

      let capsules: any[] = [];

      if (existingData !== null) {
        const parsedData = JSON.parse(existingData);

        if (!Array.isArray(parsedData)) {
          throw new Error(
            "Stored capsule data is not an array. Please check your storage."
          );
        }

        capsules = parsedData;
      }

      const newCapsule = {
        id: Date.now().toString(),

        templateId: getParam(params.capsuleTemplateId),
        templateImage,

        designElements,
        designBackground,
        designLayout,

        title: title.trim(),
        category,

        letter,
        specialMessage,
        photoInscription,

        images,

        openingDate,
        minimumPeriod,

        createdAt: new Date().toISOString(),

        status: "Locked",

        published: publishCapsule,

        verificationCode: Math.random()
          .toString(36)
          .substring(2, 10)
          .toUpperCase(),

        shareCode: Math.random()
          .toString(36)
          .substring(2, 10)
          .toUpperCase(),
      };

      const updatedCapsules = [...capsules, newCapsule];

      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedCapsules)
      );

      // VERIFY STORAGE
      const savedData = await AsyncStorage.getItem(STORAGE_KEY);

      if (!savedData) {
        throw new Error("Unable to read saved capsule data.");
      }

      const verifiedCapsules = JSON.parse(savedData);

      const capsuleExists =
        Array.isArray(verifiedCapsules) &&
        verifiedCapsules.some(
          (item: any) => item.id === newCapsule.id
        );

      if (!capsuleExists) {
        throw new Error("Capsule verification failed.");
      }

      Alert.alert(
        "🎉 Capsule Successfully Created!",
        "Your memory capsule has been saved successfully. It will remain locked until its opening date.",
        [
          {
            text: "View My Capsules",
            onPress: () => {
              router.replace("/my-capsules");
            },
          },
        ],
        { cancelable: false }
      );
    } catch (error: any) {
      console.log("CAPSULE SAVE ERROR:", error);

      Alert.alert(
        "Saving Failed",
        error?.message ||
          "Something went wrong while saving your capsule."
      );
    } finally {
      setLoading(false);
    }
  };

  // PREVIEW DIMENSIONS
  const previewWidth = Math.min(screenWidth - 48, 340);
  const editorCanvasWidth = Math.max(280, screenWidth - 40);
  const scale = previewWidth / editorCanvasWidth;
  const previewHeight = 470 * scale;

  // RENDER DESIGN ELEMENTS
  const renderDesignElement = (item: CanvasElement) => {
    const elementStyle = {
      position: "absolute" as const,
      left: item.x * scale,
      top: item.y * scale,
      width: item.width * scale,
      height: item.height * scale,
      transform: [{ rotate: `${item.rotation || 0}deg` }],
    };

    if (item.type === "photo" && item.uri) {
      return (
        <View key={item.id} style={elementStyle}>
          <Image
            source={{ uri: item.uri }}
            style={styles.designPhoto}
            resizeMode="cover"
          />
        </View>
      );
    }

    if (item.type === "text") {
      return (
        <View
          key={item.id}
          style={[elementStyle, styles.designTextContainer]}
        >
          <Text
            style={{
              color: item.color || "#FFFFFF",
              fontSize: (item.fontSize || 18) * scale,
              textAlign: "center",
              fontWeight: "600",
            }}
          >
            {item.text}
          </Text>
        </View>
      );
    }

    if (item.type === "sticker") {
      return (
        <View
          key={item.id}
          style={[elementStyle, styles.designStickerContainer]}
        >
          <Text style={{ fontSize: 34 * scale }}>
            {item.text || "✨"}
          </Text>
        </View>
      );
    }

    return null;
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[
          theme.background,
          theme.gradientMiddle,
          theme.gradientEnd,
        ]}
        style={StyleSheet.absoluteFill}
      />

      {/* STAR BACKGROUND */}
      <StarField color={theme.lavender} />

      <StatusBar
        barStyle={darkMode ? "light-content" : "dark-content"}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleBack}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <Ionicons
              name="arrow-back"
              size={23}
              color={theme.text}
            />
          </TouchableOpacity>

          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>
              Create Your Capsule
            </Text>

            <Text style={styles.headerSubtitle}>
              Preserve today's memories for tomorrow
            </Text>
          </View>
        </View>

        {/* EDITED TEMPLATE */}
        {hasEditedDesign && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Your Edited Template
            </Text>

            <Text style={styles.sectionDescription}>
              This is how your customized capsule design will look.
            </Text>

            <View>
              <View
                style={[
                  styles.designCanvas,
                  {
                    width: previewWidth,
                    height: previewHeight,
                    backgroundColor: designBackground,
                  },
                ]}
              >
                {designElements.map(renderDesignElement)}
              </View>
              <BounceRing
                color={theme.lavender}
                borderRadius={16}
              />
            </View>

            <Text style={styles.designNote}>
              Your edited text, photos, stickers and layout are saved
              with your capsule.
            </Text>
          </View>
        )}

        {/* ORIGINAL TEMPLATE */}
        {!hasEditedDesign && templateImage !== "" && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Selected Template
            </Text>

            <View>
              <Image
                source={{ uri: templateImage }}
                style={styles.templateImage}
                resizeMode="cover"
              />
              <BounceRing
                color={theme.lavender}
                borderRadius={15}
                delay={200}
              />
            </View>
          </View>
        )}

        {/* TITLE */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Capsule Title</Text>

          <TextInput
            style={styles.input}
            placeholder="Give your capsule a name..."
            placeholderTextColor={theme.muted}
            value={title}
            onChangeText={setTitle}
          />
        </View>

        {/* CATEGORY */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Choose Category</Text>

          <View style={styles.categoryContainer}>
            {categories.map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.categoryButton,
                  category === item && styles.categorySelected,
                ]}
                onPress={() => setCategory(item)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    category === item && styles.categoryTextSelected,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* LETTER */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Letter</Text>

          <Text style={styles.sectionDescription}>
            Write something special for your future self or someone
            you care about.
          </Text>

          <TextInput
            style={[styles.input, styles.largeInput]}
            placeholder="Dear future me..."
            placeholderTextColor={theme.muted}
            multiline
            textAlignVertical="top"
            value={letter}
            onChangeText={setLetter}
          />
        </View>

        {/* PHOTOS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Add Your Memories</Text>

          <Text style={styles.sectionDescription}>
            Select up to 10 photos to keep inside your capsule.
          </Text>

          <TouchableOpacity
            style={styles.uploadButton}
            onPress={pickImages}
          >
            <Ionicons
              name="images-outline"
              size={25}
              color={theme.lavender}
            />

            <Text style={styles.uploadButtonText}>
              Select Photos
            </Text>
          </TouchableOpacity>

          <View style={styles.imageGrid}>
            {images.map((uri, index) => (
              <View
                key={`${uri}-${index}`}
                style={styles.imageWrapper}
              >
                <Image
                  source={{ uri }}
                  style={styles.selectedImage}
                />

                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={() => removeImage(index)}
                >
                  <Ionicons
                    name="close-circle"
                    size={23}
                    color="#FF7777"
                  />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        {/* SPECIAL MESSAGE */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Special Message</Text>

          <TextInput
            style={[styles.input, styles.messageInput]}
            placeholder="Add a short special message..."
            placeholderTextColor={theme.muted}
            multiline
            textAlignVertical="top"
            value={specialMessage}
            onChangeText={setSpecialMessage}
          />
        </View>

        {/* PHOTO INSCRIPTION */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Photo Inscription</Text>

          <TextInput
            style={styles.input}
            placeholder="Add a caption for your photos..."
            placeholderTextColor={theme.muted}
            value={photoInscription}
            onChangeText={setPhotoInscription}
          />
        </View>

        {/* OPENING DATE */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Capsule Opening Date
          </Text>

          <Text style={styles.sectionDescription}>
            Enter your preferred date in YYYY-MM-DD format.
          </Text>

          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={theme.muted}
            value={openingDate}
            onChangeText={setOpeningDate}
            keyboardType="numbers-and-punctuation"
          />
        </View>

        {/* LOCK PERIOD */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Minimum Lock Period
          </Text>

          <View style={styles.categoryContainer}>
            {[
              "1 Month",
              "3 Months",
              "6 Months",
              "1 Year",
              "2 Years",
              "5 Years",
            ].map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.categoryButton,
                  minimumPeriod === item && styles.categorySelected,
                ]}
                onPress={() => setMinimumPeriod(item)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    minimumPeriod === item &&
                      styles.categoryTextSelected,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.minimumDateText}>
            Earliest opening date: {formatDate(getEarliestDate())}
          </Text>
        </View>

        {/* PUBLISH */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.publishRow}
            onPress={() => setPublishCapsule(!publishCapsule)}
          >
            <View style={styles.publishTextContainer}>
              <Text style={styles.sectionTitle}>
                Publish Capsule
              </Text>

              <Text style={styles.sectionDescription}>
                Allow your capsule to be shared publicly.
              </Text>
            </View>

            <Ionicons
              name={publishCapsule ? "checkbox" : "square-outline"}
              size={27}
              color={
                publishCapsule ? theme.lavender : theme.muted
              }
            />
          </TouchableOpacity>
        </View>

        {/* LOCK INFORMATION */}
        <View style={styles.lockInfo}>
          <BounceRing
            color={theme.lavender}
            borderRadius={13}
            delay={400}
          />
          <Ionicons
            name="lock-closed-outline"
            size={25}
            color={theme.lavender}
          />

          <Text style={styles.lockInfoText}>
            Once sealed, your capsule will remain locked until its
            opening date. You can relive these memories when the
            waiting period is over.
          </Text>
        </View>

        {/* SEAL BUTTON */}
        <TouchableOpacity
          style={[
            styles.sealButton,
            loading && styles.disabledButton,
          ]}
          onPress={saveCapsule}
          disabled={loading}
          activeOpacity={0.8}
        >
          <BounceRing
            color={theme.gold}
            borderRadius={15}
            delay={250}
          />
          <LinearGradient
            colors={
              darkMode
                ? ["#B99BFF", "#8060D9"]
                : ["#8E70D0", "#7055B8"]
            }
            style={styles.sealGradient}
          >
            <Ionicons
              name="lock-closed"
              size={21}
              color="#FFFFFF"
            />

            <Text style={styles.sealButtonText}>
              {loading ? "Sealing Capsule..." : "Seal My Capsule"}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        <Text style={styles.footerText}>
          Made with love. Preserved for tomorrow.
        </Text>
      </ScrollView>
    </View>
  );
}

// --------------------------------------------------
// DYNAMIC DARK/LIGHT STYLES
// --------------------------------------------------

function createStyles(theme: any, darkMode: boolean) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },

    scrollContent: {
      paddingHorizontal: 22,
      paddingTop: 55,
      paddingBottom: 45,
    },

    header: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 30,
    },

    backButton: {
      width: 42,
      height: 42,
      borderRadius: 14,
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.border,
      justifyContent: "center",
      alignItems: "center",
      marginRight: 12,
    },

    headerTextContainer: {
      flex: 1,
    },

    headerTitle: {
      fontSize: 23,
      fontWeight: "bold",
      color: theme.text,
    },

    headerSubtitle: {
      fontSize: 12,
      color: theme.muted,
      marginTop: 5,
    },

    section: {
      marginBottom: 25,
    },

    sectionTitle: {
      fontSize: 17,
      fontWeight: "bold",
      color: theme.text,
      marginBottom: 10,
    },

    sectionDescription: {
      fontSize: 13,
      color: theme.muted,
      lineHeight: 20,
      marginBottom: 12,
    },

    input: {
      backgroundColor: theme.input,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 13,
      paddingHorizontal: 15,
      paddingVertical: 14,
      color: theme.text,
      fontSize: 14,
    },

    largeInput: {
      height: 145,
      textAlignVertical: "top",
    },

    messageInput: {
      height: 95,
      textAlignVertical: "top",
    },

    categoryContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 9,
    },

    categoryButton: {
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 20,
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.border,
    },

    categorySelected: {
      backgroundColor: theme.lavender,
      borderColor: theme.lavender,
    },

    categoryText: {
      color: theme.muted,
      fontSize: 12,
      fontWeight: "500",
    },

    categoryTextSelected: {
      color: darkMode ? "#17142B" : "#FFFFFF",
      fontWeight: "bold",
    },

    designCanvas: {
      alignSelf: "center",
      position: "relative",
      overflow: "hidden",
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.lavender,
    },

    designPhoto: {
      width: "100%",
      height: "100%",
      borderRadius: 5,
    },

    designTextContainer: {
      justifyContent: "center",
      alignItems: "center",
      overflow: "hidden",
    },

   // designStickerContainer: {
     // justifyContent: "center",
      //alignItems: "center",
    //},

    designNote: {
      color: theme.muted,
      fontSize: 12,
      textAlign: "center",
      marginTop: 12,
      lineHeight: 19,
    },

    templateImage: {
      width: "100%",
      height: 210,
      borderRadius: 15,
      marginTop: 5,
    },

    uploadButton: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme.cardLight,
      borderWidth: 1,
      borderColor: theme.lavender,
      borderStyle: "dashed",
      padding: 17,
      borderRadius: 13,
      gap: 10,
    },

    uploadButtonText: {
      color: theme.lavender,
      fontSize: 14,
      fontWeight: "600",
    },

    imageGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 12,
      marginTop: 15,
    },

    imageWrapper: {
      position: "relative",
    },

    selectedImage: {
      width: 88,
      height: 88,
      borderRadius: 12,
    },

    removeImageButton: {
      position: "absolute",
      top: -8,
      right: -8,
      backgroundColor: theme.card,
      borderRadius: 20,
    },

    minimumDateText: {
      color: theme.muted,
      fontSize: 12,
      marginTop: 12,
    },

    publishRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.border,
      padding: 15,
      borderRadius: 13,
    },

    publishTextContainer: {
      flex: 1,
      paddingRight: 12,
    },

    lockInfo: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.cardLight,
      borderWidth: 1,
      borderColor: theme.border,
      padding: 16,
      borderRadius: 13,
      gap: 12,
      marginBottom: 25,
      overflow: "hidden",
    },

    lockInfoText: {
      color: theme.muted,
      fontSize: 12,
      lineHeight: 19,
      flex: 1,
    },

    sealButton: {
      borderRadius: 15,
      overflow: "hidden",
      marginTop: 5,
      position: "relative",
    },

    disabledButton: {
      opacity: 0.6,
    },

    sealGradient: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      padding: 17,
      gap: 10,
    },

    sealButtonText: {
      color: "#FFFFFF",
      fontSize: 16,
      fontWeight: "bold",
    },

    footerText: {
      color: theme.muted,
      textAlign: "center",
      fontSize: 11,
      marginTop: 22,
    },
  });
}