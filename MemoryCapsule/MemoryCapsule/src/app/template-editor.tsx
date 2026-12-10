import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Modal,
  StatusBar,
  PanResponder,
  Alert,
  Platform,
  useWindowDimensions,
  Animated,
  Easing,
  Pressable,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system/legacy";
import ViewShot from "react-native-view-shot";

// STORAGE KEY FOR MY GALLERY
const GALLERY_STORAGE_KEY = "gallery_photos";

// ELEMENT TYPES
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

// SAFELY READ ROUTE PARAMETERS
const getParam = (value: string | string[] | undefined): string => {
  return Array.isArray(value) ? value[0] : value || "";
};

// READ PHOTOS OR STICKERS
const getPhotos = (value: string): string[] => {
  try {
    const parsed = JSON.parse(value || "[]");

    return Array.isArray(parsed)
      ? parsed.filter((item) => typeof item === "string")
      : [];
  } catch {
    return [];
  }
};

// COPY A PICTURE FROM TEMPORARY CACHE TO PERMANENT APP STORAGE
const copyToAppStorage = async (fromUri: string, prefix: string) => {
  if (Platform.OS === "web") return fromUri;

  if (!FileSystem.documentDirectory) {
    throw new Error("Device storage is unavailable.");
  }

  const folder = `${FileSystem.documentDirectory}capsules/`;
  const info = await FileSystem.getInfoAsync(folder);

  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(folder, {
      intermediates: true,
    });
  }

  const to = `${folder}${prefix}-${Date.now()}.jpg`;
  await FileSystem.copyAsync({ from: fromUri, to });

  return to;
};

// SMALL WAIT SO THE SCREEN CAN REDRAW BEFORE TAKING THE PICTURE
const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

// DEFAULT STICKERS FOR CAPSULE TEMPLATES
const getCapsuleStickers = (category: string): string[] => {
  const selectedCategory = category.toLowerCase();

  if (selectedCategory.includes("love")) {
    return ["❤️", "✨", "🌹"];
  }

  if (selectedCategory.includes("family")) {
    return ["🏡", "❤️", "🌸"];
  }

  if (
    selectedCategory.includes("birthday") ||
    selectedCategory.includes("special")
  ) {
    return ["🎂", "🎈", "🎉"];
  }

  if (
    selectedCategory.includes("friend") ||
    selectedCategory.includes("friendship")
  ) {
    return ["💗", "⭐", "🦋"];
  }

  if (selectedCategory.includes("graduation")) {
    return ["🎓", "✨", "🏆"];
  }

  return ["💌", "🌙", "⭐"];
};

// ARRANGE PHOTOS ACCORDING TO SELECTED LAYOUT
const arrangePhotoElements = (
  elements: CanvasElement[],
  layout: string,
  canvasWidth: number,
  canvasHeight: number
): CanvasElement[] => {
  const photos = elements.filter((item) => item.type === "photo");
  const count = photos.length;

  if (count === 0) return elements;

  const positions: {
    x: number;
    y: number;
    width: number;
    height: number;
    rotation: number;
  }[] = [];

  if (layout === "Grid") {
    const columns = count === 1 ? 1 : 2;
    const gap = 10;
    const padding = 12;

    const photoWidth =
      columns === 1
        ? Math.min(220, canvasWidth - padding * 2)
        : (canvasWidth - padding * 2 - gap) / 2;

    const rows = Math.ceil(count / columns);

    const photoHeight = Math.min(
      115,
      (canvasHeight - 90 - (rows - 1) * gap) / rows
    );

    photos.forEach((_, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);

      positions.push({
        x:
          columns === 1
            ? (canvasWidth - photoWidth) / 2
            : padding + column * (photoWidth + gap),
        y: 45 + row * (photoHeight + gap),
        width: photoWidth,
        height: photoHeight,
        rotation: 0,
      });
    });
  } else if (layout === "Filmstrip") {
    const photoWidth = Math.min(230, canvasWidth - 45);
    const gap = 5;
    const topPadding = 22;
    const bottomPadding = 22;

    const availableHeight =
      canvasHeight - topPadding - bottomPadding - gap * (count - 1);

    const photoHeight = Math.max(35, availableHeight / count);

    photos.forEach((_, index) => {
      positions.push({
        x: (canvasWidth - photoWidth) / 2,
        y: topPadding + index * (photoHeight + gap),
        width: photoWidth,
        height: photoHeight,
        rotation: 0,
      });
    });
  } else {
    const columns = count === 1 ? 1 : 2;
    const gap = 12;
    const padding = 12;

    const photoWidth =
      columns === 1
        ? Math.min(175, canvasWidth - padding * 2)
        : (canvasWidth - padding * 2 - gap) / 2;

    const rows = Math.ceil(count / columns);

    const photoHeight = Math.min(
      125,
      (canvasHeight - 55 - (rows - 1) * 10) / rows
    );

    photos.forEach((_, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);

      positions.push({
        x:
          columns === 1
            ? (canvasWidth - photoWidth) / 2
            : padding + column * (photoWidth + gap),
        y: 25 + row * (photoHeight + 10),
        width: photoWidth,
        height: photoHeight,
        rotation: index % 2 === 0 ? -2 : 2,
      });
    });
  }

  let photoIndex = 0;

  return elements.map((item) => {
    if (item.type !== "photo") return item;

    const position = positions[photoIndex++];

    return {
      ...item,
      ...position,
    };
  });
};

