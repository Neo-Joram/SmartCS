import {
  BarChartOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileOutlined,
  FileTextOutlined,
  IssuesCloseOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import {
  Alert,
  Avatar,
  Button,
  Card,
  Col,
  Empty,
  Flex,
  List,
  Row,
  Spin,
  Statistic,
} from "antd";
import { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../../appProvider";
import { API_ENDPOINTS } from "../../config/api";

export default function HspDashboard() {
  const { user, fetchData, isLoading } = useContext(AppContext);
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState({
    totalClaims: 0,
    pendingApprovals: 0,
    approvedClaims: 0,
    rejectedClaims: 0,
    recentClaims: [],
    approvalRate: 0,
    systemAlerts: [],
  });
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboardData = useCallback(async () => {
    try {
      setRefreshing(true);
      const claims = await fetchData(API_ENDPOINTS.CLAIMS);

      // Handle different response formats and null responses
      const claimsArray = Array.isArray(claims)
        ? claims
        : claims?.data && Array.isArray(claims.data)
        ? claims.data
        : [];

      const onlyHospitalClaims = claimsArray.filter(
        (claim) => claim.type === "EMERGENCY_V"
      );
      const pendingApprovals = onlyHospitalClaims.filter(
        (claim) => claim.status === "PENDING"
      );
      const approvedClaims = onlyHospitalClaims.filter(
        (claim) => claim.status === "APPROVED"
      );
      const rejectedClaims = onlyHospitalClaims.filter(
        (claim) => claim.status === "REJECTED"
      );

      const recentClaims = onlyHospitalClaims.slice(0, 10); // Show more recent claims for hospitals

      const totalProcessed = approvedClaims.length + rejectedClaims.length;
      const approvalRate =
        totalProcessed > 0
          ? Math.round((approvedClaims.length / totalProcessed) * 100)
          : 0;

      const systemAlerts = [];
      if (pendingApprovals.length > 5) {
        systemAlerts.push({
          type: "warning",
          message: `${pendingApprovals.length} claims are waiting for your approval`,
          action: () => navigate("/approvals"),
        });
      }

      setDashboardData({
        totalClaims: onlyHospitalClaims.length,
        pendingApprovals: pendingApprovals.length,
        approvedClaims: approvedClaims.length,
        rejectedClaims: rejectedClaims.length,
        recentClaims,
        approvalRate,
        systemAlerts,
      });
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setRefreshing(false);
    }
  }, [fetchData, navigate]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  return (
    <div className="flex flex-col gap-8">
      <Flex
        className="w-full shadow-xl rounded-md sticky top-0 z-50 bg-white px-4 py-3"
        align="center"
        justify="space-between"
      >
        <Flex align="center" gap={12}>
          <Button
            icon={<FileOutlined />}
            type="text"
            onClick={() => navigate("/approvals")}
          >
            My Approvals
          </Button>
          <Button
            icon={<ReloadOutlined />}
            type="text"
            onClick={loadDashboardData}
            loading={refreshing}
          >
            Refresh
          </Button>
        </Flex>
        <Flex align="center" gap={12}>
          <Flex gap={2} align="center">
            <IssuesCloseOutlined className="text-green-500 text-lg" />
            <span className="font-semibold text-gray-700">
              SmartClaimSystem
            </span>
          </Flex>
        </Flex>
      </Flex>

      <div className="text-left py-2 gap-1">
        <h2 className="text-2xl font-semibold">
          Welcome, {user?.fullName?.split(" ")[0] || "Hospital Admin"}!
        </h2>
        <p className="text-gray-600">
          Manage claim approvals and monitor hospital verification processes.
        </p>
      </div>

      {dashboardData.systemAlerts.length > 0 &&
        dashboardData.systemAlerts.map((alert, index) => (
          <Alert
            key={index}
            message={alert.message}
            type={alert.type}
            showIcon
            action={
              <Button size="small" onClick={alert.action}>
                View
              </Button>
            }
            closable
          />
        ))}

      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-4 text-left">
          System Overview
        </h2>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Spin size="default" />
          </div>
        ) : (
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={6}>
              <Card className="shadow-md hover:shadow-xl transition rounded-lg">
                <Statistic
                  title="Total Claims"
                  value={dashboardData.totalClaims}
                  prefix={<FileTextOutlined />}
                  valueStyle={{ color: "#1890ff" }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card className="shadow-md hover:shadow-xl transition rounded-lg">
                <Statistic
                  title="Pending Approvals"
                  value={dashboardData.pendingApprovals}
                  prefix={<ClockCircleOutlined />}
                  valueStyle={{ color: "#faad14" }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card className="shadow-md hover:shadow-xl transition rounded-lg">
                <Statistic
                  title="Approved Claims"
                  value={dashboardData.approvedClaims}
                  prefix={<CheckCircleOutlined />}
                  valueStyle={{ color: "#52c41a" }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card className="shadow-md hover:shadow-xl transition rounded-lg">
                <Statistic
                  title="Rejected Claims"
                  value={dashboardData.rejectedClaims}
                  prefix={<IssuesCloseOutlined />}
                  valueStyle={{ color: "#f5222d" }}
                />
              </Card>
            </Col>
          </Row>
        )}
      </div>

      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-4 text-left">
          Recent Activity
        </h2>
        <Card className="shadow-md rounded-lg">
          {dashboardData.recentClaims.length > 0 ? (
            <List
              dataSource={dashboardData.recentClaims}
              renderItem={(claim) => (
                <List.Item
                  actions={[
                    <Button
                      type="link"
                      size="small"
                      onClick={() => navigate("/approvals")}
                    >
                      Review
                    </Button>,
                  ]}
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar
                        style={{
                          backgroundColor:
                            claim.status === "PENDING"
                              ? "#faad14"
                              : claim.status === "APPROVED"
                              ? "#52c41a"
                              : "#f5222d",
                        }}
                        icon={<FileTextOutlined />}
                      />
                    }
                    title={<span className="font-medium">{claim.title}</span>}
                    description={
                      <div className="text-gray-500 text-sm">
                        {claim.description?.substring(0, 60)}... •{" "}
                        {new Date(claim.createdAt).toLocaleDateString()}
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          ) : (
            <Empty
              description="No recent claims"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          )}
        </Card>
      </div>

      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-4 text-left">Quick Actions</h2>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={8}>
            <Card
              hoverable
              onClick={() => navigate("/approvals")}
              className="cursor-pointer border shadow hover:shadow-lg transition"
            >
              <Card.Meta
                avatar={
                  <ClockCircleOutlined className="text-xl text-orange-500" />
                }
                title="Pending Approvals"
                description="Review pending claims and take action."
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Card
              hoverable
              onClick={() => navigate("/reports")}
              className="cursor-pointer border shadow hover:shadow-lg transition"
            >
              <Card.Meta
                avatar={<BarChartOutlined className="text-xl text-blue-500" />}
                title="Reports"
                description="View hospital approval analytics."
              />
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
}
