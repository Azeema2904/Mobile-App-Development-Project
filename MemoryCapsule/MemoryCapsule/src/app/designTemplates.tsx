// data/designTemplates.ts

export type ElementType = "image" | "text" | "sticker";

export type DesignElement = {
  id: string;
  type: ElementType;
  x: number;          // position inside the canvas
  y: number;
  width: number;
  height: number;
  rotation: number;   // degrees
  // text only
  text?: string;
  color?: string;
  fontSize?: number;
  fontWeight?: "normal" | "bold";
  align?: "left" | "center" | "right";
  // image only
  uri?: string;
  // sticker only
  emoji?: string;
};

export type Design = {
  id: string;
  kind: "gallery" | "capsule";
  title: string;
  category: string;
  description: string;
  thumbnail: string;
  canvas: {
    width: number;
    height: number;
    backgroundColor: string;
    backgroundImage?: string;
  };
  elements: DesignElement[];
};

// The canvas is always 360 x 480. The editor scales it to fit any phone.
const W = 360;
const H = 480;

// ---------- GALLERY TEMPLATES ----------
const galleryBase = [
  { id: "love", title: "Love Letter", category: "Love", description: "A beautiful romantic memory design", message: "Every moment with you is a memory I treasure.", image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=1000", stickers: ["❤️", "✨", "🌹"] },
  { id: "family", title: "Family Memories", category: "Family", description: "Keep your family moments together", message: "Family is where beautiful memories begin.", image: "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=1000", stickers: ["🏡", "❤️", "🌸"] },
  { id: "birthday", title: "Birthday Wishes", category: "Birthday", description: "A colorful birthday photo design", message: "Another year, another beautiful memory!", image: "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=1000", stickers: ["🎂", "🎈", "🎉"] },
  { id: "friends", title: "Best Friends Forever", category: "Friendship", description: "Celebrate your favorite people", message: "Friends make ordinary days unforgettable.", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1000", stickers: ["💗", "⭐", "🦋"] },
  { id: "graduation", title: "Graduation Day", category: "Graduation", description: "Celebrate your achievements", message: "One chapter ends, another begins.", image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1000", stickers: ["🎓", "✨", "🏆"] },
  { id: "future", title: "Letter to My Future Self", category: "Personal", description: "A design for your personal memories", message: "Dear future me, remember how far you have come.", image: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1000", stickers: ["💌", "🌙", "⭐"] },
  { id: "special", title: "A Special Day", category: "Special", description: "Save a moment worth remembering", message: "Some moments deserve to last forever.", image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1000", stickers: ["🌸", "✨", "💫"] },
];

const makeGalleryDesign = (t: (typeof galleryBase)[number]): Design => ({
  id: t.id,
  kind: "gallery",
  title: t.title,
  category: t.category,
  description: t.description,
  thumbnail: t.image,
  canvas: { width: W, height: H, backgroundColor: "#1B1440" },
  elements: [
    { id: "photo", type: "image", x: 30, y: 40, width: 300, height: 260, rotation: 0, uri: t.image },
    { id: "message", type: "text", x: 30, y: 325, width: 300, height: 70, rotation: 0, text: t.message, color: "#FFFFFF", fontSize: 20, fontWeight: "bold", align: "center" },
    ...t.stickers.map((emoji, i): DesignElement => ({
      id: `sticker-${i}`, type: "sticker", x: 60 + i * 95, y: 410, width: 50, height: 50, rotation: i === 1 ? -10 : 8, emoji,
    })),
  ],
});

// ---------- CAPSULE TEMPLATES ----------
const capsuleBase = [
  { id: "love-capsule", title: "Love Capsule", category: "Love", description: "A romantic design for special memories", image: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=1000", letter: "My love, every moment spent with you becomes a beautiful memory. I hope when we open this capsule, we remember all the happiness, laughter and love we shared.", specialMessage: "Every moment with you is a memory I treasure. ❤️", photoInscription: "Our beautiful moments together" },
  { id: "family-capsule", title: "Family Capsule", category: "Family", description: "Keep precious family memories safe", image: "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=1000", letter: "Dear family, these memories remind us of the love, support and happiness we share. May we always stay together and create many more beautiful moments.", specialMessage: "Family is where beautiful memories begin. ❤️", photoInscription: "Our precious family moments" },
  { id: "birthday-capsule", title: "Birthday Capsule", category: "Special Day", description: "Remember a wonderful birthday", image: "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=1000", letter: "Today was a special day filled with smiles, laughter, surprises and unforgettable moments. I hope we always remember how wonderful this celebration was.", specialMessage: "Another year, another beautiful memory! 🎂", photoInscription: "A birthday to remember" },
  { id: "friendship-capsule", title: "Friendship Capsule", category: "Friends", description: "Save memories with your best friends", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1000", letter: "Dear friends, life becomes more beautiful because of people like you. These memories capture our laughter, adventures and special moments together.", specialMessage: "Friends make ordinary days unforgettable. 💗", photoInscription: "Memories with my favorite people" },
  { id: "graduation-capsule", title: "Graduation Capsule", category: "Special Day", description: "Remember your achievement forever", image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1000", letter: "Today marks an important achievement. Every challenge, every lesson and every effort brought us here. May this memory remind us to keep dreaming and growing.", specialMessage: "One chapter ends, another begins. 🎓", photoInscription: "A milestone worth remembering" },
];

const makeCapsuleDesign = (t: (typeof capsuleBase)[number]): Design => ({
  id: t.id,
  kind: "capsule",
  title: t.title,
  category: t.category,
  description: t.description,
  thumbnail: t.image,
  canvas: { width: W, height: H, backgroundColor: "#17113D" },
  elements: [
    { id: "title", type: "text", x: 30, y: 20, width: 300, height: 36, rotation: 0, text: t.title, color: "#F2D28B", fontSize: 24, fontWeight: "bold", align: "center" },
    { id: "photo", type: "image", x: 60, y: 65, width: 240, height: 170, rotation: 0, uri: t.image },
    { id: "inscription", type: "text", x: 30, y: 240, width: 300, height: 28, rotation: 0, text: t.photoInscription, color: "#D8B4FE", fontSize: 14, align: "center" },
    { id: "letter", type: "text", x: 30, y: 280, width: 300, height: 110, rotation: 0, text: t.letter, color: "#FFFFFF", fontSize: 14, align: "left" },
    { id: "message", type: "text", x: 30, y: 405, width: 300, height: 50, rotation: 0, text: t.specialMessage, color: "#F2D28B", fontSize: 16, fontWeight: "bold", align: "center" },
  ],
});

// ---------- PUBLIC LISTS ----------
export const galleryTemplates: Design[] = galleryBase.map(makeGalleryDesign);
export const capsuleTemplates: Design[] = capsuleBase.map(makeCapsuleDesign);

// ---------- HELPERS ----------
export const blankDesign = (kind: "gallery" | "capsule"): Design => ({
  id: "blank",
  kind,
  title: kind === "gallery" ? "My Design" : "My Capsule",
  category: "Blank",
  description: "Blank canvas",
  thumbnail: "",
  canvas: { width: W, height: H, backgroundColor: "#1B1440" },
  elements: [],
});

// Used when the user taps "Edit Design".
// It makes a COPY, so the original template never changes.
export const cloneDesign = (design: Design): Design =>
  JSON.parse(JSON.stringify(design));

export const getDesign = (kind: "gallery" | "capsule", id: string): Design => {
  if (id === "blank") return blankDesign(kind);
  const list = kind === "gallery" ? galleryTemplates : capsuleTemplates;
  const found = list.find((d) => d.id === id);
  return cloneDesign(found ?? blankDesign(kind));
};