// ANIMATED BACKGROUND: SLOWLY ROTATING STAR CIRCLE
function AnimatedStarCircle() {
  const rotation = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const rotateAnimation = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 24000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    rotateAnimation.start();
    pulseAnimation.start();

    return () => {
      rotateAnimation.stop();
      pulseAnimation.stop();
    };
  }, [rotation, pulse]);

  const spin = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const circleScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.96, 1.04],
  });

  const starOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.25, 0.8],
  });

  const reverseStarOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.8, 0.25],
  });

  return (
    <View pointerEvents="none" style={styles.animatedBackground}>
      <Animated.View
        style={[
          styles.starCircle,
          {
            transform: [{ rotate: spin }, { scale: circleScale }],
          },
        ]}
      >
        <View style={[styles.orbitStar, styles.orbitStarTop]}>
          <Text style={styles.backgroundStar}>✦</Text>
        </View>

        <View style={[styles.orbitStar, styles.orbitStarRight]}>
          <Text style={styles.backgroundStar}>✧</Text>
        </View>

        <View style={[styles.orbitStar, styles.orbitStarBottom]}>
          <Text style={styles.backgroundStar}>✦</Text>
        </View>

        <View style={[styles.orbitStar, styles.orbitStarLeft]}>
          <Text style={styles.backgroundStar}>✧</Text>
        </View>

        <View style={styles.circleCenterStar}>
          <Text style={styles.backgroundStarLarge}>✦</Text>
        </View>
      </Animated.View>

      <Animated.View
        style={[
          styles.backgroundSmallStar,
          styles.backgroundSmallStarOne,
          { opacity: starOpacity },
        ]}
      >
        <Text style={styles.backgroundStar}>✧</Text>
      </Animated.View>

      <Animated.View
        style={[
          styles.backgroundSmallStar,
          styles.backgroundSmallStarTwo,
          { opacity: reverseStarOpacity },
        ]}
      >
        <Text style={styles.backgroundStar}>✦</Text>
      </Animated.View>
    </View>
  );
}

// DRAGGABLE CANVAS ELEMENT
function DraggableElement({
  item,
  selected,
  onSelect,
  onMove,
  photoLayout,
  canvasWidth,
  canvasHeight,
}: {
  item: CanvasElement;
  selected: boolean;
  onSelect: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  photoLayout: string;
  canvasWidth: number;
  canvasHeight: number;
}) {
  const position = useRef({
    x: item.x,
    y: item.y,
  });

  const startPosition = useRef({
    x: item.x,
    y: item.y,
  });

  useEffect(() => {
    position.current = {
      x: item.x,
      y: item.y,
    };
  }, [item.x, item.y]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,

      onPanResponderGrant: () => {
        startPosition.current = { ...position.current };
        onSelect(item.id);
      },

      onPanResponderMove: (_, gesture) => {
        const newX = Math.max(
          0,
          Math.min(
            canvasWidth - item.width,
            startPosition.current.x + gesture.dx
          )
        );

        const newY = Math.max(
          0,
          Math.min(
            canvasHeight - item.height,
            startPosition.current.y + gesture.dy
          )
        );

        position.current = { x: newX, y: newY };
        onMove(item.id, newX, newY);
      },
    })
  ).current;

  return (
    <View
      {...panResponder.panHandlers}
      style={[
        styles.canvasElement,
        item.type === "photo" && photoLayout === "Polaroid"
          ? styles.polaroidFrame
          : null,
        item.type === "photo" && photoLayout === "Filmstrip"
          ? styles.filmstripFrame
          : null,
        {
          left: item.x,
          top: item.y,
          width: item.width,
          height: item.height,
          transform: [{ rotate: `${item.rotation}deg` }],
          borderWidth: selected ? 2 : 0,
          borderColor: selected ? "#E5C783" : "transparent",
        },
      ]}
    >
      {item.type === "photo" &&
        item.uri &&
        (photoLayout === "Polaroid" ? (
          <View style={styles.polaroidContent}>
            <Image
              source={{ uri: item.uri }}
              style={styles.polaroidImage}
              resizeMode="cover"
            />
            <View style={styles.polaroidCaption} />
          </View>
        ) : photoLayout === "Filmstrip" ? (
          <View style={styles.filmstripContent}>
            <View style={styles.filmstripHoles}>
              {[1, 2, 3].map((number) => (
                <View key={`left-${number}`} style={styles.filmstripHole} />
              ))}
            </View>

            <Image
              source={{ uri: item.uri }}
              style={styles.filmstripImage}
              resizeMode="cover"
            />

            <View style={styles.filmstripHoles}>
              {[1, 2, 3].map((number) => (
                <View key={`right-${number}`} style={styles.filmstripHole} />
              ))}
            </View>
          </View>
        ) : (
          <Image
            source={{ uri: item.uri }}
            style={styles.canvasPhoto}
            resizeMode="cover"
          />
        ))}

      {item.type === "text" && (
        <View style={styles.canvasTextContainer}>
          <Text
            style={{
              color: item.color || "#FFFFFF",
              fontSize: item.fontSize || 18,
              fontWeight: "800",
              textAlign: "center",
            }}
          >
            {item.text}
          </Text>
        </View>
      )}

      {item.type === "sticker" && (
        <Text style={styles.stickerText}>{item.text}</Text>
      )}
    </View>
  );
}

