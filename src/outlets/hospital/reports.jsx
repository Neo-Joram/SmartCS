import {
  BarChartOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  PrinterOutlined,
  ReloadOutlined
} from "@ant-design/icons";
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  DatePicker,
  message,
  Row,
  Space,
  Spin,
  Statistic,
  Table,
  Tag,
  Typography
} from "antd";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import moment from "moment";
import { useContext, useEffect, useState } from "react";
import { AppContext } from "../../appProvider";
import { API_ENDPOINTS } from "../../config/api";

const { RangePicker } = DatePicker;
const { Title, Text } = Typography;

export default function HospitalReports() {
  const { fetchData, isLoading, user } = useContext(AppContext);
  const [reportData, setReportData] = useState({
    totalClaims: 0,
    pendingApprovals: 0,
    approvedClaims: 0,
    rejectedClaims: 0,
    approvalRate: 0,
    recentClaims: [],
    claimsByStatus: {},
  });
  const [dateRange, setDateRange] = useState([
    moment().subtract(6, "months"), // Show last 6 months by default
    moment(),
  ]);
  const [exportLoading, setExportLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadReportData = async () => {
    try {
      setRefreshing(true);

      // Try to fetch from multiple sources to ensure we get real data
      const [claimsResponse] = await Promise.allSettled([
        fetchData(API_ENDPOINTS.CLAIMS),
        fetchData(API_ENDPOINTS.STATS.CLAIMS).catch(() => null),
      ]);

      // Handle claims response
      const claims =
        claimsResponse.status === "fulfilled" ? claimsResponse.value : [];
      console.log("Raw claims data:", claims); // Debug log

      // Handle different response formats and ensure we have an array
      let claimsArray = [];
      if (Array.isArray(claims)) {
        claimsArray = claims;
      } else if (claims?.data && Array.isArray(claims.data)) {
        claimsArray = claims.data;
      } else if (claims?.claims && Array.isArray(claims.claims)) {
        claimsArray = claims.claims;
      } else {
        console.warn("Unexpected claims data format:", claims);
        claimsArray = [];
      }

      console.log(`Total claims fetched: ${claimsArray.length}`); // Debug log

      // Gather debug information about claim types and statuses
      const claimTypes = {};
      const statuses = {};
      claimsArray.forEach((claim) => {
        claimTypes[claim.type] = (claimTypes[claim.type] || 0) + 1;
        statuses[claim.status] = (statuses[claim.status] || 0) + 1;
      });

      // Filter for hospital-related claims - be more inclusive with claim types
      let hospitalClaims;
      hospitalClaims = claimsArray.filter((claim) => {
        // Include EMERGENCY_V (hospital verification) and any other hospital-related types
        const isHospitalClaim =
          claim.type === "EMERGENCY_V" ||
          claim.type === "MEDICAL" ||
          claim.type === "HOSPITAL" ||
          claim.hospitalRequired === true ||
          claim.needsHospitalVerification === true;
        return isHospitalClaim;
      });
      console.log(`Hospital claims found: ${hospitalClaims.length}`); // Debug log

      // Filter by date range
      const filteredClaims = hospitalClaims.filter((claim) => {
        const claimDate = moment(
          claim.createdAt || claim.dateCreated || claim.submittedAt
        );
        return claimDate.isBetween(dateRange[0], dateRange[1], null, "[]");
      });

      console.log(`Filtered claims (by date): ${filteredClaims.length}`); // Debug log

      // Group by status - include all possible statuses
      const pendingApprovals = filteredClaims.filter(
        (claim) =>
          claim.status === "PENDING" ||
          claim.status === "IN_PROGRESS" ||
          claim.status === "SUBMITTED"
      );
      const approvedClaims = filteredClaims.filter(
        (claim) => claim.status === "APPROVED" || claim.status === "VERIFIED"
      );
      const rejectedClaims = filteredClaims.filter(
        (claim) => claim.status === "REJECTED" || claim.status === "DENIED"
      );

      const totalProcessed = approvedClaims.length + rejectedClaims.length;
      const approvalRate =
        totalProcessed > 0
          ? Math.round((approvedClaims.length / totalProcessed) * 100)
          : 0;

      // Group claims by status for charts
      const claimsByStatus = {
        PENDING: pendingApprovals.length,
        APPROVED: approvedClaims.length,
        REJECTED: rejectedClaims.length,
      };

      // Add some fallback data if no claims are found (for demo/testing)
      const hasNoData = filteredClaims.length === 0;

      if (hasNoData) {
        console.log("No claims data found, this might indicate:");
        console.log("1. No hospital claims in the database");
        console.log("2. Claims don't have the expected type (EMERGENCY_V)");
        console.log("3. Date range is too restrictive");
        console.log("4. API endpoint is not returning data correctly");

        // Show a more helpful message
        message.warning(
          "No hospital claims found for the selected date range. Try expanding the date range or check if there are claims in the system."
        );
      }

      const finalReportData = {
        totalClaims: filteredClaims.length,
        pendingApprovals: pendingApprovals.length,
        approvedClaims: approvedClaims.length,
        rejectedClaims: rejectedClaims.length,
        approvalRate,
        recentClaims: filteredClaims.slice(0, 15), // Show more recent claims
        claimsByStatus,
      };

      console.log("Final report data:", finalReportData); // Debug log
      setReportData(finalReportData);
    } catch (error) {
      console.error("Error loading hospital reports:", error);
      message.error(
        "Failed to load report data. Please check your connection and try again."
      );
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadReportData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange]);

  const exportToPDF = () => {
    setExportLoading(true);
    try {
      const doc = new jsPDF();

      // Header
      doc.setFontSize(20);
      doc.text("Hospital Claims Report", 20, 20);

      doc.setFontSize(12);
      doc.text(`Generated on: ${moment().format("YYYY-MM-DD HH:mm")}`, 20, 30);
      doc.text(
        `Period: ${dateRange[0].format("YYYY-MM-DD")} to ${dateRange[1].format(
          "YYYY-MM-DD"
        )}`,
        20,
        40
      );
      doc.text(`Hospital: ${user?.hospitalName || "N/A"}`, 20, 50);

      // Summary Statistics
      doc.setFontSize(16);
      doc.text("Summary Statistics", 20, 70);

      const summaryData = [
        ["Total Claims", reportData.totalClaims.toString()],
        ["Pending Approvals", reportData.pendingApprovals.toString()],
        ["Approved Claims", reportData.approvedClaims.toString()],
        ["Rejected Claims", reportData.rejectedClaims.toString()],
        ["Approval Rate", `${reportData.approvalRate}%`],
      ];

      autoTable(doc, {
        startY: 75,
        head: [["Metric", "Value"]],
        body: summaryData,
        margin: { left: 20 },
        styles: { fontSize: 10 },
      });

      // Recent Claims Table
      if (reportData.recentClaims.length > 0) {
        doc.setFontSize(16);
        doc.text("Recent Claims", 20, doc.lastAutoTable.finalY + 20);

        const claimsData = reportData.recentClaims.map((claim) => [
          claim.title || "N/A",
          claim.status,
          moment(claim.createdAt).format("YYYY-MM-DD"),
          claim.description?.substring(0, 30) + "..." || "N/A",
        ]);

        autoTable(doc, {
          startY: doc.lastAutoTable.finalY + 25,
          head: [["Title", "Status", "Date", "Description"]],
          body: claimsData,
          margin: { left: 20 },
          styles: { fontSize: 9 },
        });
      }

      doc.save(`hospital-claims-report-${moment().format("YYYY-MM-DD")}.pdf`);
      message.success("PDF report downloaded successfully");
    } catch (error) {
      console.error("Error exporting PDF:", error);
      message.error("Failed to export PDF");
    } finally {
      setExportLoading(false);
    }
  };

  const columns = [
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      render: (text) => text || "N/A",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => {
        const colors = {
          PENDING: "orange",
          APPROVED: "green",
          REJECTED: "red",
        };
        return <Tag color={colors[status]}>{status}</Tag>;
      },
    },
    {
      title: "Created Date",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => moment(date).format("YYYY-MM-DD HH:mm"),
      sorter: (a, b) => moment(a.createdAt).unix() - moment(b.createdAt).unix(),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <Title level={2} className="mb-2">
            Hospital Claims Reports
          </Title>
          <Text type="secondary">
            Analyze your hospital's claim approval performance and trends
          </Text>
        </div>
        <Space>
          <RangePicker
            onChange={setDateRange}
            format="YYYY-MM-DD"
            allowClear={false}
          />
          <Button
            icon={<ReloadOutlined />}
            onClick={loadReportData}
            loading={refreshing}
            shape="circle"
          />
          <Button
            icon={<PrinterOutlined />}
            onClick={exportToPDF}
            loading={exportLoading}
            type="primary"
          >
            Export PDF
          </Button>
        </Space>
      </div>

      {/* Key Metrics */}
      {isLoading ? (
        <div className="flex justify-center py-8">
          <Spin size="large" />
        </div>
      ) : (
        <>
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <Statistic
                  title="Total Claims"
                  value={reportData.totalClaims}
                  prefix={<FileTextOutlined />}
                  valueStyle={{ color: "#1890ff" }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <Statistic
                  title="Pending Approvals"
                  value={reportData.pendingApprovals}
                  prefix={<ClockCircleOutlined />}
                  valueStyle={{ color: "#faad14" }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <Statistic
                  title="Approved Claims"
                  value={reportData.approvedClaims}
                  prefix={<CheckCircleOutlined />}
                  valueStyle={{ color: "#52c41a" }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <Statistic
                  title="Approval Rate"
                  value={reportData.approvalRate}
                  suffix="%"
                  prefix={<BarChartOutlined />}
                  valueStyle={{
                    color:
                      reportData.approvalRate >= 80 ? "#52c41a" : "#faad14",
                  }}
                />
              </Card>
            </Col>
          </Row>

          {/* Claim Status Distribution */}
          <Card title="Claim Status Distribution" size="small">
            <div className="mt-2 space-y-2">
              <div className="flex justify-between">
                <Text>Approved:</Text>
                <Badge
                  count={reportData.approvedClaims}
                  style={{ backgroundColor: "#52c41a" }}
                />
              </div>
              <div className="flex justify-between">
                <Text>Pending:</Text>
                <Badge
                  count={reportData.pendingApprovals}
                  style={{ backgroundColor: "#faad14" }}
                />
              </div>
              <div className="flex justify-between">
                <Text>Rejected:</Text>
                <Badge
                  count={reportData.rejectedClaims}
                  style={{ backgroundColor: "#f5222d" }}
                />
              </div>
            </div>
          </Card>

          {/* Performance Alerts */}
          {reportData.pendingApprovals > 5 && (
            <Alert
              message="High Pending Claims"
              description={`You have ${reportData.pendingApprovals} claims pending approval. Consider reviewing them to improve processing time.`}
              type="warning"
              showIcon
              action={
                <Button size="small" type="primary">
                  Review Claims
                </Button>
              }
              closable
            />
          )}

          {/* Recent Claims Table */}
          <Card title="Recent Claims" size="small">
            <Table
              dataSource={reportData.recentClaims}
              columns={columns}
              rowKey="id"
              pagination={{ pageSize: 10, showSizeChanger: false }}
              size="small"
            />
          </Card>
        </>
      )}
    </div>
  );
}
