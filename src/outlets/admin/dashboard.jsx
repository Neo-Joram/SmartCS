import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  FrownOutlined,
  IssuesCloseOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { ThemeToggle } from "../../components";
import {
  Button,
  Card,
  Col,
  Divider,
  Flex,
  Row,
  Spin,
  Statistic,
  Tabs,
} from "antd";
import { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../../appProvider";
import { homeTabs } from "../../assets/dummy";
import { API_ENDPOINTS } from "../../config/api";

export default function Dashboard() {
  const navigate = useNavigate();
  const { fetchData, isLoading, user } = useContext(AppContext);
  const [dashboardData, setDashboardData] = useState({
    totalUsers: 0,
    totalClaims: 0,
    pendingClaims: 0,
    approvedClaims: 0,
    totalHospitals: 0,
    totalFeedbacks: 0,
  });

  const loadDashboardData = useCallback(async () => {
    try {
      const [users, claims, feedbacks] = await Promise.all([
        fetchData(API_ENDPOINTS.USERS),
        fetchData(API_ENDPOINTS.CLAIMS),
        fetchData(API_ENDPOINTS.FEEDBACKS),
      ]);

      // Handle different response formats and null responses
      const usersArray = Array.isArray(users)
        ? users
        : users?.data && Array.isArray(users.data)
        ? users.data
        : [];
      const claimsArray = Array.isArray(claims)
        ? claims
        : claims?.data && Array.isArray(claims.data)
        ? claims.data
        : [];
      const feedbacksArray = Array.isArray(feedbacks)
        ? feedbacks
        : feedbacks?.data && Array.isArray(feedbacks.data)
        ? feedbacks.data
        : [];

      const hospitals = usersArray.filter((user) => user.role === "HOSPITAL");
      const pendingClaims = claimsArray.filter(
        (claim) => claim.status === "PENDING"
      ).length;
      const approvedClaims = claimsArray.filter(
        (claim) => claim.status === "APPROVED"
      ).length;

      setDashboardData({
        totalUsers: usersArray.length,
        totalClaims: claimsArray.length,
        pendingClaims,
        approvedClaims,
        totalHospitals: hospitals.length,
        totalFeedbacks: feedbacksArray.length,
      });
    } catch (error) {
      console.error("Error loading dashboard data:", error);
      // Set default values on error
      setDashboardData({
        totalUsers: 0,
        totalClaims: 0,
        pendingClaims: 0,
        approvedClaims: 0,
        totalHospitals: 0,
        totalFeedbacks: 0,
      });
    }
  }, [fetchData]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const onTabChange = (key) => {
    console.log(key);
  };
  return (
    <div className="flex flex-col gap-8">
      <Flex
        className="w-full shadow-xl rounded-md sticky top-0 z-50 bg-white"
        align="center"
        justify="space-between"
      >
        <Flex align="center">
          <Button
            icon={<UserOutlined />}
            type="text"
            className="py-6"
            onClick={() => navigate("/hospitals")}
          >
            Manage Hospitals
          </Button>
          <Divider type="vertical" className="border h-4 bg-black/30" />
          <Button
            icon={<FrownOutlined />}
            type="text"
            className="py-6"
            onClick={() => navigate("/claims")}
          >
            Review Claims
          </Button>
          <Divider type="vertical" className="border h-4 bg-black/30" />

          <ThemeToggle size="large" />
        </Flex>

        <Flex gap={1}>
          <IssuesCloseOutlined className="text-green-500" />
          <span className="font-semibold text-gray-500 mr-6">
            SmartClaimSystem
          </span>
        </Flex>
      </Flex>
      <Flex vertical className="text-left py-2 gap-1">
        <span className="text-2xl font-semibold">
          Good{" "}
          {new Date().getHours() < 12
            ? "morning"
            : new Date().getHours() < 18
            ? "afternoon"
            : "evening"}
          , {user?.fullName?.split(" ")[0] || "Admin"}
        </span>
        <span>
          The simplified view helps you focus on the most common tasks for your
          organization.
        </span>
      </Flex>

      {/* Dashboard Statistics */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-4 text-left">
          System Overview
        </h2>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Spin size="large" />
          </div>
        ) : (
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Card>
                <Statistic
                  title="Total Users"
                  value={dashboardData.totalUsers}
                  prefix={<TeamOutlined />}
                  valueStyle={{ color: "#3f8600" }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Card>
                <Statistic
                  title="Total Claims"
                  value={dashboardData.totalClaims}
                  prefix={<FileTextOutlined />}
                  valueStyle={{ color: "#1890ff" }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Card>
                <Statistic
                  title="Pending Claims"
                  value={dashboardData.pendingClaims}
                  prefix={<ClockCircleOutlined />}
                  valueStyle={{ color: "#faad14" }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Card>
                <Statistic
                  title="Approved Claims"
                  value={dashboardData.approvedClaims}
                  prefix={<CheckCircleOutlined />}
                  valueStyle={{ color: "#52c41a" }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Card>
                <Statistic
                  title="Total Hospitals"
                  value={dashboardData.totalHospitals}
                  prefix={<UserOutlined />}
                  valueStyle={{ color: "#722ed1" }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8} lg={6}>
              <Card>
                <Statistic
                  title="Total Feedbacks"
                  value={dashboardData.totalFeedbacks}
                  prefix={<FrownOutlined />}
                  valueStyle={{ color: "#eb2f96" }}
                />
              </Card>
            </Col>
          </Row>
        )}
      </div>

      <Flex vertical className="text-left py-2 gap-3">
        <span className="text-2xl font-semibold">Recent Activity</span>
        <span>
          Monitor recent claims and feedback submissions to stay updated with
          system activity.
        </span>

        <Tabs defaultActiveKey="1" items={homeTabs} onChange={onTabChange} />
      </Flex>

      {/* Quick Actions */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-4 text-left">Quick Actions</h2>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={8}>
            <Card
              hoverable
              onClick={() => navigate("/users")}
              className="cursor-pointer"
            >
              <Card.Meta
                avatar={<TeamOutlined className="text-2xl text-blue-500" />}
                title="Manage Users"
                description="Add, edit, or remove system users"
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Card
              hoverable
              onClick={() => navigate("/claims")}
              className="cursor-pointer"
            >
              <Card.Meta
                avatar={
                  <FileTextOutlined className="text-2xl text-orange-500" />
                }
                title="Review Claims"
                description="Process and manage claim submissions"
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Card
              hoverable
              onClick={() => navigate("/reports")}
              className="cursor-pointer"
            >
              <Card.Meta
                avatar={
                  <CheckCircleOutlined className="text-2xl text-green-500" />
                }
                title="View Reports"
                description="Generate and export system reports"
              />
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
}
