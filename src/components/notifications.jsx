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
          <div className="text-center py-8">
            <div className="text-4xl mb-3">🔔</div>
            <Empty
              description={
                <div>
                  <p className="text-gray-600 mb-2">No notifications yet</p>
                  <p className="text-xs text-gray-400">
                    You'll be notified about claim updates here
                  </p>
                </div>
              }
            />
          </div>
        ) : (
          <List
            dataSource={notifications.slice(0, 10)} // Show only latest 10 notifications
            renderItem={(item) => (
              <List.Item
                className={`cursor-pointer hover:bg-gray-50 transition-all duration-200 ${
                  !item.isRead
                    ? "bg-blue-50 border-l-4 border-blue-400 shadow-sm"
                    : "hover:shadow-sm"
                } px-3 py-2`}
                onClick={() => handleNotificationClick(item)}
              >
                <List.Item.Meta
                  avatar={
                    <div className="text-lg bg-white rounded-full w-10 h-10 flex items-center justify-center shadow-sm border">
                      {getNotificationIcon(item.type)}
                    </div>
                  }
                  title={
                    <div className="flex items-start justify-between">
                      <span
                        className={`text-sm leading-tight ${
                          !item.isRead
                            ? "font-semibold text-blue-800"
                            : "font-medium text-gray-700"
                        }`}
                      >
                        {item.title || "Notification"}
                      </span>
                      <div className="flex items-center gap-1 ml-2">
                        {!item.isRead && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        )}
                      </div>
                    </div>
                  }
                  description={
                    <div className="mt-1">
                      <Text
                        className={`text-xs leading-relaxed ${
                          !item.isRead ? "text-blue-700" : "text-gray-600"
                        }`}
                      >
                        {item.message}
                      </Text>
                      <div className="flex justify-between items-center mt-2">
                        <Text type="secondary" className="text-xs">
                          {moment(item.createdAt).format("MMM DD, HH:mm")}
                        </Text>
                        {item.relatedClaim && (
                          <div className="flex items-center gap-1">
                            <EyeOutlined className="text-xs" />
                            <Text type="secondary" className="text-xs">
                              #{item.relatedClaim.id?.toString().slice(-6)}
                            </Text>
                          </div>
                        )}
                      </div>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        )}
        {notifications.length > 10 && (
          <div className="text-center py-2 border-t bg-gray-50">
            <Text type="secondary" className="text-xs">
              Showing latest 10 notifications
            </Text>
          </div>
        )}
      </div>
    </div>
  );
}
