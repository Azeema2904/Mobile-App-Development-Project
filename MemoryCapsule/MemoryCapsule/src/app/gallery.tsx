// My Gallery - Photo Storage Only

import React, {
  useState,
  useCallback,
  useMemo,
  useEffect,
  useRef,
} from "react";

import {
  View,
  Text,
  Animated,
  Pressable,
  TextInput,
  StyleSheet,
  ScrollView,
  Image,
  StatusBar,
  Alert,
  Modal,
  Share,
  ActivityIndicator,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";
import { useFocusEffect, useRouter } from "expo-router";

import { useTheme } from "../context/ThemeContext";

const STORAGE_KEY = "gallery_photos";

// Every gallery card uses the same dimensions.
const CARD_HEIGHT = 245;
const PHOTO_HEIGHT = 145;

type PhotoCard = {
  id: string;
  uri: string;
  title: string;
  caption: string;
  date: string;
};

export default function GalleryScreen() {
  const router = useRouter();

  // Shared app theme
  const { colors, darkMode } = useTheme();

  const palette: any = colors;

  const theme = {
    background:
      palette.background || (darkMode ? "#080B24" : "#F5F1FF"),
    middle: darkMode ? "#17113D" : "#EEE7FF",
    card: palette.card || (darkMode ? "#211D43" : "#FFFFFF"),
    cardLight: palette.cardLight || (darkMode ? "#29234D" : "#EEE7FF"),
    input: palette.input || (darkMode ? "#211E43" : "#FFFFFF"),
    border: palette.border || (darkMode ? "#39345F" : "#D8CDEB"),
    text:
      palette.text || palette.white || (darkMode ? "#FFFFFF" : "#241B3B"),
    secondary:
      palette.secondaryText ||
      palette.muted ||
      (darkMode ? "#AAA2C8" : "#625775"),
    lavender: palette.lavender || "#A98BE8",
    button: palette.button || (darkMode ? "#7353A9" : "#8065B5"),
  };

  const styles = useMemo(
    () => createStyles(theme),
    [darkMode, colors]
  );

  const [photos, setPhotos] = useState<PhotoCard[]>([]);
  const [search, setSearch] = useState("");

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedPhoto, setSelectedPhoto] =
    useState<PhotoCard | null>(null);

  const [photoUri, setPhotoUri] = useState("");
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");

  const [photoDate, setPhotoDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Load saved gallery photos
  const loadPhotos = async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);

      setPhotos(saved ? JSON.parse(saved) : []);
    } catch (error) {
      console.log("Gallery loading error:", error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadPhotos();
    }, [])
  );

  // Save gallery data
  const savePhotos = async (updatedPhotos: PhotoCard[]) => {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedPhotos)
    );

    setPhotos(updatedPhotos);
  };

  // Select picture from phone
  const pickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow gallery access to select pictures."
        );

        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.9,
      });

      if (!result.canceled && result.assets.length > 0) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Unable to select picture.");
    }
  };

  // Open add photo form
  const openAddForm = () => {
    setEditingId(null);
    setSelectedPhoto(null);
    setPhotoUri("");
    setTitle("");
    setCaption("");

    setPhotoDate(new Date().toISOString().split("T")[0]);

    setModalVisible(true);
  };

  // Save a new photo or update an existing card
  const handleSave = async () => {
    if (!photoUri) {
      Alert.alert("Select Photo", "Please select a picture first.");
      return;
    }

    if (!title.trim()) {
      Alert.alert("Missing Title", "Please enter a photo title.");
      return;
    }

    setSaving(true);

    try {
      let permanentUri = photoUri;

      if (!editingId) {
        const directory = FileSystem.documentDirectory + "gallery/";

        await FileSystem.makeDirectoryAsync(directory, {
          intermediates: true,
        }).catch(() => {});

        const extension =
          photoUri.split("?")[0].split(".").pop() || "jpg";

        const destination =
          directory + Date.now() + "." + extension;

        await FileSystem.copyAsync({
          from: photoUri,
          to: destination,
        });

        permanentUri = destination;

        const newPhoto: PhotoCard = {
          id: Date.now().toString(),
          uri: permanentUri,
          title: title.trim(),
          caption: caption.trim(),
          date: photoDate,
        };

        await savePhotos([newPhoto, ...photos]);
      } else {
        const updatedPhotos = photos.map((photo) =>
          photo.id === editingId
            ? {
                ...photo,
                uri: permanentUri,
                title: title.trim(),
                caption: caption.trim(),
                date: photoDate,
              }
            : photo
        );

        await savePhotos(updatedPhotos);
      }

      setModalVisible(false);
      setSelectedPhoto(null);

      Alert.alert(
        "Success ✨",
        editingId
          ? "Your photo card has been updated."
          : "Your memory has been saved in Gallery!"
      );

      setEditingId(null);
    } catch (error) {
      console.log("Save error:", error);

      Alert.alert("Error", "Unable to save your photo.");
    } finally {
      setSaving(false);
    }
  };

  // Edit photo card
  const editPhoto = (photo: PhotoCard) => {
    setEditingId(photo.id);
    setPhotoUri(photo.uri);
    setTitle(photo.title);
    setCaption(photo.caption);
    setPhotoDate(photo.date);

    setSelectedPhoto(null);
    setModalVisible(true);
  };

  // Delete photo card and its stored image
  const deletePhoto = (photo: PhotoCard) => {
    Alert.alert(
      "Delete Memory",
      "Are you sure you want to delete this picture?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const updated = photos.filter(
                (item) => item.id !== photo.id
              );

              await savePhotos(updated);

              await FileSystem.deleteAsync(photo.uri, {
                idempotent: true,
              }).catch(() => {});

              setSelectedPhoto(null);
            } catch (error) {
              Alert.alert("Error", "Could not delete picture.");
            }
          },
        },
      ]
    );
  };

  // Share photo
  const sharePhoto = async (photo: PhotoCard) => {
    try {
      await Share.share({
        title: photo.title,
        message:
          photo.title +
          "\n" +
          photo.caption +
          "\n" +
          photo.uri,
      });
    } catch (error) {
      Alert.alert("Error", "Unable to share memory.");
    }
  };

  // Search photos by title
  const filteredPhotos = photos.filter((photo) =>
    photo.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <LinearGradient
      colors={[theme.background, theme.middle, theme.background]}
      style={styles.container}
    >
      <StatusBar
        barStyle={darkMode ? "light-content" : "dark-content"}
      />

      {/* Animated galaxy background */}
      <AnimatedGalaxyBackground darkMode={darkMode} />

      {/* Existing floating mascot */}
      <FloatingMemoryMascot />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <HoverPressable
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons
              name="arrow-back"
              size={23}
              color={theme.text}
            />
          </HoverPressable>

          <View style={styles.headingRow}>
            <View>
              <Text style={styles.heading}>My Gallery ✨</Text>

              <Text style={styles.subtitle}>
                Your favourite moments, always with you.
              </Text>
            </View>

            <View style={styles.photoCount}>
              <Ionicons
                name="images-outline"
                size={19}
                color={theme.lavender}
              />

              <Text style={styles.countText}>
                {photos.length}
              </Text>
            </View>
          </View>
        </View>

        {/* Search */}
        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={21}
            color={theme.secondary}
          />

          <TextInput
            placeholder="Search your memories..."
            placeholderTextColor={theme.secondary}
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
          />

          {search.length > 0 && (
            <HoverPressable onPress={() => setSearch("")}>
              <Ionicons
                name="close-circle"
                size={20}
                color={theme.secondary}
              />
            </HoverPressable>
          )}
        </View>

        {/* Add Photo Card */}
        <HoverPressable
          style={styles.addCard}
          onPress={openAddForm}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={
              darkMode
                ? ["#453276", "#29204D"]
                : ["#8065B5", "#A58ACF"]
            }
            style={styles.addGradient}
          >
            <View style={styles.addIcon}>
              <Ionicons name="add" size={28} color="#FFFFFF" />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.addTitle}>
                Add New Memory
              </Text>

              <Text style={styles.addSubtitle}>
                Save a picture and its special story.
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={22}
              color="#FFFFFF"
            />
          </LinearGradient>
        </HoverPressable>

        {/* Gallery heading */}
        <View style={styles.galleryHeading}>
          <View>
            <Text style={styles.sectionTitle}>
              Your Memories
            </Text>

            <Text style={styles.sectionSubtitle}>
              Every picture tells a story
            </Text>
          </View>
        </View>

        {/* Photo Grid */}
        {filteredPhotos.length > 0 ? (
          <View style={styles.grid}>
            {filteredPhotos.map((photo, index) => (
              <PopInCard
                key={photo.id}
                delay={index * 65}
                style={styles.cardWrapper}
              >
                <HoverPressable
                  style={styles.photoCard}
                  activeOpacity={0.85}
                  onPress={() => setSelectedPhoto(photo)}
                >
                  <Image
                    source={{ uri: photo.uri }}
                    style={styles.photo}
                    resizeMode="cover"
                  />

                  <View style={styles.photoInfo}>
                    <Text
                      style={styles.photoTitle}
                      numberOfLines={1}
                    >
                      {photo.title}
                    </Text>

                    <Text
                      style={styles.photoCaption}
                      numberOfLines={2}
                    >
                      {photo.caption || "A beautiful memory"}
                    </Text>

                    <Text
                      style={styles.photoDate}
                      numberOfLines={1}
                    >
                      {photo.date}
                    </Text>
                  </View>
                </HoverPressable>
              </PopInCard>
            ))}
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="images-outline"
              size={65}
              color={theme.lavender}
            />

            <Text style={styles.emptyTitle}>
              {search
                ? "No Memories Found"
                : "Your Gallery is Empty"}
            </Text>

            <Text style={styles.emptyText}>
              {search
                ? "Try another search."
                : "Start saving your favourite pictures and moments here."}
            </Text>

            {!search && (
              <HoverPressable
                style={styles.createButton}
                onPress={openAddForm}
              >
                <Text style={styles.createButtonText}>
                  + Add Your First Photo
                </Text>
              </HoverPressable>
            )}
          </View>
        )}

        <View style={{ height: 50 }} />
      </ScrollView>

      {/* Add / Edit Photo Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editingId ? "Edit Memory" : "Add New Memory"}
                </Text>

                <HoverPressable
                  onPress={() => setModalVisible(false)}
                >
                  <Ionicons
                    name="close-circle"
                    size={27}
                    color={theme.lavender}
                  />
                </HoverPressable>
              </View>

              {/* Image Picker */}
              <HoverPressable
                style={styles.imagePicker}
                onPress={pickImage}
              >
                {photoUri ? (
                  <Image
                    source={{ uri: photoUri }}
                    style={styles.previewImage}
                  />
                ) : (
                  <>
                    <Ionicons
                      name="cloud-upload-outline"
                      size={42}
                      color={theme.lavender}
                    />

                    <Text style={styles.uploadText}>
                      Select a Picture
                    </Text>

                    <Text style={styles.uploadHint}>
                      Choose from your phone gallery
                    </Text>
                  </>
                )}
              </HoverPressable>

              <Text style={styles.inputLabel}>
                Photo Title *
              </Text>

              <TextInput
                style={styles.input}
                placeholder="e.g. My Birthday"
                placeholderTextColor={theme.secondary}
                value={title}
                onChangeText={setTitle}
              />

              <Text style={styles.inputLabel}>
                Caption (Optional)
              </Text>

              <TextInput
                style={[styles.input, styles.captionInput]}
                placeholder="Write something special about this moment..."
                placeholderTextColor={theme.secondary}
                value={caption}
                onChangeText={setCaption}
                multiline
                textAlignVertical="top"
              />

              <Text style={styles.inputLabel}>Date</Text>

              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={theme.secondary}
                value={photoDate}
                onChangeText={setPhotoDate}
              />

              <HoverPressable
                style={styles.saveButton}
                onPress={handleSave}
                disabled={saving}
              >
                <LinearGradient
                  colors={
                    darkMode
                      ? ["#9771D6", "#62469C"]
                      : ["#8065B5", "#A58ACF"]
                  }
                  style={styles.saveGradient}
                >
                  {saving ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.saveButtonText}>
                      {editingId
                        ? "Update Memory"
                        : "Save Memory ✨"}
                    </Text>
                  )}
                </LinearGradient>
              </HoverPressable>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Photo Details Modal */}
      <Modal
        visible={!!selectedPhoto}
        animationType="fade"
        transparent
        onRequestClose={() => setSelectedPhoto(null)}
      >
        {selectedPhoto && (
          <View style={styles.detailBackground}>
            <View style={styles.detailHeader}>
              <HoverPressable
                onPress={() => setSelectedPhoto(null)}
              >
                <Ionicons
                  name="close"
                  size={30}
                  color={theme.text}
                />
              </HoverPressable>

              <View style={{ flexDirection: "row", gap: 22 }}>
                <HoverPressable
                  onPress={() => editPhoto(selectedPhoto)}
                >
                  <Ionicons
                    name="create-outline"
                    size={24}
                    color={theme.lavender}
                  />
                </HoverPressable>

                <HoverPressable
                  onPress={() => sharePhoto(selectedPhoto)}
                >
                  <Ionicons
                    name="share-social-outline"
                    size={24}
                    color={theme.lavender}
                  />
                </HoverPressable>

                <HoverPressable
                  onPress={() => deletePhoto(selectedPhoto)}
                >
                  <Ionicons
                    name="trash-outline"
                    size={24}
                    color="#FF8B9B"
                  />
                </HoverPressable>
              </View>
            </View>

            <View style={styles.detailImageContainer}>
              <Image
                source={{ uri: selectedPhoto.uri }}
                style={styles.detailImage}
                resizeMode="contain"
              />
            </View>

            <View style={styles.detailInfo}>
              <Text style={styles.detailTitle}>
                {selectedPhoto.title}
              </Text>

              <Text style={styles.detailCaption}>
                {selectedPhoto.caption}
              </Text>

              <View style={styles.detailDateRow}>
                <Ionicons
                  name="calendar-outline"
                  size={14}
                  color={theme.lavender}
                />

                <Text style={styles.detailDate}>
                  {selectedPhoto.date}
                </Text>
              </View>
            </View>
          </View>
        )}
      </Modal>
    </LinearGradient>
  );
}

