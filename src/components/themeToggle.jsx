import React from "react";
import { Button, Tooltip } from "antd";
import { SunOutlined, MoonOutlined } from "@ant-design/icons";
import { useTheme } from "../contexts/ThemeContext";

const ThemeToggle = ({ size = "default", className = "" }) => {
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <Tooltip
      title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
    >
      <Button
        type="text"
        icon={isDarkMode ? <SunOutlined /> : <MoonOutlined />}
        onClick={toggleTheme}
        size={size}
        className={`theme-toggle ${className}`}
        style={{
          color: isDarkMode ? "#ffd700" : "#1890ff",
          fontSize: size === "large" ? "18px" : "16px",
        }}
      />
    </Tooltip>
  );
};

export default ThemeToggle;