// MAIN TEMPLATE EDITOR
export default function TemplateEditorScreen() {
  const params = useLocalSearchParams<{
    templateId?: string;
    title?: string;
    category?: string;
    specialMessage?: string;
    coverImage?: string;
    images?: string;
    photoLayout?: string;
    photoText?: string;
    mode?: string;
    message?: string;
    image?: string;
    stickers?: string;
    capsuleTemplateId?: string;
    capsuleTemplateTitle?: string;
    capsuleTemplateCategory?: string;
    capsuleTemplateImage?: string;
    capsuleTemplateLetter?: string;
    capsuleTemplateMessage?: string;
    capsuleTemplateInscription?: string;
  }>();

  const { width: screenWidth } = useWindowDimensions();

  const canvasWidth = Math.max(280, screenWidth - 40);
  const canvasHeight = 470;

  const mode = getParam(params.mode);

  const isGalleryMode = mode === "gallery" || mode === "photo";

  const isCapsuleMode =
    mode === "capsule" || Boolean(params.capsuleTemplateId);

  const templateTitle =
    getParam(params.capsuleTemplateTitle) || getParam(params.title);

  const category =
    getParam(params.capsuleTemplateCategory) || getParam(params.category);

  const templateMessage =
    getParam(params.capsuleTemplateMessage) ||
    getParam(params.message) ||
    getParam(params.specialMessage);

  const capsuleLetter = getParam(params.capsuleTemplateLetter);

  const templateImage =
    getParam(params.capsuleTemplateImage) || getParam(params.image);

  const coverImage = getParam(params.coverImage);

  const initialPhotos = getPhotos(getParam(params.images));

  const initialPhotoLayout = getParam(params.photoLayout) || "Grid";

  const initialStickers = getPhotos(getParam(params.stickers));

  // SAVE CANVAS IMAGE
  const viewShotRef = useRef<any>(null);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  // SUCCESS POPUP STATE
  const [successModal, setSuccessModal] = useState(false);

  const [photoLayout, setPhotoLayout] = useState(initialPhotoLayout);
  const [backgroundColor, setBackgroundColor] = useState("#211B43");

  // BACK BUTTON HOVER STATE
  const [backHovered, setBackHovered] = useState(false);

  // INITIALIZE TEMPLATE DESIGN
  const [elements, setElements] = useState<CanvasElement[]>(() => {
    const initial: CanvasElement[] = [];

    const photosToShow =
      initialPhotos.length > 0
        ? initialPhotos.slice(0, 6)
        : templateImage
          ? [templateImage]
          : [];

    photosToShow.forEach((uri, index) => {
      initial.push({
        id: `photo-${index}`,
        type: "photo",
        uri,
        x: 0,
        y: 0,
        width: 105,
        height: 110,
        rotation: 0,
      });
    });

    // ADD THE TEMPLATE MESSAGE
    if (templateMessage.trim()) {
      initial.push({
        id: "initial-message",
        type: "text",
        text: templateMessage,
        x: 20,
        y: 320,
        width: canvasWidth - 40,
        height: 65,
        rotation: 0,
        fontSize: 16,
        color: "#FFFFFF",
      });
    } else {
      const initialText = getParam(params.photoText);

      if (initialText.trim()) {
        initial.push({
          id: "initial-text",
          type: "text",
          text: initialText,
          x: 20,
          y: 350,
          width: canvasWidth - 40,
          height: 65,
          rotation: 0,
          fontSize: 16,
          color: "#FFFFFF",
        });
      }
    }

    // ADD CAPSULE LETTER AS A SEPARATE EDITABLE ELEMENT
    if (capsuleLetter.trim()) {
      initial.push({
        id: "capsule-letter",
        type: "text",
        text: capsuleLetter,
        x: 20,
        y: 385,
        width: canvasWidth - 40,
        height: 70,
        rotation: 0,
        fontSize: 12,
        color: "#F1DDBB",
      });
    }

    // ADD TEMPLATE STICKERS
    const stickersToShow =
      initialStickers.length > 0
        ? initialStickers
        : isCapsuleMode
          ? getCapsuleStickers(category)
          : [];

    stickersToShow.forEach((emoji, index) => {
      initial.push({
        id: `template-sticker-${index}`,
        type: "sticker",
        text: emoji,
        x: 25 + index * 70,
        y: 245,
        width: 55,
        height: 55,
        rotation: 0,
      });
    });

    return arrangePhotoElements(
      initial,
      initialPhotoLayout,
      canvasWidth,
      canvasHeight
    );
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [textModal, setTextModal] = useState(false);
  const [textValue, setTextValue] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [undoHistory, setUndoHistory] = useState<CanvasElement[][]>([]);

  const selectedElement = elements.find((item) => item.id === selectedId);

  const photoCount = elements.filter((item) => item.type === "photo").length;

  // SAVE HISTORY BEFORE CHANGES
  const saveHistory = () => {
    setUndoHistory((previous) => [...previous.slice(-14), elements]);
  };

  // SELECT ELEMENT
  const selectElement = useCallback((id: string) => {
    setSelectedId(id);
  }, []);

  // MOVE ELEMENT
  const moveElement = useCallback((id: string, x: number, y: number) => {
    setElements((previous) =>
      previous.map((item) => (item.id === id ? { ...item, x, y } : item))
    );
  }, []);

  // CHANGE PHOTO LAYOUT
  const changePhotoLayout = (layout: string) => {
    if (layout === photoLayout) return;

    saveHistory();
    setPhotoLayout(layout);

    setElements((previous) =>
      arrangePhotoElements(previous, layout, canvasWidth, canvasHeight)
    );

    setSelectedId(null);
  };

  // ADD PHOTOS FROM PHONE GALLERY
  const addPhotos = async () => {
    try {
      const remaining = Math.max(0, 6 - photoCount);

      if (remaining === 0) {
        Alert.alert("Photo Limit", "You can add up to 6 photos to this design.");
        return;
      }

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow access to your photo gallery."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        selectionLimit: remaining,
        quality: 0.9,
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      saveHistory();

      const newElements: CanvasElement[] = result.assets.map(
        (asset, index) => ({
          id: `photo-${Date.now()}-${index}`,
          type: "photo",
          uri: asset.uri,
          x: 0,
          y: 0,
          width: 105,
          height: 110,
          rotation: 0,
        })
      );

      setElements((previous) =>
        arrangePhotoElements(
          [...previous, ...newElements],
          photoLayout,
          canvasWidth,
          canvasHeight
        )
      );

      setSelectedId(newElements[0]?.id || null);

      Alert.alert(
        "Photos Added",
        `${newElements.length} photo(s) added successfully.`
      );
    } catch (error) {
      console.log("Photo selection error:", error);
      Alert.alert("Error", "Unable to open your gallery. Please try again.");
    }
  };

  // OPEN TEXT EDITOR
  const openTextEditor = () => {
    if (selectedElement?.type === "text") {
      setEditingId(selectedElement.id);
      setTextValue(selectedElement.text || "");
    } else {
      setEditingId(null);
      setTextValue("");
    }

    setTextModal(true);
  };

  // ADD OR UPDATE TEXT
  const saveText = () => {
    if (!textValue.trim()) {
      Alert.alert("Empty Text", "Please enter some text.");
      return;
    }

    saveHistory();

    if (editingId) {
      setElements((previous) =>
        previous.map((item) =>
          item.id === editingId ? { ...item, text: textValue } : item
        )
      );
    } else {
      const newText: CanvasElement = {
        id: `text-${Date.now()}`,
        type: "text",
        text: textValue,
        x: 30,
        y: 200,
        width: canvasWidth - 60,
        height: 65,
        rotation: 0,
        fontSize: 18,
        color: "#FFFFFF",
      };

      setElements((previous) => [...previous, newText]);
      setSelectedId(newText.id);
    }

    setTextModal(false);
    setEditingId(null);
    setTextValue("");
  };

  // ADD STICKER
  const addSticker = (emoji: string) => {
    saveHistory();

    const newSticker: CanvasElement = {
      id: `sticker-${Date.now()}`,
      type: "sticker",
      text: emoji,
      x: 110,
      y: 180,
      width: 65,
      height: 65,
      rotation: 0,
    };

    setElements((previous) => [...previous, newSticker]);
    setSelectedId(newSticker.id);
  };

  // RESIZE SELECTED ELEMENT
  const resizeElement = (amount: number) => {
    if (!selectedElement) return;

    saveHistory();

    setElements((previous) =>
      previous.map((item) => {
        if (item.id !== selectedId) return item;

        return {
          ...item,
          width: Math.max(40, Math.min(260, item.width + amount)),
          height: Math.max(40, Math.min(260, item.height + amount)),
        };
      })
    );
  };

  // ROTATE SELECTED ELEMENT
  const rotateElement = () => {
    if (!selectedElement) return;

    saveHistory();

    setElements((previous) =>
      previous.map((item) =>
        item.id === selectedId
          ? { ...item, rotation: item.rotation + 15 }
          : item
      )
    );
  };

  // DELETE SELECTED ELEMENT
  const deleteElement = () => {
    if (!selectedId) return;

    saveHistory();

    setElements((previous) =>
      previous.filter((item) => item.id !== selectedId)
    );

    setSelectedId(null);
  };

  // UNDO LAST CHANGE
  const undoChange = () => {
    if (undoHistory.length === 0) return;

    const previous = undoHistory[undoHistory.length - 1];

    setElements(previous);
    setUndoHistory((history) => history.slice(0, -1));
    setSelectedId(null);
  };

  // CHANGE CANVAS BACKGROUND
  const changeBackground = () => {
    const colors = [
      "#211B43",
      "#F4E6D3",
      "#D9C5E8",
      "#E7D8B1",
      "#263B4A",
      "#FFFFFF",
      "#17113D",
    ];

    const currentIndex = colors.indexOf(backgroundColor);
    const nextColor = colors[(currentIndex + 1) % colors.length];

    setBackgroundColor(nextColor);
  };

  // SAVE FINISHED GALLERY DESIGN AS ONE IMAGE
  const saveToMyGallery = async () => {
    if (savingRef.current) return;

    if (elements.length === 0) {
      Alert.alert(
        "Empty Design",
        "Add a photo, text or sticker before saving your design."
      );
      return;
    }

    savingRef.current = true;
    setSaving(true);

    try {
      if (!viewShotRef.current) {
        throw new Error("Design canvas is not ready.");
      }

      setSelectedId(null);
      await wait(150);

      const capturedUri = await viewShotRef.current.capture();

      let destinationUri: string = capturedUri;

      if (Platform.OS !== "web") {
        if (!FileSystem.documentDirectory) {
          throw new Error("Device storage is unavailable.");
        }

        const galleryFolder = `${FileSystem.documentDirectory}gallery/`;
        const folderInfo = await FileSystem.getInfoAsync(galleryFolder);

        if (!folderInfo.exists) {
          await FileSystem.makeDirectoryAsync(galleryFolder, {
            intermediates: true,
          });
        }

        const fileName = `gallery-design-${Date.now()}.jpg`;
        destinationUri = `${galleryFolder}${fileName}`;

        await FileSystem.copyAsync({
          from: capturedUri,
          to: destinationUri,
        });
      }

      const existingData = await AsyncStorage.getItem(GALLERY_STORAGE_KEY);

      let galleryPhotos: any[] = [];

      if (existingData) {
        const parsed = JSON.parse(existingData);

        if (Array.isArray(parsed)) {
          galleryPhotos = parsed;
        }
      }

      const savedText = elements
        .filter((item) => item.type === "text")
        .map((item) => item.text)
        .filter(Boolean)
        .join(" ");

      const newGalleryCard = {
        id: `gallery-${Date.now()}`,
        uri: destinationUri,
        title: templateTitle || "My New Design",
        caption: savedText,
        date: new Date().toISOString().split("T")[0],
      };

      galleryPhotos.unshift(newGalleryCard);

      await AsyncStorage.setItem(
        GALLERY_STORAGE_KEY,
        JSON.stringify(galleryPhotos)
      );

      setSuccessModal(true);
    } catch (error) {
      console.error("Gallery design save error:", error);

      Alert.alert(
        "Save Failed",
        "Your design could not be saved. Please try again."
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  // CONTINUE TO CREATE CAPSULE
  const continueToCapsule = async () => {
    if (elements.length === 0) {
      Alert.alert(
        "Empty Design",
        "Add at least one photo, text or sticker before continuing."
      );
      return;
    }

    if (savingRef.current) return;

    savingRef.current = true;
    setSaving(true);

    try {
      if (!viewShotRef.current) {
        throw new Error("Design canvas is not ready.");
      }

      setSelectedId(null);
      await wait(150);

      const captured = await viewShotRef.current.capture();
      const designImage = await copyToAppStorage(captured, "capsule-design");

      const textElements = elements
        .filter((item) => item.type === "text")
        .map((item) => item.text || "");

      router.push({
        pathname: "/create-capsule",
        params: {
          capsuleTemplateId: getParam(params.capsuleTemplateId),
          capsuleTemplateTitle:
            getParam(params.capsuleTemplateTitle) || templateTitle,
          capsuleTemplateCategory:
            getParam(params.capsuleTemplateCategory) || category,
          capsuleTemplateMessage:
            getParam(params.capsuleTemplateMessage) || templateMessage,
          designImage,
          photoText: textElements.join("\n"),
        },
      });
    } catch (error) {
      console.error("Capsule design error:", error);
      Alert.alert("Error", "Could not save your design. Please try again.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  // SAVE BUTTON ACTION
  const handleSaveDesign = () => {
    if (saving) return;

    if (isGalleryMode) {
      saveToMyGallery();
    } else {
      continueToCapsule();
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={["#080B24", "#17113D", "#090B20"]}
        style={StyleSheet.absoluteFill}
      />

      {/* ANIMATED BACKGROUND */}
      <AnimatedStarCircle />

      {/* HEADER */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          onHoverIn={() => setBackHovered(true)}
          onHoverOut={() => setBackHovered(false)}
          style={({ pressed }) => [
            styles.headerIcon,
            backHovered && styles.headerIconHovered,
            pressed && styles.headerIconPressed,
          ]}
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </Pressable>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Template Studio</Text>
          <Text style={styles.headerSubtitle}>Design your memory</Text>
        </View>

        <TouchableOpacity onPress={undoChange} style={styles.headerIcon}>
          <Ionicons
            name="arrow-undo"
            size={21}
            color={undoHistory.length > 0 ? "#E5C783" : "#77718E"}
          />
        </TouchableOpacity>
      </View>

      {/* TEMPLATE INFORMATION */}
      <View style={styles.designInfo}>
        <View>
          <Text style={styles.designName}>
            {templateTitle || "My New Design"}
          </Text>

          <Text style={styles.designCategory}>
            {category || "Personal"} Memory
          </Text>
        </View>

        <View style={styles.layoutBadge}>
          <Text style={styles.layoutBadgeText}>{photoLayout}</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* CANVAS CAPTURE AREA */}
        <View style={styles.canvasWrapper}>
          <ViewShot
            ref={viewShotRef}
            options={{
              format: "jpg",
              quality: 0.95,
              result: "tmpfile",
            }}
            style={{
              width: canvasWidth,
              height: canvasHeight,
              borderRadius: 12,
              overflow: "hidden",
            }}
          >
            <View
              collapsable={false}
              style={[
                styles.canvas,
                {
                  width: canvasWidth,
                  height: canvasHeight,
                  backgroundColor: backgroundColor,
                },
              ]}
            >
              {coverImage ? (
                <Image
                  source={{ uri: coverImage }}
                  style={styles.canvasBackgroundImage}
                  resizeMode="cover"
                />
              ) : null}

              {coverImage ? <View style={styles.canvasImageOverlay} /> : null}

              {elements.map((item) => (
                <DraggableElement
                  key={item.id}
                  item={item}
                  selected={selectedId === item.id}
                  onSelect={selectElement}
                  onMove={moveElement}
                  photoLayout={photoLayout}
                  canvasWidth={canvasWidth}
                  canvasHeight={canvasHeight}
                />
              ))}

              {elements.length === 0 && (
                <View style={styles.emptyCanvas}>
                  <Ionicons
                    name="images-outline"
                    size={45}
                    color="#D9B978"
                  />

                  <Text style={styles.emptyCanvasTitle}>Start Creating</Text>

                  <Text style={styles.emptyCanvasText}>
                    Add photos, text and stickers to your design.
                  </Text>
                </View>
              )}
            </View>
          </ViewShot>
        </View>

        <Text style={styles.canvasHint}>
          Tap and drag any element to move it around.
        </Text>

        {/* PHOTO COUNTER */}
        <Text style={styles.photoCounter}>{photoCount} / 6 photos added</Text>

        {/* SELECTED ELEMENT CONTROLS */}
        {selectedElement && (
          <View style={styles.selectionPanel}>
            <Text style={styles.panelTitle}>Edit Selected Element</Text>

            <View style={styles.selectionButtons}>
              {selectedElement.type === "text" && (
                <TouchableOpacity
                  style={styles.controlButton}
                  onPress={openTextEditor}
                >
                  <Ionicons
                    name="create-outline"
                    size={20}
                    color="#E5C783"
                  />
                  <Text style={styles.controlText}>Edit Text</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={styles.controlButton}
                onPress={() => resizeElement(-10)}
              >
                <Ionicons
                  name="remove-circle-outline"
                  size={20}
                  color="#E5C783"
                />
                <Text style={styles.controlText}>Smaller</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.controlButton}
                onPress={() => resizeElement(10)}
              >
                <Ionicons
                  name="add-circle-outline"
                  size={20}
                  color="#E5C783"
                />
                <Text style={styles.controlText}>Larger</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.controlButton}
                onPress={rotateElement}
              >
                <Ionicons
                  name="refresh-outline"
                  size={20}
                  color="#E5C783"
                />
                <Text style={styles.controlText}>Rotate</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.controlButton}
                onPress={deleteElement}
              >
                <Ionicons
                  name="trash-outline"
                  size={20}
                  color="#F28A9D"
                />
                <Text style={[styles.controlText, { color: "#F28A9D" }]}>
                  Delete
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* EDITING TOOLS */}
        <Text style={styles.toolsHeading}>Create Your Design</Text>

        <View style={styles.toolsContainer}>
          <TouchableOpacity style={styles.toolButton} onPress={addPhotos}>
            <View style={styles.toolIcon}>
              <Ionicons name="images-outline" size={23} color="#E5C783" />
            </View>
            <Text style={styles.toolText}>Photos</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.toolButton} onPress={openTextEditor}>
            <View style={styles.toolIcon}>
              <Ionicons name="text-outline" size={23} color="#D8C5FF" />
            </View>
            <Text style={styles.toolText}>Text</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.toolButton}
            onPress={() => addSticker("❤️")}
          >
            <View style={styles.toolIcon}>
              <Ionicons name="heart-outline" size={23} color="#F28A9D" />
            </View>
            <Text style={styles.toolText}>Stickers</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.toolButton}
            onPress={changeBackground}
          >
            <View style={styles.toolIcon}>
              <Ionicons
                name="color-palette-outline"
                size={23}
                color="#B8D9FF"
              />
            </View>
            <Text style={styles.toolText}>Background</Text>
          </TouchableOpacity>
        </View>

        {/* STICKER COLLECTION */}
        <Text style={styles.toolsHeading}>Add Decorations</Text>

        <View style={styles.stickerCollection}>
          {["❤️", "✨", "🌸", "⭐", "🦋", "💕", "🌙", "🎀"].map(
            (emoji, index) => (
              <TouchableOpacity
                key={`${emoji}-${index}`}
                style={styles.stickerButton}
                onPress={() => addSticker(emoji)}
              >
                <Text style={styles.stickerOption}>{emoji}</Text>
              </TouchableOpacity>
            )
          )}
        </View>

        {/* LAYOUT OPTIONS */}
        <Text style={styles.toolsHeading}>Photo Layout</Text>

        <View style={styles.layoutOptions}>
          {["Grid", "Filmstrip", "Polaroid"].map((layout) => (
            <TouchableOpacity
              key={layout}
              style={[
                styles.layoutOption,
                photoLayout === layout && styles.activeLayout,
              ]}
              onPress={() => changePhotoLayout(layout)}
            >
              <Text
                style={[
                  styles.layoutOptionText,
                  photoLayout === layout && styles.activeLayoutText,
                ]}
              >
                {layout}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* SAVE AND CONTINUE */}
        <TouchableOpacity
          style={[styles.saveButton, saving && { opacity: 0.65 }]}
          onPress={handleSaveDesign}
          disabled={saving}
          activeOpacity={0.85}
        >
          <Ionicons
            name={isGalleryMode ? "images-outline" : "checkmark-circle-outline"}
            size={21}
            color="#17113D"
          />

          <Text style={styles.saveButtonText}>
            {saving
              ? "Saving Design..."
              : isGalleryMode
                ? "Save to My Gallery"
                : "Save Design & Continue"}
          </Text>

          {!saving && (
            <Ionicons name="arrow-forward" size={18} color="#17113D" />
          )}
        </TouchableOpacity>

        <Text style={styles.footerText}>
          Every little detail makes your memory special.
        </Text>
      </ScrollView>

      {/* TEXT EDITOR MODAL */}
      <Modal
        visible={textModal}
        transparent
        animationType="slide"
        onRequestClose={() => setTextModal(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.textModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId ? "Edit Your Text" : "Add New Text"}
              </Text>

              <TouchableOpacity onPress={() => setTextModal(false)}>
                <Ionicons name="close" size={25} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.textInput}
              placeholder="Write something special..."
              placeholderTextColor="#9189AD"
              value={textValue}
              onChangeText={setTextValue}
              multiline
              maxLength={200}
              autoFocus
            />

            <Text style={styles.characterCount}>
              {textValue.length}/200
            </Text>

            <TouchableOpacity
              style={styles.modalSaveButton}
              onPress={saveText}
            >
              <Text style={styles.modalSaveText}>Add to Design</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* GALLERY SUCCESS POPUP */}
      <Modal
        visible={successModal}
        transparent
        animationType="fade"
        onRequestClose={() => setSuccessModal(false)}
      >
        <View style={styles.successOverlay}>
          <View style={styles.successCard}>
            <View style={styles.cartoonCircle}>
              <Text style={styles.cartoonEmoji}>🥳</Text>
              <Text style={styles.cartoonSparkle}>✨</Text>
              <Text style={styles.cartoonStar}>⭐</Text>
            </View>

            <Text style={styles.successTitle}>Yay! It's Saved!</Text>

            <Text style={styles.successSubtitle}>
              Your beautiful gallery photo has been added successfully!
            </Text>

            <Text style={styles.successDecoration}>💜 ✨ 💜</Text>

            <TouchableOpacity
              style={styles.successButton}
              onPress={() => {
                setSuccessModal(false);
                router.replace("/gallery");
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.successButtonText}>View My Gallery</Text>

              <Ionicons name="arrow-forward" size={18} color="#17113D" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setSuccessModal(false)}
              style={styles.successCloseButton}
            >
              <Text style={styles.successCloseText}>Continue Editing</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#080B24",
  },

  // ANIMATED BACKGROUND
  animatedBackground: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
    zIndex: 0,
  },
  starCircle: {
    position: "absolute",
    top: 135,
    right: -65,
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 1,
    borderColor: "rgba(229,199,131,0.18)",
    backgroundColor: "rgba(190,170,255,0.025)",
  },
  orbitStar: {
    position: "absolute",
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  orbitStarTop: {
    top: -14,
    left: 101,
  },
  orbitStarRight: {
    right: -14,
    top: 101,
  },
  orbitStarBottom: {
    bottom: -14,
    left: 101,
  },
  orbitStarLeft: {
    left: -14,
    top: 101,
  },
  circleCenterStar: {
    position: "absolute",
    top: 91,
    left: 91,
  },
  backgroundStar: {
    color: "#E5C783",
    fontSize: 19,
  },
  backgroundStarLarge: {
    color: "rgba(229,199,131,0.55)",
    fontSize: 30,
  },
  backgroundSmallStar: {
    position: "absolute",
  },
  backgroundSmallStarOne: {
    top: 315,
    right: 55,
  },
  backgroundSmallStarTwo: {
    top: 430,
    left: 38,
  },

  // HEADER
  header: {
    paddingTop: 53,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.09)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerIconHovered: {
    backgroundColor: "rgba(229,199,131,0.22)",
    borderWidth: 1,
    borderColor: "rgba(229,199,131,0.65)",
  },
  headerIconPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.92 }],
  },
  headerTitleContainer: {
    alignItems: "center",
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
  },
  headerSubtitle: {
    color: "#B8B4D0",
    fontSize: 10,
    marginTop: 3,
  },

  // DESIGN INFORMATION
  designInfo: {
    paddingHorizontal: 20,
    marginTop: 22,
    marginBottom: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  designName: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  designCategory: {
    color: "#B8B4D0",
    fontSize: 11,
    marginTop: 4,
  },
  layoutBadge: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 15,
    backgroundColor: "rgba(229,199,131,0.12)",
    borderWidth: 1,
    borderColor: "rgba(229,199,131,0.3)",
  },
  layoutBadgeText: {
    color: "#E5C783",
    fontSize: 10,
    fontWeight: "700",
  },
  scrollContent: {
    paddingBottom: 35,
  },

  // CANVAS
  canvasWrapper: {
    alignItems: "center",
    paddingHorizontal: 20,
  },
  canvas: {
    borderRadius: 12,
    overflow: "hidden",
    position: "relative",
    elevation: 7,
  },
  canvasBackgroundImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
    opacity: 0.35,
  },
  canvasImageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(15,10,35,0.20)",
  },
  canvasElement: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderRadius: 5,
    zIndex: 2,
  },
  canvasPhoto: {
    width: "100%",
    height: "100%",
    borderRadius: 4,
  },
  canvasTextContainer: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    padding: 4,
  },
  stickerText: {
    fontSize: 43,
    textAlign: "center",
  },
  emptyCanvas: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
  },
  emptyCanvasTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "800",
    marginTop: 13,
  },
  emptyCanvasText: {
    color: "#D0CBE2",
    fontSize: 12,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 19,
  },
  canvasHint: {
    color: "#AFA7C9",
    fontSize: 10,
    textAlign: "center",
    marginTop: 12,
  },
  photoCounter: {
    color: "#E5C783",
    fontSize: 11,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 8,
  },

  // SELECTED ELEMENT CONTROLS
  selectionPanel: {
    marginHorizontal: 20,
    marginTop: 18,
    padding: 15,
    borderRadius: 16,
    backgroundColor: "rgba(229,199,131,0.09)",
    borderWidth: 1,
    borderColor: "rgba(229,199,131,0.25)",
  },
  panelTitle: {
    color: "#E5C783",
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 13,
  },
  selectionButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 13,
  },
  controlButton: {
    alignItems: "center",
    minWidth: 58,
    gap: 5,
  },
  controlText: {
    color: "#E0DCEC",
    fontSize: 9,
    fontWeight: "600",
  },

  // EDITING TOOLS
  toolsHeading: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    marginTop: 25,
    marginBottom: 13,
    paddingHorizontal: 20,
  },
  toolsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginHorizontal: 20,
    paddingVertical: 17,
    borderRadius: 18,
    backgroundColor: "rgba(191,170,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(213,194,255,0.14)",
  },
  toolButton: {
    alignItems: "center",
    gap: 7,
  },
  toolIcon: {
    width: 47,
    height: 47,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  toolText: {
    color: "#D8D2E8",
    fontSize: 10,
    fontWeight: "600",
  },

  // STICKERS
  stickerCollection: {
    marginHorizontal: 20,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  stickerButton: {
    width: 55,
    height: 55,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  stickerOption: {
    fontSize: 27,
  },

  // PHOTO LAYOUT OPTIONS
  layoutOptions: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 20,
  },
  layoutOption: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  activeLayout: {
    backgroundColor: "#E5C783",
    borderColor: "#E5C783",
  },
  layoutOptionText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  activeLayoutText: {
    color: "#17113D",
  },

  // SAVE BUTTON
  saveButton: {
    marginHorizontal: 20,
    marginTop: 30,
    height: 53,
    borderRadius: 15,
    backgroundColor: "#E5C783",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  saveButtonText: {
    color: "#17113D",
    fontSize: 13,
    fontWeight: "800",
  },
  footerText: {
    color: "#AFA7C9",
    fontSize: 10,
    textAlign: "center",
    marginTop: 18,
  },

  // TEXT EDITOR MODAL
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    justifyContent: "center",
    padding: 20,
  },
  textModal: {
    backgroundColor: "#171536",
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(213,194,255,0.2)",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  modalTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },
  textInput: {
    minHeight: 120,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1,
    borderColor: "rgba(213,194,255,0.2)",
    color: "#FFFFFF",
    padding: 14,
    fontSize: 14,
    textAlignVertical: "top",
  },
  characterCount: {
    color: "#AFA7C9",
    fontSize: 10,
    textAlign: "right",
    marginTop: 7,
  },
  modalSaveButton: {
    backgroundColor: "#E5C783",
    height: 47,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 17,
  },
  modalSaveText: {
    color: "#17113D",
    fontSize: 13,
    fontWeight: "800",
  },

  // POLAROID PHOTO FRAME
  polaroidFrame: {
    backgroundColor: "#FFFFFF",
    borderRadius: 3,
    padding: 5,
    paddingBottom: 9,
    elevation: 5,
  },
  polaroidContent: {
    flex: 1,
    width: "100%",
    backgroundColor: "#FFFFFF",
  },
  polaroidImage: {
    width: "100%",
    flex: 1,
  },
  polaroidCaption: {
    height: 17,
    backgroundColor: "#FFFFFF",
  },

  // FILMSTRIP OUTER FRAME
  filmstripFrame: {
    backgroundColor: "#080808",
    borderRadius: 3,
    paddingVertical: 5,
    paddingHorizontal: 5,
    borderWidth: 1,
    borderColor: "#5A5A5A",
  },
  filmstripContent: {
    flex: 1,
    width: "100%",
    height: "100%",
    flexDirection: "row",
    alignItems: "stretch",
    justifyContent: "space-between",
    backgroundColor: "#080808",
    gap: 5,
  },
  filmstripHoles: {
    width: 10,
    height: "100%",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#080808",
  },
  filmstripHole: {
    width: 6,
    height: 8,
    borderRadius: 2,
    backgroundColor: "#E5E0D0",
  },
  filmstripImage: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    alignSelf: "stretch",
    borderRadius: 2,
    backgroundColor: "#333333",
  },

  // GALLERY SUCCESS POPUP
  successOverlay: {
    flex: 1,
    backgroundColor: "rgba(4, 3, 18, 0.82)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 25,
  },
  successCard: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: "#17113D",
    borderRadius: 28,
    paddingHorizontal: 25,
    paddingVertical: 30,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#D9B978",
    elevation: 15,
  },
  cartoonCircle: {
    width: 125,
    height: 125,
    borderRadius: 65,
    backgroundColor: "#30245D",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#D9B978",
    marginBottom: 20,
    position: "relative",
  },
  cartoonEmoji: {
    fontSize: 72,
  },
  cartoonSparkle: {
    position: "absolute",
    top: 3,
    right: 0,
    fontSize: 25,
  },
  cartoonStar: {
    position: "absolute",
    bottom: 5,
    left: 0,
    fontSize: 23,
  },
  successTitle: {
    color: "#F3D48E",
    fontSize: 25,
    fontWeight: "900",
    textAlign: "center",
  },
  successSubtitle: {
    color: "#E0D9F4",
    fontSize: 13,
    lineHeight: 22,
    textAlign: "center",
    marginTop: 12,
    paddingHorizontal: 5,
  },
  successDecoration: {
    fontSize: 20,
    marginTop: 15,
    marginBottom: 17,
  },
  successButton: {
    width: "100%",
    height: 52,
    backgroundColor: "#E5C783",
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  successButtonText: {
    color: "#17113D",
    fontSize: 14,
    fontWeight: "900",
  },
  successCloseButton: {
    paddingVertical: 13,
  },
  successCloseText: {
    color: "#C7B9E8",
    fontSize: 12,
    fontWeight: "600",
  },
});