// ======================================================
// ANIMATED GALAXY BACKGROUND
// ======================================================

function AnimatedGalaxyBackground({
  darkMode,
}: {
  darkMode: boolean;
}) {
  const stars = [
    { x: "8%", y: "12%", size: 3, delay: 0 },
    { x: "23%", y: "20%", size: 2, delay: 500 },
    { x: "78%", y: "11%", size: 3, delay: 900 },
    { x: "91%", y: "28%", size: 2, delay: 300 },
    { x: "14%", y: "42%", size: 2, delay: 1200 },
    { x: "65%", y: "36%", size: 3, delay: 700 },
    { x: "84%", y: "52%", size: 2, delay: 1500 },
    { x: "35%", y: "60%", size: 2, delay: 400 },
    { x: "7%", y: "72%", size: 3, delay: 1100 },
    { x: "74%", y: "80%", size: 2, delay: 200 },
    { x: "48%", y: "91%", size: 3, delay: 800 },
    { x: "95%", y: "93%", size: 2, delay: 1300 },
  ];

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View
        style={{
          position: "absolute",
          top: 100,
          right: -100,
          width: 280,
          height: 280,
          borderRadius: 140,
          backgroundColor: darkMode
            ? "rgba(135, 92, 220, 0.09)"
            : "rgba(135, 92, 220, 0.06)",
        }}
      />

      <View
        style={{
          position: "absolute",
          top: 430,
          left: -130,
          width: 300,
          height: 300,
          borderRadius: 150,
          backgroundColor: darkMode
            ? "rgba(92, 115, 220, 0.07)"
            : "rgba(92, 115, 220, 0.05)",
        }}
      />

      {stars.map((star, index) => (
        <TwinklingStar key={index} {...star} />
      ))}

      <ShootingStar top="24%" delay={0} />
      <ShootingStar top="63%" delay={2600} />
    </View>
  );
}

