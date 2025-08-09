import React, { createContext, useContext, useState, useEffect } from "react";
import { ConfigProvider, theme } from "antd";

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Check localStorage for saved theme preference
    const savedTheme = localStorage.getItem("theme");
    return savedTheme === "dark";
  });

  const toggleTheme = () => {
    setIsDarkMode((prev) => {
      const newTheme = !prev;
      localStorage.setItem("theme", newTheme ? "dark" : "light");
      return newTheme;
    });
  };

  // Apply theme to document root for global CSS variables
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add("dark");
      root.style.setProperty("--bg-primary", "#1a1a1a");
      root.style.setProperty("--bg-secondary", "#2d2d2d");
      root.style.setProperty("--bg-tertiary", "#404040");
      root.style.setProperty("--text-primary", "#ffffff");
      root.style.setProperty("--text-secondary", "#e0e0e0");
      root.style.setProperty("--text-muted", "#a0a0a0");
      root.style.setProperty("--border-color", "#404040");
      root.style.setProperty("--shadow-color", "rgba(0, 0, 0, 0.5)");
    } else {
      root.classList.remove("dark");
      root.style.setProperty("--bg-primary", "#ffffff");
      root.style.setProperty("--bg-secondary", "#f8f9fa");
      root.style.setProperty("--bg-tertiary", "#e9ecef");
      root.style.setProperty("--text-primary", "#000000");
      root.style.setProperty("--text-secondary", "#333333");
      root.style.setProperty("--text-muted", "#666666");
      root.style.setProperty("--border-color", "#e0e0e0");
      root.style.setProperty("--shadow-color", "rgba(0, 0, 0, 0.1)");
    }
  }, [isDarkMode]);

  const antdTheme = {
    algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: "#1890ff",
      colorBgContainer: isDarkMode ? "#2d2d2d" : "#ffffff",
      colorBgElevated: isDarkMode ? "#404040" : "#ffffff",
      colorBgLayout: isDarkMode ? "#1a1a1a" : "#f0f2f5",
      colorText: isDarkMode ? "#ffffff" : "#000000",
      colorTextSecondary: isDarkMode ? "#e0e0e0" : "#666666",
      colorBorder: isDarkMode ? "#404040" : "#d9d9d9",
      colorBorderSecondary: isDarkMode ? "#303030" : "#f0f0f0",
    },
    components: {
      Layout: {
        headerBg: isDarkMode ? "#2d2d2d" : "#001529",
        siderBg: isDarkMode ? "#2d2d2d" : "#ffffff",
        bodyBg: isDarkMode ? "#1a1a1a" : "#f0f2f5",
      },
      Menu: {
        itemBg: isDarkMode ? "#2d2d2d" : "#ffffff",
        itemSelectedBg: isDarkMode ? "#404040" : "#e6f7ff",
        itemHoverBg: isDarkMode ? "#404040" : "#f5f5f5",
      },
      Card: {
        colorBgContainer: isDarkMode ? "#2d2d2d" : "#ffffff",
      },
      Input: {
        colorBgContainer: isDarkMode ? "#404040" : "#ffffff",
      },
      Select: {
        colorBgContainer: isDarkMode ? "#404040" : "#ffffff",
      },
      Table: {
        colorBgContainer: isDarkMode ? "#2d2d2d" : "#ffffff",
        headerBg: isDarkMode ? "#404040" : "#fafafa",
      },
    },
  };

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
      <ConfigProvider theme={antdTheme}>{children}</ConfigProvider>
    </ThemeContext.Provider>
  );
};
