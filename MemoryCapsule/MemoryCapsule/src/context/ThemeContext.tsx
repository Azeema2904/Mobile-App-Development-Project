
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const THEME_KEY = "memorycapsule_dark_mode";

const darkColors = {
  background: "#080D24",
  card: "#111A38",
  cardLight: "#182344",
  border: "#303B60",
  lavender: "#B8A9FF",
  white: "#FFFFFF",
  muted: "#B9C0D9",
  green: "#91E6C0",
  red: "#FF8585",
  bottomNav: "#0D1430",
  input: "#111A38",
};

const lightColors = {
  background: "#F4F3FC",
  card: "#FFFFFF",
  cardLight: "#EAE7F7",
  border: "#D8D2EA",
  lavender: "#7865C5",
  white: "#211D32",
  muted: "#716C83",
  green: "#27865D",
  red: "#D64C5B",
  bottomNav: "#FFFFFF",
  input: "#FFFFFF",
};

type ThemeContextType = {
  darkMode: boolean;
  toggleTheme: (value: boolean) => Promise<void>;
  colors: typeof darkColors;
  themeLoading: boolean;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [darkMode, setDarkMode] = useState(true);
  const [themeLoading, setThemeLoading] = useState(true);

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem(THEME_KEY);

        if (savedTheme !== null) {
          setDarkMode(savedTheme === "true");
        }
      } catch (error) {
        console.log("Theme loading error:", error);
      } finally {
        setThemeLoading(false);
      }
    };

    loadTheme();
  }, []);

  const toggleTheme = async (value: boolean) => {
    setDarkMode(value);

    try {
      await AsyncStorage.setItem(THEME_KEY, String(value));
    } catch (error) {
      console.log("Theme saving error:", error);
    }
  };

  const colors = darkMode ? darkColors : lightColors;

  return (
    <ThemeContext.Provider
      value={{ darkMode, toggleTheme, colors, themeLoading }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}
