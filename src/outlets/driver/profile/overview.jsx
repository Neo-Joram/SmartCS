import {
  LockOutlined,
  MailOutlined,
  SettingOutlined,
  UserOutlined,
  PhoneOutlined,
  IdcardOutlined,
} from "@ant-design/icons";
import { Avatar, Flex, Card, Statistic, Row, Col } from "antd";
import React, { useContext, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AppContext } from "../../../appProvider";
import { API_ENDPOINTS } from "../../../config/api";

export default function Overview() {
  const location = useLocation();
  const { user, fetchData } = useContext(AppContext);
  const [userStats, setUserStats] = useState({
    totalClaims: 0,
    pendingClaims: 0,
    approvedClaims: 0,
    rejectedClaims: 0,
  });

  useEffect(() => {
    loadUserStats();
  }, [user]);

  const loadUserStats = async () => {
    try {
      if (!user?.id) return;

      const claims = await fetchData(API_ENDPOINTS.CLAIMS);
      const userClaims =
        claims?.filter((claim) => claim.user?.id === user.id) || [];

      setUserStats({
        totalClaims: userClaims.length,
        pendingClaims: userClaims.filter((claim) => claim.status === "PENDING")
          .length,
        approvedClaims: userClaims.filter(
          (claim) => claim.status === "APPROVED"
        ).length,
        rejectedClaims: userClaims.filter(
          (claim) => claim.status === "REJECTED"
        ).length,
      });
    } catch (error) {
      console.error("Error loading user stats:", error);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <h3 className="text-center text-2xl">Profile Overview</h3>

      {/* User Info Card */}
      <Card>
        <Flex className="w-full items-center justify-center gap-4 mb-4">
          <Avatar size={64} icon={<UserOutlined />} className="z-0" />
          <div className="text-center">
            <h2>{user?.fullName || "User"}</h2>
            <span className="text-gray-500">{user?.role || "Driver"}</span>
          </div>
        </Flex>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <MailOutlined />
            <span>{user?.email || "No email provided"}</span>
          </div>
          <div className="flex items-center gap-2">
            <PhoneOutlined />
            <span>{user?.phone || "No phone provided"}</span>
          </div>
          <div className="flex items-center gap-2">
            <IdcardOutlined />
            <span>ID: {user?.nid || "No ID provided"}</span>
          </div>
        </div>
      </Card>

      {/* User Statistics */}
      <Card title="Your Claims Statistics">
        <Row gutter={[16, 16]}>
          <Col xs={12} sm={6}>
            <Statistic
              title="Total Claims"
              value={userStats.totalClaims}
              valueStyle={{ color: "#1890ff" }}
            />
          </Col>
          <Col xs={12} sm={6}>
            <Statistic
              title="Pending"
              value={userStats.pendingClaims}
              valueStyle={{ color: "#faad14" }}
            />
          </Col>
          <Col xs={12} sm={6}>
            <Statistic
              title="Approved"
              value={userStats.approvedClaims}
              valueStyle={{ color: "#52c41a" }}
            />
          </Col>
          <Col xs={12} sm={6}>
            <Statistic
              title="Rejected"
              value={userStats.rejectedClaims}
              valueStyle={{ color: "#ff4d4f" }}
            />
          </Col>
        </Row>
      </Card>

      {/* Quick Actions */}
      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <Card hoverable>
            <Flex justify="center" gap={2} className="mb-2">
              <LockOutlined className="text-lg" />
              <h3 className="text-lg">Security Info</h3>
            </Flex>
            <p className="text-center mb-4">
              Keep your passwords and sign in information up to date
            </p>
            <div className="text-center">
              <Link
                to={`/${location.pathname.split("/")[1]}/security-info`}
                className="text-blue-600 hover:text-blue-800"
              >
                Update Info →
              </Link>
            </div>
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card hoverable>
            <Flex justify="center" gap={2} className="mb-2">
              <SettingOutlined className="text-lg" />
              <h3 className="text-lg">Settings</h3>
            </Flex>
            <p className="text-center mb-4">
              Personalize your account settings, themes and see how your data is
              used
            </p>
            <div className="text-center">
              <Link
                to={`/${location.pathname.split("/")[1]}/settings`}
                className="text-blue-600 hover:text-blue-800"
              >
                View Settings →
              </Link>
            </div>
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card hoverable>
            <Flex justify="center" gap={2} className="mb-2">
              <MailOutlined className="text-lg" />
              <h3 className="text-lg">Give Feedback</h3>
            </Flex>
            <p className="text-center mb-4">
              Send feedback by stating your experience with Smart Claim System
            </p>
            <div className="text-center">
              <Link
                to={`/${location.pathname.split("/")[1]}/give-feedback`}
                className="text-blue-600 hover:text-blue-800"
              >
                Give Feedback →
              </Link>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
