import React, { useContext, useEffect, useState } from "react";
import { List, Badge, Typography, Button, Empty, Spin, message } from "antd";
import { BellOutlined, CheckOutlined, EyeOutlined } from "@ant-design/icons";
import { AppContext } from "../appProvider";
import { API_ENDPOINTS } from "../config/api";
import moment from "moment";

const { Text } = Typography;

export default function Notifications({ onClaimClick }) {
  const { fetchData, putData, user } = useContext(AppContext);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.id) {
      loadNotifications();
      // Set up polling for real-time notifications
      const interval = setInterval(loadNotifications, 30000); // Poll every 30 seconds
      return () => clearInterval(interval);
    }
  }, [user]);

  const loadNotifications = async () => {
    if (!user?.id) return;

    setLoading(true);
    try {
      const data = await fetchData(
        API_ENDPOINTS.NOTIFICATIONS_BY_USER(user.id)
      );
      if (data && Array.isArray(data)) {
        setNotifications(data);
      }
    } catch (error) {
      console.error("Error loading notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      const response = await putData(
        `${API_ENDPOINTS.NOTIFICATIONS}/${notificationId}/read`
      );
      if (response?.status === "OK") {
        setNotifications((prev) =>
          prev.map((notif) =>
            notif.id === notificationId ? { ...notif, isRead: true } : notif
          )
        );
      }
    } catch (error) {
      console.error("Error marking notification as read:", error);
      message.error("Failed to mark notification as read");
    }
  };

  const markAllAsRead = async () => {
    try {
      const response = await putData(
        `${API_ENDPOINTS.NOTIFICATIONS}/mark-all-read/${user.id}`
      );
      if (response?.status === "OK") {
        setNotifications((prev) =>
          prev.map((notif) => ({ ...notif, isRead: true }))
        );
        message.success("All notifications marked as read");
      }
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      message.error("Failed to mark all notifications as read");
    }
  };

  const handleNotificationClick = (notification) => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }

    // If notification is related to a claim and callback is provided
    if (notification.relatedClaim && onClaimClick) {
      onClaimClick(notification.relatedClaim);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "CLAIM_CREATED":
        return "🆕";
      case "CLAIM_UPDATED":
        return "🔄";
      case "CLAIM_APPROVED":
        return "✅";
      case "CLAIM_REJECTED":
        return "❌";
      case "EMERGENCY_CLAIM":
        return "🚨";
      case "HOSPITAL_RESPONSE":
        return "🏥";
      default:
        return "📢";
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  if (loading && notifications.length === 0) {
    return (
      <div className="w-80 p-4 text-center">
        <Spin />
      </div>
    );
  }

  return (
    <div className="w-80 mb:w-72">
      <div className="flex justify-between items-center p-3 border-b">
        <div className="flex items-center gap-2">
          <BellOutlined />
          <span className="font-semibold">Notifications</span>
          {unreadCount > 0 && <Badge count={unreadCount} size="small" />}
        </div>
        {unreadCount > 0 && (
          <Button
            type="text"
            size="small"
            icon={<CheckOutlined />}
            onClick={markAllAsRead}
            loading={loading}
          >
            Mark all read
          </Button>
        )}
      </div>

      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 ? (
          <Empty description="No notifications" className="py-8" />
        ) : (
          <List
            dataSource={notifications}
            renderItem={(item) => (
              <List.Item
                className={`cursor-pointer hover:bg-gray-50 transition-colors ${
                  !item.isRead ? "bg-blue-50 border-l-4 border-blue-400" : ""
                }`}
                onClick={() => handleNotificationClick(item)}
              >
                <List.Item.Meta
                  avatar={
                    <div className="text-lg">
                      {getNotificationIcon(item.type)}
                    </div>
                  }
                  title={
                    <div className="flex items-center justify-between">
                      <span
                        className={
                          !item.isRead
                            ? "font-semibold text-blue-800"
                            : "text-gray-700"
                        }
                      >
                        {item.title || "Notification"}
                      </span>
                      {!item.isRead && <Badge status="processing" />}
                    </div>
                  }
                  description={
                    <div>
                      <Text
                        className={`text-sm ${
                          !item.isRead ? "text-blue-700" : "text-gray-600"
                        }`}
                      >
                        {item.message}
                      </Text>
                      <br />
                      <div className="flex justify-between items-center mt-1">
                        <Text type="secondary" className="text-xs">
                          {moment(item.createdAt).fromNow()}
                        </Text>
                        {item.relatedClaim && (
                          <Text type="secondary" className="text-xs">
                            <EyeOutlined /> Claim #
                            {item.relatedClaim.id?.toString().slice(-6)}
                          </Text>
                        )}
                      </div>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </div>
    </div>
  );
}
