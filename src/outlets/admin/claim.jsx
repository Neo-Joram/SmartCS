// ClaimManagementPage.jsx
// Clean and fully functional file based on your provided implementation

import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExportOutlined,
  FileTextOutlined,
  IssuesCloseOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import {
  Badge,
  Button,
  Card,
  Flex,
  Form,
  Input,
  message,
  Modal,
  Select,
  Space,
  Statistic,
  Table,
  Tabs
} from "antd";
import moment from "moment";
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { AppContext } from "../../appProvider";
import { ClaimWork } from "../../components";
import { API_ENDPOINTS } from "../../config/api";

export default function ClaimManagementPage() {
  const { showDrawer } = useOutletContext();
  const { fetchData, putData,  isLoading, user } =
    useContext(AppContext);
  const [form] = Form.useForm();
  const [payload, setPayload] = useState([]);
  const [filteredPayload, setFilteredPayload] = useState([]);
  const [filteredInfo, setFilteredInfo] = useState({});
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingClaim, setEditingClaim] = useState(null);
  const [claimStats, setClaimStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    inProgress: 0,
  });
  const [initialLoading, setInitialLoading] = useState(true);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [activeKey, setActiveKey] = useState("0");
  const [items, setItems] = useState([
    { label: "Claims dashboard", children: null, key: "0", closable: false },
  ]);

  const fetchClaims = async () => {
    try {
      const data = await fetchData(API_ENDPOINTS.CLAIMS);
      if (!data) return;

      const claimsArray = Array.isArray(data)
        ? data
        : data.status === "OK" && Array.isArray(data.data)
        ? data.data
        : [];

      const processed = claimsArray.map((c) => ({ ...c, key: c.id }));
      setPayload(processed);
      setFilteredPayload(processed);
      setClaimStats({
        total: processed.length,
        pending: processed.filter((c) => c.status === "PENDING").length,
        approved: processed.filter((c) => c.status === "APPROVED").length,
        rejected: processed.filter((c) => c.status === "REJECTED").length,
        inProgress: processed.filter((c) => c.status === "IN_PROGRESS").length,
      });
      setDataLoaded(true);
    } catch (e) {
      message.error("Failed to fetch claims");
    } finally {
      setInitialLoading(false);
    }
  };

  const handleUpdateClaim = async (values) => {
    try {
      const updatedClaim = {
        ...editingClaim,
        ...values,
        updatedBy: user, // Include the admin who updated the claim
      };

      const response = await putData(
        API_ENDPOINTS.CLAIM_BY_ID(editingClaim.id),
        updatedClaim
      );
      if (response?.status === "OK") {
        message.success("Claim updated successfully");
        setIsModalVisible(false);
        setEditingClaim(null);
        form.resetFields();
        fetchClaims();
      } else {
        message.error(response?.message || "Failed to update claim");
      }
    } catch {
      message.error("Update failed");
    }
  };

  const add = useCallback((claim) => {
    setItems((prev) => {
      const exists = prev.find((tab) => tab.key === claim?.id);
      if (exists) {
        setActiveKey(exists.key);
        return prev;
      }
      const newKey = `${claim.id}`;
      return [
        ...prev,
        {
          label: <span title={claim.title}>{claim.title}</span>,
          children: <ClaimWork claim={claim} />,
          key: newKey,
        },
      ];
    });
    setActiveKey(claim.id);
  }, []);

  const columns = useMemo(
    () => [
      {
        title: "Type",
        dataIndex: "type",
        key: "type",
        render: (text, record) => (
          <Button type="link" onClick={() => add(record)}>
            {text}
          </Button>
        ),
      },
      {
        title: "Title",
        dataIndex: "title",
      },
      {
        title: "Status",
        dataIndex: "status",
        filters: [
          { text: "Pending", value: "PENDING" },
          { text: "In Progress", value: "IN_PROGRESS" },
          { text: "Approved", value: "APPROVED" },
        ],
        filteredValue: filteredInfo.status || null,
        onFilter: (value, record) => record.status?.includes(value),
      },
      {
        title: "Location",
        dataIndex: "location",
      },
      {
        title: "Submission Date",
        dataIndex: "createdAt",
        render: (text) => moment(text).format("YYYY-MM-DD"),
      },
      {
        title: "Company",
        dataIndex: "company",
      },
    ],
    [filteredInfo, add]
  );

  useEffect(() => {
    fetchClaims();
    // Set up polling for real-time updates
    const interval = setInterval(fetchClaims, 30000); // Poll every 30 seconds
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const OperationsSlot = {
    right: (
      <Space>
        <Button
          icon={<ExportOutlined />}
          onClick={() =>
            showDrawer("export", { items: filteredPayload, dataType: "claims" })
          }
          disabled={!dataLoaded || payload.length === 0}
        >
          Export
        </Button>
        <Button
          icon={<ReloadOutlined />}
          onClick={() => {
            setDataLoaded(false);
            fetchClaims();
          }}
          loading={isLoading}
          disabled={initialLoading}
        />
      </Space>
    ),
  };

  const ClaimsDashboard = () => (
    <div className="space-y-6">
      <Flex className="grid grid-cols-4 gap-4">
        {["total", "pending", "approved", "rejected"].map((key, i) => (
          <div
            key={i}
            className="p-2 border border-l-4 rounded-xl shadow-sm"
            style={{
              borderLeftColor: ["#1890ff", "#faad14", "#52c41a", "#ff4d4f"][i],
            }}
          >
            <Statistic
              title={["Total Claims", "Pending", "Approved", "Rejected"][i]}
              value={claimStats[key]}
              prefix={
                [
                  <FileTextOutlined className="text-blue-500" />,
                  <ClockCircleOutlined className="text-orange-500" />,
                  <CheckCircleOutlined className="text-green-500" />,
                  <IssuesCloseOutlined className="text-red-500" />,
                ][i]
              }
              valueStyle={{
                color: ["#1890ff", "#faad14", "#52c41a", "#ff4d4f"][i],
              }}
            />
          </div>
        ))}
      </Flex>
      <Card className="shadow-sm">
        <Table
          dataSource={filteredPayload}
          columns={columns}
          onChange={(pagination, filters) => setFilteredInfo(filters)}
          loading={isLoading && !initialLoading}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 1000 }}
        />
      </Card>
    </div>
  );

  const remove = (targetKey) => {
    const newPanes = items.filter((pane) => pane.key !== targetKey);
    if (newPanes.length && activeKey === targetKey) {
      setActiveKey(newPanes[0].key);
    }
    setItems(newPanes);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-lg p-6 border border-orange-100">
        <Flex justify="space-between" align="center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              Claims Management
            </h1>
            <p className="text-gray-600">
              Review, process, and manage all claim submissions.
            </p>
          </div>
          <Badge count={claimStats.pending} showZero={false}>
            <Button
              icon={<ClockCircleOutlined />}
              size="large"
              className="bg-orange-500 hover:bg-orange-600 text-white border-orange-500"
            >
              Pending Review
            </Button>
          </Badge>
        </Flex>
      </div>

      <Tabs
        hideAdd
        onChange={setActiveKey}
        activeKey={activeKey}
        type="editable-card"
        onEdit={(key, action) => (action === "remove" ? remove(key) : null)}
        items={items.map((tab) => ({
          ...tab,
          children: tab.children || <ClaimsDashboard />,
        }))}
        size="small"
        tabBarExtraContent={OperationsSlot}
      />

      <Modal
        title="Edit Claim"
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          setEditingClaim(null);
          form.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleUpdateClaim}>
          <Form.Item name="title" label="Title" rules={[{ required: true }]}>
            {" "}
            <Input />{" "}
          </Form.Item>
          <Form.Item name="type" label="Type" rules={[{ required: true }]}>
            {" "}
            <Select>
              <Select.Option value="SERVICE_ISSUE">Service Issue</Select.Option>
              <Select.Option value="FARE_DISPUTE">Fare Dispute</Select.Option>
              <Select.Option value="UNJUST_FINE">Unjust Fine</Select.Option>
              <Select.Option value="EMERGENCY_V">
                Emergency Verification
              </Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="status" label="Status" rules={[{ required: true }]}>
            {" "}
            <Select>
              <Select.Option value="PENDING">Pending</Select.Option>
              <Select.Option value="IN_PROGRESS">In Progress</Select.Option>
              <Select.Option value="APPROVED">Approved</Select.Option>
              <Select.Option value="REJECTED">Rejected</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true }]}
          >
            {" "}
            <Input.TextArea rows={4} />{" "}
          </Form.Item>
          <Form.Item
            name="location"
            label="Location"
            rules={[{ required: true }]}
          >
            {" "}
            <Input />{" "}
          </Form.Item>
          <Form.Item
            name="company"
            label="Company"
            rules={[{ required: true }]}
          >
            {" "}
            <Input />{" "}
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={isLoading}>
                Update
              </Button>
              <Button
                onClick={() => {
                  setIsModalVisible(false);
                  setEditingClaim(null);
                  form.resetFields();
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