function TwinklingStar({
  x,
  y,
  size,
  delay,
}: {
  x: string;
  y: string;
  size: number;
  delay: number;
}) {
  const opacity = useRef(new Animated.Value(0.25)).current;
  const scale = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.sequence([
            Animated.timing(opacity, {
              toValue: 1,
              duration: 1100,
              useNativeDriver: true,
            }),
            Animated.timing(opacity, {
              toValue: 0.25,
              duration: 1300,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(scale, {
              toValue: 1.35,
              duration: 1100,
              useNativeDriver: true,
            }),
            Animated.timing(scale, {
              toValue: 0.7,
              duration: 1300,
              useNativeDriver: true,
            }),
          ]),
        ]),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [delay, opacity, scale]);

  return (
    <Animated.View
      style={{
        position: "absolute",
        left: x as any,
        top: y as any,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: "#DCCBFF",
        opacity,
        transform: [{ scale }],
        shadowColor: "#B99BFF",
        shadowOpacity: 0.9,
        shadowRadius: 5,
      }}
    />
  );
}

function ShootingStar({
  top,
  delay,
}: {
  top: string;
  delay: number;
}) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(progress, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.delay(3200),
        Animated.timing(progress, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [delay, progress]);

  return (
    <Animated.View
      style={{
        position: "absolute",
        top,
        left: "8%",
        width: 65,
        height: 2,
        borderRadius: 2,
        backgroundColor: "#DCCBFF",
        opacity: progress.interpolate({
          inputRange: [0, 0.08, 0.75, 1],
          outputRange: [0, 0.9, 0.7, 0],
        }),
        transform: [
          {
            translateX: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [-80, 330],
            }),
          },
          { rotate: "-25deg" },
        ],
      }}
    />
  );
}

