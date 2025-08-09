// Test utility to verify backend connection
import { API_ENDPOINTS } from "../config/api";

export const testBackendConnection = async () => {
  try {
    const response = await fetch(API_ENDPOINTS.CLAIMS, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (response.ok) {
      console.log("✅ Backend connection successful");
      return true;
    } else {
      console.log("⚠️ Backend responded with status:", response.status);
      return false;
    }
  } catch (error) {
    console.log("❌ Backend connection failed:", error.message);
    return false;
  }
};

export const testDarkMode = () => {
  const root = document.documentElement;
  const isDark = root.classList.contains("dark");
  console.log(`🌙 Dark mode is ${isDark ? "enabled" : "disabled"}`);
  return isDark;
};

// Test all major functionalities
export const runSystemTests = async () => {
  console.log("🚀 Running SmartClaimSystem Tests...");

  // Test 1: Backend Connection
  const backendConnected = await testBackendConnection();

  // Test 2: Dark Mode
  const darkModeActive = testDarkMode();

  // Test 3: Local Storage Theme Persistence
  const savedTheme = localStorage.getItem("theme");
  console.log(`💾 Saved theme preference: ${savedTheme || "none"}`);

  // Test 4: API Configuration
  console.log("🔧 API Base URL:", API_ENDPOINTS.AUTH.split("/auth")[0]);

  const results = {
    backendConnection: backendConnected,
    darkMode: darkModeActive,
    themeStorage: !!savedTheme,
    apiConfig: !!API_ENDPOINTS.CLAIMS,
  };

  console.log("📊 Test Results:", results);
  return results;
};
