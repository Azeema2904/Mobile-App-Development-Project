import { Stack } from "expo-router";
import { AuthProvider } from "../context/AuthContext";
import { ThemeProvider } from "../context/ThemeContext";

export default function Layout() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: "slide_from_right",
            animationDuration: 250,
            gestureEnabled: true,
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="home" />
          <Stack.Screen name="signup" />
          <Stack.Screen name="login" />
          <Stack.Screen name="profile" />
          <Stack.Screen name="edit-profile" />
          <Stack.Screen name="change-password" />
          <Stack.Screen name="forgot-password" />
          <Stack.Screen name="capture" />
          <Stack.Screen name="create-time-capsules" />
          <Stack.Screen name="details" />
          <Stack.Screen name="explore" />
          <Stack.Screen name="relive-memories" />
          <Stack.Screen name="welcome" />
        </Stack>
      </ThemeProvider>
    </AuthProvider>
  );
}