import React, { useContext, useState } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  Switch,
  Select,
  message,
  Space,
  Divider,
  Row,
  Col,
  Alert,
  Modal,
} from "antd";
import {
  SettingOutlined,
  BellOutlined,
  EyeOutlined,
  GlobalOutlined,
  MoonOutlined,
  SunOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";
import { AppContext } from "../../../appProvider";
import { API_ENDPOINTS } from "../../../config/api";

export default function Settings() {
  const { user, putData, deleteData, isLoading } = useContext(AppContext);
  const [form] = Form.useForm();
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      push: true,
      sms: false,
      claimUpdates: true,
      systemUpdates: false,
    },
    privacy: {
      profileVisibility: "private",
      dataSharing: false,
    },
    preferences: {
      language: "en",
      timezone: "Africa/Kigali",
      theme: "light",
    },
  });

  const handleUpdateProfile = async (values) => {
    try {
      const response = await putData(
        `${API_ENDPOINTS.USERS}/${user.id}`,
        values
      );
      if (response?.status === "OK") {
        message.success("Profile updated successfully!");
      } else {
        message.error(response?.message || "Failed to update profile");
      }
    } catch (error) {
      message.error("Failed to update profile");
    }
  };

  const handleSettingsChange = (category, key, value) => {
    setSettings((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value,
      },
    }));
    message.success("Settings updated");
  };

  const handleDeleteAccount = () => {
    Modal.confirm({
      title: "Delete Account",
      icon: <ExclamationCircleOutlined />,
      content:
        "Are you sure you want to delete your account? This action cannot be undone.",
      okText: "Delete Account",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          const response = await deleteData(
            `${API_ENDPOINTS.USERS}/${user.id}`
          );
          if (response?.status === "OK") {
            message.success("Account deleted successfully");
            // Redirect to login or home page
            window.location.href = "/";
          } else {
            message.error(response?.message || "Failed to delete account");
          }
        } catch (error) {
          message.error("Failed to delete account");
        }
      },
    });
  };

  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="text-center">
        <h2 className="text-2xl font-semibold mb-2">Account Settings</h2>
        <p className="text-gray-600">
          Manage your account preferences and privacy settings
        </p>
      </div>

      {/* Profile Information */}
      <Card
        title={
          <>
            <SettingOutlined /> Profile Information
          </>
        }
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleUpdateProfile}
          initialValues={{
            fullName: user?.fullName,
            email: user?.email,
            phone: user?.phone,
            nid: user?.nid,
          }}
        >
          <Row gutter={[16, 16]}>
            <Col xs={24} md={12}>
              <Form.Item
                name="fullName"
                label="Full Name"
                rules={[
                  { required: true, message: "Please enter your full name!" },
                ]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { required: true, message: "Please enter your email!" },
                  { type: "email", message: "Please enter a valid email!" },
                ]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="phone"
                label="Phone Number"
                rules={[
                  {
                    required: true,
                    message: "Please enter your phone number!",
                  },
                ]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="nid"
                label="National ID"
                rules={[
                  { required: true, message: "Please enter your national ID!" },
                ]}
              >
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={isLoading}>
              Update Profile
            </Button>
          </Form.Item>
        </Form>
      </Card>

      {/* Notification Settings */}
      <Card
        title={
          <>
            <BellOutlined /> Notification Settings
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h4>Email Notifications</h4>
              <p className="text-sm text-gray-500">
                Receive notifications via email
              </p>
            </div>
            <Switch
              checked={settings.notifications.email}
              onChange={(checked) =>
                handleSettingsChange("notifications", "email", checked)
              }
            />
          </div>
          <Divider />
          <div className="flex justify-between items-center">
            <div>
              <h4>Push Notifications</h4>
              <p className="text-sm text-gray-500">
                Receive push notifications in browser
              </p>
            </div>
            <Switch
              checked={settings.notifications.push}
              onChange={(checked) =>
                handleSettingsChange("notifications", "push", checked)
              }
            />
          </div>
          <Divider />
          <div className="flex justify-between items-center">
            <div>
              <h4>SMS Notifications</h4>
              <p className="text-sm text-gray-500">
                Receive notifications via SMS
              </p>
            </div>
            <Switch
              checked={settings.notifications.sms}
              onChange={(checked) =>
                handleSettingsChange("notifications", "sms", checked)
              }
            />
          </div>
          <Divider />
          <div className="flex justify-between items-center">
            <div>
              <h4>Claim Updates</h4>
              <p className="text-sm text-gray-500">
                Get notified about claim status changes
              </p>
            </div>
            <Switch
              checked={settings.notifications.claimUpdates}
              onChange={(checked) =>
                handleSettingsChange("notifications", "claimUpdates", checked)
              }
            />
          </div>
          <Divider />
          <div className="flex justify-between items-center">
            <div>
              <h4>System Updates</h4>
              <p className="text-sm text-gray-500">
                Get notified about system maintenance and updates
              </p>
            </div>
            <Switch
              checked={settings.notifications.systemUpdates}
              onChange={(checked) =>
                handleSettingsChange("notifications", "systemUpdates", checked)
              }
            />
          </div>
        </div>
      </Card>

      {/* Privacy Settings */}
      <Card
        title={
          <>
            <EyeOutlined /> Privacy Settings
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h4>Profile Visibility</h4>
              <p className="text-sm text-gray-500">
                Control who can see your profile information
              </p>
            </div>
            <Select
              value={settings.privacy.profileVisibility}
              onChange={(value) =>
                handleSettingsChange("privacy", "profileVisibility", value)
              }
              style={{ width: 120 }}
            >
              <Select.Option value="public">Public</Select.Option>
              <Select.Option value="private">Private</Select.Option>
            </Select>
          </div>
          <Divider />
          <div className="flex justify-between items-center">
            <div>
              <h4>Data Sharing</h4>
              <p className="text-sm text-gray-500">
                Allow sharing of anonymized data for analytics
              </p>
            </div>
            <Switch
              checked={settings.privacy.dataSharing}
              onChange={(checked) =>
                handleSettingsChange("privacy", "dataSharing", checked)
              }
            />
          </div>
        </div>
      </Card>

      {/* Preferences */}
      <Card
        title={
          <>
            <GlobalOutlined /> Preferences
          </>
        }
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <div>
              <h4 className="mb-2">Language</h4>
              <Select
                value={settings.preferences.language}
                onChange={(value) =>
                  handleSettingsChange("preferences", "language", value)
                }
                style={{ width: "100%" }}
              >
                <Select.Option value="en">English</Select.Option>
                <Select.Option value="rw">Kinyarwanda</Select.Option>
                <Select.Option value="fr">French</Select.Option>
              </Select>
            </div>
          </Col>
          <Col xs={24} md={8}>
            <div>
              <h4 className="mb-2">Timezone</h4>
              <Select
                value={settings.preferences.timezone}
                onChange={(value) =>
                  handleSettingsChange("preferences", "timezone", value)
                }
                style={{ width: "100%" }}
              >
                <Select.Option value="Africa/Kigali">
                  Kigali (GMT+2)
                </Select.Option>
                <Select.Option value="UTC">UTC (GMT+0)</Select.Option>
                <Select.Option value="America/New_York">
                  New York (GMT-5)
                </Select.Option>
              </Select>
            </div>
          </Col>
          <Col xs={24} md={8}>
            <div>
              <h4 className="mb-2">Theme</h4>
              <Select
                value={settings.preferences.theme}
                onChange={(value) =>
                  handleSettingsChange("preferences", "theme", value)
                }
                style={{ width: "100%" }}
              >
                <Select.Option value="light">
                  <Space>
                    <SunOutlined />
                    Light
                  </Space>
                </Select.Option>
                <Select.Option value="dark">
                  <Space>
                    <MoonOutlined />
                    Dark
                  </Space>
                </Select.Option>
              </Select>
            </div>
          </Col>
        </Row>
      </Card>

      {/* Data Management */}
      <Card title="Data Management">
        <Alert
          message="Data Export"
          description="You can request a copy of all your data stored in our system."
          type="info"
          showIcon
          action={
            <Button size="small" type="primary">
              Request Data Export
            </Button>
          }
          className="mb-4"
        />

        <Alert
          message="Account Deletion"
          description="Permanently delete your account and all associated data. This action cannot be undone."
          type="warning"
          showIcon
          action={
            <Button
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={handleDeleteAccount}
            >
              Delete Account
            </Button>
          }
        />
      </Card>

      {/* Help & Support */}
      <Card title="Help & Support">
        <div className="space-y-2">
          <p>
            <strong>Need help?</strong> Contact our support team:
          </p>
          <p>Email: support@smartclaimsystem.com</p>
          <p>Phone: +250 123 456 789</p>
          <p>Hours: Monday - Friday, 8:00 AM - 6:00 PM (GMT+2)</p>
        </div>
      </Card>
    </div>
  );
}