// ======================================================
// HOVER / PRESS FEEDBACK
// ======================================================

function HoverPressable({
  children,
  style,
  onPress,
  disabled,
  ...props
}: any) {
  const [hovered, setHovered] = useState(false);

  return (
    <Pressable
      {...props}
      disabled={disabled}
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={[
        style,
        hovered && {
          opacity: 0.94,
          transform: [{ scale: 1.025 }],
          shadowColor: "#B99BFF",
          shadowOpacity: 0.24,
          shadowRadius: 10,
          elevation: 5,
        },
      ]}
    >
      {children}
    </Pressable>
  );
}

// ======================================================
// PHOTO CARD POP-IN ANIMATION
// ======================================================

function PopInCard({
  children,
  delay = 0,
  style,
}: any) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.spring(progress, {
      toValue: 1,
      delay,
      friction: 7,
      tension: 55,
      useNativeDriver: true,
    });

    animation.start();

    return () => animation.stop();
  }, [delay, progress]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [24, 0],
              }),
            },
            {
              scale: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [0.92, 1],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

// ======================================================
// FLOATING MEMORY MASCOT
// ======================================================

function FloatingMemoryMascot() {
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: 1,
          duration: 2200,
          useNativeDriver: true,
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: 2200,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [float]);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        top: 155,
        right: 24,
        zIndex: 0,
        opacity: 0.16,
        transform: [
          {
            translateY: float.interpolate({
              inputRange: [0, 1],
              outputRange: [0, -17],
            }),
          },
          {
            rotate: float.interpolate({
              inputRange: [0, 1],
              outputRange: ["-8deg", "8deg"],
            }),
          },
        ],
      }}
    >
      <Text style={{ fontSize: 62 }}>🌙</Text>

      <Text
        style={{
          position: "absolute",
          top: 14,
          left: 20,
          fontSize: 25,
          opacity: 0.9,
        }}
      >
        ✨
      </Text>
    </Animated.View>
  );
}

