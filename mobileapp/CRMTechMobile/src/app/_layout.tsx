import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { getStorageItem, removeStorageItem } from "../services/storage";

// Safe base64 JWT payload decoder for cross-platform Web & Native runtime
const isTokenValid = (token: string | null): boolean => {
  if (!token || token === "undefined" || token === "null") return false;
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return false;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    const payload = JSON.parse(jsonPayload);
    return payload.exp * 1000 > Date.now();
  } catch (e) {
    return false;
  }
};

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const token = await getStorageItem("token");
        const isValid = isTokenValid(token);

        const currentRoute = segments[0] || "";
        const isAuthRoute = currentRoute === "" || currentRoute === "login";

        if (!isValid) {
          await removeStorageItem("token");
          await removeStorageItem("refreshToken");
          if (!isAuthRoute) {
            router.replace("/");
          }
        } else if (isAuthRoute) {
          router.replace("/home");
        }
      } catch (err) {
        console.error("Auth verification error:", err);
      } finally {
        setIsInitializing(false);
      }
    };

    checkAuthStatus();
  }, [segments]);

  if (isInitializing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ff7e5f" />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "fade",
      }}
    />
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
  },
});
