import React, {
  createContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile as updateFirebaseProfile,
} from "firebase/auth";

// firebaseConfig.ts must be inside "src" (NOT inside "src/app")
import { auth } from "../firebaseConfig";

type User = {
  name: string;
  email: string;
} | null;

type AuthContextType = {
  user: User;
  loading: boolean;

  signUp: (
    name: string,
    email: string,
    password: string
  ) => Promise<void>;

  login: (email: string, password: string) => Promise<void>;

  logout: () => Promise<void>;

  // Sends a password reset link to the email.
  // (newPassword is ignored. It is kept only so older screens still compile.)
  resetPassword: (
    email: string,
    newPassword?: string
  ) => Promise<void>;

  updateProfile: (
    name: string,
    email: string
  ) => Promise<void>;
};

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

// Turns Firebase error codes into friendly messages
const getFriendlyError = (error: any): Error => {
  const code: string = error?.code || "";

  switch (code) {
    case "auth/email-already-in-use":
      return new Error("An account with this email already exists.");
    case "auth/invalid-email":
      return new Error("Please enter a valid email address.");
    case "auth/weak-password":
      return new Error("Password must be at least 6 characters.");
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return new Error("Incorrect email or password.");
    case "auth/too-many-requests":
      return new Error(
        "Too many attempts. Please wait a few minutes and try again."
      );
    case "auth/network-request-failed":
      return new Error(
        "No internet connection. Please check your network and try again."
      );
    case "auth/operation-not-allowed":
      return new Error(
        "Email/Password sign-in is not enabled in Firebase."
      );
    default:
      console.log("Firebase auth error:", code, error?.message);
      return new Error("Something went wrong. Please try again.");
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [loading, setLoading] = useState(true);

  // Restore login session (Firebase remembers the user)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          name:
            firebaseUser.displayName ||
            (firebaseUser.email
              ? firebaseUser.email.split("@")[0]
              : "User"),
          email: firebaseUser.email || "",
        });
      } else {
        setUser(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Sign Up
  const signUp = async (
    name: string,
    email: string,
    password: string
  ) => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      throw new Error("Please fill in all fields.");
    }

    if (password.length < 6) {
      throw new Error("Password must be at least 6 characters.");
    }

    try {
      const credential = await createUserWithEmailAndPassword(
        auth,
        cleanEmail,
        password
      );

      // Save the name in the Firebase account
      await updateFirebaseProfile(credential.user, {
        displayName: cleanName,
      });

      setUser({
        name: cleanName,
        email: cleanEmail,
      });
    } catch (error) {
      throw getFriendlyError(error);
    }
  };

  // Login
  const login = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      throw new Error("Please enter your email and password.");
    }

    try {
      await signInWithEmailAndPassword(auth, cleanEmail, password);
      // onAuthStateChanged updates the user automatically
    } catch (error) {
      throw getFriendlyError(error);
    }
  };

  // Reset Password (Firebase emails a reset link)
  const resetPassword = async (email: string) => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      throw new Error("Please enter your email address.");
    }

    try {
      await sendPasswordResetEmail(auth, cleanEmail);
    } catch (error) {
      throw getFriendlyError(error);
    }
  };

  // Update Profile (name only; email change is not supported here)
  const updateProfile = async (name: string, email: string) => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail) {
      throw new Error("Please fill in all fields.");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error("Please enter a valid email address.");
    }

    const currentUser = auth.currentUser;

    if (!currentUser) {
      throw new Error("Account not found. Please log in again.");
    }

    if ((currentUser.email || "").toLowerCase() !== cleanEmail) {
      throw new Error(
        "Changing your email is not supported yet."
      );
    }

    try {
      await updateFirebaseProfile(currentUser, {
        displayName: cleanName,
      });

      setUser({
        name: cleanName,
        email: cleanEmail,
      });
    } catch (error) {
      throw getFriendlyError(error);
    }
  };

  // Logout
  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (error) {
      throw getFriendlyError(error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signUp,
        login,
        logout,
        resetPassword,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}