// ======================================================
// DYNAMIC STYLES - DARK AND LIGHT MODE
// ======================================================

const createStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },

    header: {
      paddingTop: 55,
      paddingHorizontal: 21,
    },

    backButton: {
      width: 42,
      height: 42,
      borderRadius: 14,
      backgroundColor: theme.cardLight,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 22,
    },

    headingRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },

    heading: {
      fontSize: 27,
      fontWeight: "bold",
      color: theme.text,
    },

    subtitle: {
      fontSize: 12,
      color: theme.secondary,
      marginTop: 7,
    },

    photoCount: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      backgroundColor: theme.cardLight,
      padding: 11,
      borderRadius: 13,
    },

    countText: {
      color: theme.text,
      fontWeight: "bold",
    },

    searchBox: {
      marginHorizontal: 20,
      marginTop: 25,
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
      marginLeft: 10,
      fontSize: 14,
    },

    addCard: {
      marginHorizontal: 20,
      marginTop: 22,
      borderRadius: 17,
      overflow: "hidden",
    },

    addGradient: {
      padding: 17,
      flexDirection: "row",
      alignItems: "center",
      gap: 13,
    },

    addIcon: {
      height: 45,
      width: 45,
      borderRadius: 14,
      backgroundColor: "rgba(255,255,255,0.2)",
      alignItems: "center",
      justifyContent: "center",
    },

    addTitle: {
      color: "#FFFFFF",
      fontWeight: "bold",
      fontSize: 15,
    },

    addSubtitle: {
      color: "#F0E7FF",
      fontSize: 11,
      marginTop: 5,
    },

    galleryHeading: {
      marginHorizontal: 21,
      marginTop: 30,
      marginBottom: 17,
    },

    sectionTitle: {
      color: theme.text,
      fontSize: 20,
      fontWeight: "bold",
    },

    sectionSubtitle: {
      color: theme.secondary,
      fontSize: 12,
      marginTop: 5,
    },

    // FIX: The grid has equal columns and consistent spacing.
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      paddingHorizontal: 18,
      rowGap: 15,
    },

    // FIX: Every animated card wrapper has the same width.
    cardWrapper: {
      width: "48%",
      flexGrow: 0,
      flexShrink: 0,
    },

    // FIX: Every photo card has the same overall height.
    photoCard: {
      width: "100%",
      height: CARD_HEIGHT,
      backgroundColor: theme.card,
      borderRadius: 16,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: theme.border,
    },

    // FIX: Every image uses the same height and fills its area.
    photo: {
      width: "100%",
      height: PHOTO_HEIGHT,
      resizeMode: "cover",
      backgroundColor: theme.cardLight,
    },

    // FIX: All photo information sections have equal height.
    photoInfo: {
      height: CARD_HEIGHT - PHOTO_HEIGHT - 2,
      padding: 11,
      justifyContent: "space-between",
    },

    photoTitle: {
      color: theme.text,
      fontWeight: "bold",
      fontSize: 13,
    },

    photoCaption: {
      color: theme.secondary,
      fontSize: 11,
      marginTop: 5,
      minHeight: 28,
    },

    photoDate: {
      color: theme.lavender,
      fontSize: 10,
      marginTop: 8,
    },

    emptyContainer: {
      alignItems: "center",
      paddingHorizontal: 35,
      paddingVertical: 45,
    },

    emptyTitle: {
      color: theme.text,
      fontSize: 19,
      fontWeight: "bold",
      marginTop: 18,
    },

    emptyText: {
      color: theme.secondary,
      textAlign: "center",
      fontSize: 12,
      marginTop: 9,
      lineHeight: 20,
    },

    createButton: {
      backgroundColor: theme.button,
      paddingHorizontal: 20,
      paddingVertical: 13,
      borderRadius: 12,
      marginTop: 20,
    },

    createButtonText: {
      color: "#FFFFFF",
      fontWeight: "bold",
      fontSize: 12,
    },

    modalBackground: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.65)",
      justifyContent: "flex-end",
    },

    modalContent: {
      backgroundColor: theme.background,
      borderTopLeftRadius: 27,
      borderTopRightRadius: 27,
      padding: 22,
      paddingBottom: 35,
      maxHeight: "90%",
      borderTopWidth: 1,
      borderColor: theme.border,
    },

    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 22,
    },

    modalTitle: {
      color: theme.text,
      fontSize: 21,
      fontWeight: "bold",
    },

    imagePicker: {
      height: 190,
      borderRadius: 17,
      backgroundColor: theme.cardLight,
      borderWidth: 1,
      borderColor: theme.lavender,
      borderStyle: "dashed",
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
      marginBottom: 22,
    },

    previewImage: {
      width: "100%",
      height: "100%",
      resizeMode: "cover",
    },

    uploadText: {
      color: theme.text,
      fontWeight: "bold",
      marginTop: 10,
    },

    uploadHint: {
      color: theme.secondary,
      fontSize: 11,
      marginTop: 5,
    },

    inputLabel: {
      color: theme.text,
      fontSize: 13,
      fontWeight: "600",
      marginBottom: 9,
      marginTop: 8,
    },

    input: {
      backgroundColor: theme.input,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 13,
      color: theme.text,
      fontSize: 13,
      borderWidth: 1,
      borderColor: theme.border,
    },

    captionInput: {
      height: 90,
      paddingTop: 13,
    },

    saveButton: {
      marginTop: 25,
      borderRadius: 13,
      overflow: "hidden",
    },

    saveGradient: {
      padding: 16,
      alignItems: "center",
    },

    saveButtonText: {
      color: "#FFFFFF",
      fontWeight: "bold",
      fontSize: 14,
    },

    detailBackground: {
      flex: 1,
      backgroundColor: theme.background,
      justifyContent: "space-between",
    },

    detailHeader: {
      paddingTop: 55,
      paddingHorizontal: 22,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },

    detailImageContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },

    detailImage: {
      width: "100%",
      height: "100%",
    },

    detailInfo: {
      padding: 25,
      paddingBottom: 45,
      backgroundColor: theme.card,
      borderTopWidth: 1,
      borderColor: theme.border,
    },

    detailTitle: {
      color: theme.text,
      fontSize: 22,
      fontWeight: "bold",
    },

    detailCaption: {
      color: theme.secondary,
      fontSize: 14,
      marginTop: 10,
      lineHeight: 21,
    },

    detailDateRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      marginTop: 17,
    },

    detailDate: {
      color: theme.lavender,
      fontSize: 12,
    },
  });