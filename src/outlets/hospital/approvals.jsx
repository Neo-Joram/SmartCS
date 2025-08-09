import {
  CheckOutlined,
  CloseOutlined,
  EyeOutlined,
  FileTextOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Descriptions,
  Divider,
  Form,
  Input,
  message,
  Modal,
  Space,
  Table,
  Tag,
} from "antd";
import moment from "moment";
import { useContext, useEffect, useState } from "react";
import { AppContext } from "../../appProvider";
import { API_ENDPOINTS } from "../../config/api";

const { TextArea } = Input;

export default function Approvals() {
  const { fetchData, putData, isLoading, user } = useContext(AppContext);
  const [claims, setClaims] = useState([]);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isApprovalModalVisible, setIsApprovalModalVisible] = useState(false);
  const [approvalType, setApprovalType] = useState("");
  const [form] = Form.useForm();

  useEffect(() => {
    fetchClaims();
    // Set up polling for real-time updates
    const interval = setInterval(fetchClaims, 30000); // Poll every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchClaims = async () => {
    try {
      const data = await fetchData(API_ENDPOINTS.CLAIMS);

      // Handle different response formats and null responses
      const claimsArray = Array.isArray(data)
        ? data
        : data?.data && Array.isArray(data.data)
        ? data.data
        : [];

      // Filter claims that need hospital approval
      const onlyHospitalClaims = claimsArray.filter(
        (claim) => claim.type === "EMERGENCY_V"
      );
      const pendingClaims = onlyHospitalClaims.filter(
        (claim) => claim.status === "PENDING" || claim.status === "IN_PROGRESS"
      );
      setClaims(pendingClaims);
    } catch (error) {
      console.error("Error fetching hospital claims:", error);
      message.error("Failed to fetch claims");
      setClaims([]);
    }
  };

  const handleApproval = async (values) => {
    try {
      const status = approvalType === "approve" ? "APPROVED" : "REJECTED";
      const response = await putData(
        API_ENDPOINTS.CLAIM_BY_ID(selectedClaim.id),
        {
          ...selectedClaim,
          status,
          hospitalNotes: values.notes,
          reviewedAt: new Date().toISOString(),
          updatedBy: user, // Include the hospital user who updated the claim
        }
      );

      if (response?.status === "OK") {
        message.success(`Claim ${status.toLowerCase()} successfully`);
        setIsApprovalModalVisible(false);
        setSelectedClaim(null);
        form.resetFields();
        fetchClaims();
      } else {
        message.error(response?.message || `Failed to ${approvalType} claim`);
      }
    } catch (error) {
      message.error(`Failed to ${approvalType} claim`);
    }
  };

  const showClaimDetails = (claim) => {
    setSelectedClaim(claim);
    setIsModalVisible(true);
  };

  const showApprovalModal = (claim, type) => {
    setSelectedClaim(claim);
    setApprovalType(type);
    setIsApprovalModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setIsApprovalModalVisible(false);
    setSelectedClaim(null);
    form.resetFields();
  };

  const columns = [
    {
      title: "Claim ID",
      dataIndex: "id",
      key: "id",
      render: (id) => `#${id}`,
    },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      render: (type) => {
        const typeMap = {
          SERVICE_ISSUE: "Service Issue",
          FARE_DISPUTE: "Fare Dispute",
          UNJUST_FINE: "Unjust Fine",
          EMERGENCY_V: "Emergency Verification",
        };
        return typeMap[type] || type;
      },
    },
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      ellipsis: true,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => {
        let color = "default";
        switch (status) {
          case "PENDING":
            color = "orange";
            break;
          case "IN_PROGRESS":
            color = "blue";
            break;
          case "APPROVED":
            color = "green";
            break;
          case "REJECTED":
            color = "red";
            break;
          default:
            color = "default";
        }
        return <Tag color={color}>{status}</Tag>;
      },
    },
    {
      title: "Submitted",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => moment(date).format("YYYY-MM-DD"),
      sorter: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
    },
    {
      title: "User",
      dataIndex: "user",
      key: "user",
      render: (user) => user?.fullName || "Unknown",
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => showClaimDetails(record)}
            title="View Details"
          />
          {record.status === "PENDING" && (
            <>
              <Button
                type="text"
                icon={<CheckOutlined />}
                style={{ color: "#52c41a" }}
                onClick={() => showApprovalModal(record, "approve")}
                title="Approve"
              />
              <Button
                type="text"
                icon={<CloseOutlined />}
                danger
                onClick={() => showApprovalModal(record, "reject")}
                title="Reject"
              />
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="text-left sticky top-0 bg-white z-10 pb-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-semibold">Claim Approvals</h1>
            <p className="text-gray-600">
              Review and approve/reject claims requiring hospital verification
            </p>
          </div>
          <Button
            icon={<ReloadOutlined />}
            onClick={fetchClaims}
            loading={isLoading}
          >
            Refresh
          </Button>
        </div>
      </div>

      <Card>
        <Table
          dataSource={claims}
          columns={columns}
          rowKey="id"
          loading={isLoading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} items`,
          }}
        />
      </Card>

      {/* Claim Details Modal */}
      <Modal
        title="Claim Details"
        open={isModalVisible}
        onCancel={handleCancel}
        footer={[
          <Button key="close" onClick={handleCancel}>
            Close
          </Button>,
          selectedClaim?.status === "PENDING" && (
            <Space key="actions">
              <Button
                type="primary"
                icon={<CheckOutlined />}
                onClick={() => {
                  handleCancel();
                  showApprovalModal(selectedClaim, "approve");
                }}
                style={{ backgroundColor: "#52c41a", borderColor: "#52c41a" }}
              >
                Approve
              </Button>
              <Button
                danger
                icon={<CloseOutlined />}
                onClick={() => {
                  handleCancel();
                  showApprovalModal(selectedClaim, "reject");
                }}
              >
                Reject
              </Button>
            </Space>
          ),
        ]}
        width={800}
      >
        {selectedClaim && (
          <div>
            <Descriptions bordered column={2}>
              <Descriptions.Item label="Claim ID">
                #{selectedClaim.id}
              </Descriptions.Item>
              <Descriptions.Item label="Type">
                {selectedClaim.type}
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag
                  color={selectedClaim.status === "PENDING" ? "orange" : "blue"}
                >
                  {selectedClaim.status}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Submitted">
                {moment(selectedClaim.createdAt).format("YYYY-MM-DD HH:mm")}
              </Descriptions.Item>
              <Descriptions.Item label="User">
                {selectedClaim.user?.fullName}
              </Descriptions.Item>
              <Descriptions.Item label="Location">
                {selectedClaim.location}
              </Descriptions.Item>
              <Descriptions.Item label="Company">
                {selectedClaim.company}
              </Descriptions.Item>
              <Descriptions.Item label="Claim Date">
                {moment(selectedClaim.claimDate).format("YYYY-MM-DD")}
              </Descriptions.Item>
            </Descriptions>

            <Divider />

            <div>
              <h3 className="font-semibold mb-2">Title</h3>
              <p>{selectedClaim.title}</p>
            </div>

            <div className="mt-4">
              <h3 className="font-semibold mb-2">Description</h3>
              <p>{selectedClaim.description}</p>
            </div>

            {selectedClaim.evidences && selectedClaim.evidences.length > 0 && (
              <div className="mt-4">
                <h3 className="font-semibold mb-2">Evidence Files</h3>
                <ul>
                  {selectedClaim.evidences.map((evidence, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <FileTextOutlined />
                      <span>{evidence}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Approval Modal */}
      <Modal
        title={`${approvalType === "approve" ? "Approve" : "Reject"} Claim`}
        open={isApprovalModalVisible}
        onCancel={handleCancel}
        footer={null}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleApproval}>
          <div className="mb-4">
            <strong>Claim:</strong> {selectedClaim?.title}
          </div>

          <Form.Item
            name="notes"
            label={`${
              approvalType === "approve" ? "Approval" : "Rejection"
            } Notes`}
            rules={[
              {
                required: true,
                message: "Please provide notes for your decision!",
              },
            ]}
          >
            <TextArea
              rows={4}
              placeholder={`Please provide reason for ${
                approvalType === "approve" ? "approving" : "rejecting"
              } this claim...`}
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                loading={isLoading}
                style={
                  approvalType === "approve"
                    ? { backgroundColor: "#52c41a", borderColor: "#52c41a" }
                    : { backgroundColor: "#ff4d4f", borderColor: "#ff4d4f" }
                }
              >
                {approvalType === "approve" ? "Approve" : "Reject"} Claim
              </Button>
              <Button onClick={handleCancel}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
