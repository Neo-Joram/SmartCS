import {
  CheckCircleOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  InsuranceOutlined,
  KeyOutlined,
  LockOutlined,
  MailOutlined,
  SecurityScanTwoTone,
  UserOutlined,
} from "@ant-design/icons";
import {
  Alert,
  Avatar,
  Button,
  Card,
  Flex,
  Form,
  Input,
  List,
  message,
  Modal,
  Space
} from "antd";
import moment from "moment";
import { useContext, useState } from "react";
import { AppContext } from "../../../appProvider";
import { API_ENDPOINTS } from "../../../config/api";

export default function SecurityInfo() {
  const { user, putData, isLoading } = useContext(AppContext);
  const [passwordForm] = Form.useForm();
  const [emailForm] = Form.useForm();
  const [isPasswordModalVisible, setIsPasswordModalVisible] = useState(false);
  const [isEmailModalVisible, setIsEmailModalVisible] = useState(false);

  const handleChangePassword = async (values) => {
    try {
      const response = await putData(
        `${API_ENDPOINTS.USERS}/${user.id}/password`,
        {
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        }
      );

      if (response?.status === "OK") {
        message.success("Password changed successfully!");
        setIsPasswordModalVisible(false);
        passwordForm.resetFields();
      } else {
        message.error(response?.message || "Failed to change password");
      }
    } catch (error) {
      message.error("Failed to change password");
    }
  };

  const handleChangeEmail = async (values) => {
    try {
      const response = await putData(`${API_ENDPOINTS.USERS}/${user.id}`, {
        email: values.newEmail,
      });

      if (response?.status === "OK") {
        message.success("Email updated successfully!");
        setIsEmailModalVisible(false);
        emailForm.resetFields();
      } else {
        message.error(response?.message || "Failed to update email");
      }
    } catch (error) {
      message.error("Failed to update email");
    }
  };

  const securityItems = [
    {
      title: "Password",
      description: "Last changed: Never",
      status: "warning",
      action: () => setIsPasswordModalVisible(true),
      icon: <LockOutlined />,
    },
    {
      title: "Email Address",
      description: user?.email || "No email set",
      status: user?.email ? "success" : "error",
      action: () => setIsEmailModalVisible(true),
      icon: <MailOutlined />,
    },
    {
      title: "Two-Factor Authentication",
      description: "Not enabled",
      status: "warning",
      action: () => message.info("Two-factor authentication coming soon!"),
      icon: <SecurityScanTwoTone />,
    },
  ];

  const getStatusIcon = (status) => {
    switch (status) {
      case "success":
        return <CheckCircleOutlined style={{ color: "#52c41a" }} />;
      case "warning":
        return <ExclamationCircleOutlined style={{ color: "#faad14" }} />;
      case "error":
        return <ExclamationCircleOutlined style={{ color: "#ff4d4f" }} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="text-center">
        <h2 className="text-2xl font-semibold mb-2">Security Information</h2>
        <p className="text-gray-600">
          Manage your account security settings and keep your information safe
        </p>
      </div>

      {/* User Info */}
      <Card>
        <Flex className="w-full items-center gap-4 mb-4">
          <Avatar size={64} icon={<UserOutlined />} />
          <div>
            <h3 className="text-lg font-semibold">
              {user?.fullName || "User"}
            </h3>
            <p className="text-gray-500">{user?.role || "Driver"}</p>
            <p className="text-sm text-gray-400">
              Account created:{" "}
              {moment(user?.createdAt).format("MMM DD, YYYY") || "Unknown"}
            </p>
          </div>
        </Flex>
      </Card>

      {/* Security Status Alert */}
      <Alert
        message="Security Recommendations"
        description="We recommend enabling two-factor authentication and regularly updating your password to keep your account secure."
        type="info"
        showIcon
        closable
      />

      {/* Security Settings */}
      <Card
        title={
          <>
            <InsuranceOutlined /> Security Settings
          </>
        }
      >
        <List
          dataSource={securityItems}
          renderItem={(item) => (
            <List.Item
              actions={[
                <Button
                  key="edit"
                  type="link"
                  icon={<EditOutlined />}
                  onClick={item.action}
                >
                  Update
                </Button>,
              ]}
            >
              <List.Item.Meta
                avatar={item.icon}
                title={
                  <div className="flex items-center gap-2">
                    <span>{item.title}</span>
                    {getStatusIcon(item.status)}
                  </div>
                }
                description={item.description}
              />
            </List.Item>
          )}
        />
      </Card>

      {/* Account Activity */}
      <Card
        title={
          <>
            <KeyOutlined /> Recent Activity
          </>
        }
      >
        <List
          dataSource={[
            {
              action: "Account login",
              timestamp: new Date(),
              location: "Kigali, Rwanda",
            },
            {
              action: "Profile updated",
              timestamp: new Date(Date.now() - 86400000),
              location: "Kigali, Rwanda",
            },
          ]}
          renderItem={(activity) => (
            <List.Item>
              <List.Item.Meta
                title={activity.action}
                description={
                  <div>
                    <span>
                      {moment(activity.timestamp).format("MMM DD, YYYY HH:mm")}
                    </span>
                    <span className="ml-4 text-gray-500">
                      {activity.location}
                    </span>
                  </div>
                }
              />
            </List.Item>
          )}
        />
      </Card>

      {/* Change Password Modal */}
      <Modal
        title="Change Password"
        open={isPasswordModalVisible}
        onCancel={() => {
          setIsPasswordModalVisible(false);
          passwordForm.resetFields();
        }}
        footer={null}
        width={500}
      >
        <Form
          form={passwordForm}
          layout="vertical"
          onFinish={handleChangePassword}
        >
          <Form.Item
            name="currentPassword"
            label="Current Password"
            rules={[
              {
                required: true,
                message: "Please enter your current password!",
              },
            ]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item
            name="newPassword"
            label="New Password"
            rules={[
              { required: true, message: "Please enter a new password!" },
              {
                min: 8,
                message: "Password must be at least 8 characters long!",
              },
            ]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label="Confirm New Password"
            dependencies={["newPassword"]}
            rules={[
              { required: true, message: "Please confirm your new password!" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("newPassword") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error("Passwords do not match!"));
                },
              }),
            ]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={isLoading}>
                Change Password
              </Button>
              <Button
                onClick={() => {
                  setIsPasswordModalVisible(false);
                  passwordForm.resetFields();
                }}
              >
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Change Email Modal */}
      <Modal
        title="Update Email Address"
        open={isEmailModalVisible}
        onCancel={() => {
          setIsEmailModalVisible(false);
          emailForm.resetFields();
        }}
        footer={null}
        width={500}
      >
        <Form
          form={emailForm}
          layout="vertical"
          onFinish={handleChangeEmail}
          initialValues={{ currentEmail: user?.email }}
        >
          <Form.Item name="currentEmail" label="Current Email">
            <Input disabled />
          </Form.Item>

          <Form.Item
            name="newEmail"
            label="New Email Address"
            rules={[
              { required: true, message: "Please enter a new email address!" },
              { type: "email", message: "Please enter a valid email address!" },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={isLoading}>
                Update Email
              </Button>
              <Button
                onClick={() => {
                  setIsEmailModalVisible(false);
                  emailForm.resetFields();
                }}
              >
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
