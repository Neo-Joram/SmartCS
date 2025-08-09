import React, { useState } from "react";
import {
  Switch,
  Button,
  Divider,
  Typography,
  Space,
  Select,
  message,
} from "antd";
import {
  SettingOutlined,
  MoonOutlined,
  SunOutlined,
  GlobalOutlined,
  BellOutlined,
  SecurityScanOutlined,
} from "@ant-design/icons";

const { Text } = Typography;

export default function Settings() {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [language, setLanguage] = useState("en");
  const [autoSave, setAutoSave] = useState(true);

  const handleSaveSettings = () => {
    // Save settings to localStorage or API
    localStorage.setItem(
      "settings",
      JSON.stringify({
        darkMode,
        notifications,
        language,
        autoSave,
      })
    );
    message.success("Settings saved successfully");
  };

  const handleResetSettings = () => {
    setDarkMode(false);
    setNotifications(true);
    setLanguage("en");
    setAutoSave(true);
    message.info("Settings reset to default");
  };

  return (
    <div className="w-80">
      <div className="flex items-center gap-2 p-3 border-b">
        <SettingOutlined />
        <span className="font-semibold">Settings</span>
      </div>

      <div className="p-4 space-y-4">
        {/* Appearance */}
        <div>
          <Text strong className="text-sm">
            Appearance
          </Text>
          <div className="mt-2 flex justify-between items-center">
            <div className="flex items-center gap-2">
              {darkMode ? <MoonOutlined /> : <SunOutlined />}
              <span className="text-sm">Dark Mode</span>
            </div>
            <Switch checked={darkMode} onChange={setDarkMode} size="small" />
          </div>
        </div>

        <Divider className="my-3" />

        {/* Notifications */}
        <div>
          <Text strong className="text-sm">
            Notifications
          </Text>
          <div className="mt-2 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <BellOutlined />
              <span className="text-sm">Push Notifications</span>
            </div>
            <Switch
              checked={notifications}
              onChange={setNotifications}
              size="small"
            />
          </div>
        </div>

        <Divider className="my-3" />

        {/* Language */}
        <div>
          <Text strong className="text-sm">
            Language
          </Text>
          <div className="mt-2 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <GlobalOutlined />
              <span className="text-sm">Language</span>
            </div>
            <Select
              value={language}
              onChange={setLanguage}
              size="small"
              style={{ width: 80 }}
              dropdownStyle={{ zIndex: 1060 }}
            >
              <Select.Option value="en">EN</Select.Option>
              <Select.Option value="fr">FR</Select.Option>
              <Select.Option value="rw">RW</Select.Option>
            </Select>
          </div>
        </div>

        <Divider className="my-3" />

        {/* Auto Save */}
        <div>
          <Text strong className="text-sm">
            Data
          </Text>
          <div className="mt-2 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <SecurityScanOutlined />
              <span className="text-sm">Auto Save</span>
            </div>
            <Switch checked={autoSave} onChange={setAutoSave} size="small" />
          </div>
        </div>

        <Divider className="my-3" />

        {/* Action Buttons */}
        <Space className="w-full" direction="vertical">
          <Button
            type="primary"
            block
            size="small"
            onClick={handleSaveSettings}
          >
            Save Settings
          </Button>
          <Button block size="small" onClick={handleResetSettings}>
            Reset to Default
          </Button>
        </Space>
      </div>
    </div>
  );
}
