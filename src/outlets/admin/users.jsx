import {
  DeleteOutlined,
  EditOutlined,
  ExportOutlined,
  EyeOutlined,
  IdcardOutlined,
  MailOutlined,
  PhoneOutlined,
  ReloadOutlined,
  SearchOutlined,
  TeamOutlined,
  UserAddOutlined,
  UserDeleteOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Col,
  Divider,
  Flex,
  Form,
  Input,
  message,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
} from "antd";
import { useContext, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { AppContext } from "../../appProvider";
import { userColumns } from "../../assets/dummy";
import { API_ENDPOINTS } from "../../config/api";

export default function Users() {
  const { showDrawer } = useOutletContext();
  const { fetchData, postData, putData, deleteData, isLoading } =
    useContext(AppContext);
  const [selectedRows, setSelectedRows] = useState([]);
  const [payload, setPayload] = useState([]);
  const [filteredPayload, setFilteredPayload] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [form] = Form.useForm();
  const [userStats, setUserStats] = useState({
    total: 0,
    admins: 0,
    hospitals: 0,
    drivers: 0,
    passengers: 0,
  });

  const rowSelection = {
    onChange: (selectedRowKeys, selectedRows) => {
      setSelectedRows(selectedRows);
      console.log("selected rows ", selectedRowKeys);
    },
    getCheckboxProps: (record) => ({
      disabled: record.name === "Disabled User",
      name: record.name,
    }),
  };

  const usersWithKeys = payload.map((element) => ({
    ...element,
    key: element.id,
  }));

  async function fetchUsers() {
    try {
      const data = await fetchData(API_ENDPOINTS.USERS);

      // Handle different response formats and null responses
      const usersArray = Array.isArray(data)
        ? data
        : data?.data && Array.isArray(data.data)
        ? data.data
        : [];

      const processedData = usersArray.map((element) => ({
        ...element,
        names:
          `${element.firstName || ""} ${element.lastName || ""}`.trim() ||
          element.fullName,
        key: element.id,
      }));

      setPayload(processedData);
      setFilteredPayload(processedData);

      // Calculate user statistics
      const stats = {
        total: processedData.length,
        admins: processedData.filter((user) => user.role === "ADMIN").length,
        hospitals: processedData.filter((user) => user.role === "HOSPITAL")
          .length,
        drivers: processedData.filter((user) => user.role === "DRIVER").length,
        passengers: processedData.filter((user) => user.role === "PASSENGER")
          .length,
      };
      setUserStats(stats);
    } catch (error) {
      console.error("Error fetching users:", error);
      message.error("Failed to fetch users");
      // Set empty arrays on error
      setPayload([]);
      setFilteredPayload([]);
      setUserStats({
        total: 0,
        admins: 0,
        hospitals: 0,
        drivers: 0,
        passengers: 0,
      });
    }
  }

  // Enhanced search and filter functionality
  const handleSearch = (value) => {
    setSearchText(value);
    filterUsers(value, filterRole);
  };

  const handleRoleFilter = (role) => {
    setFilterRole(role);
    filterUsers(searchText, role);
  };

  const filterUsers = (search, role) => {
    let filtered = payload;

    if (search) {
      filtered = filtered.filter(
        (user) =>
          user.names?.toLowerCase().includes(search.toLowerCase()) ||
          user.email?.toLowerCase().includes(search.toLowerCase()) ||
          user.phone?.includes(search) ||
          user.nid?.includes(search)
      );
    }

    if (role !== "all") {
      filtered = filtered.filter((user) => user.role === role);
    }

    setFilteredPayload(filtered);
  };

  const handleCreateUser = async (values) => {
    try {
      const response = await postData(API_ENDPOINTS.USERS, values);
      if (response?.status === "OK") {
        message.success("User created successfully");
        setIsModalVisible(false);
        form.resetFields();
        fetchUsers();
      } else {
        message.error(response?.message || "Failed to create user");
      }
    } catch (error) {
      message.error("Failed to create user");
    }
  };

  const handleUpdateUser = async (values) => {
    try {
      const response = await putData(
        `${API_ENDPOINTS.USERS}/${editingUser.id}`,
        values
      );
      if (response?.status === "OK") {
        message.success("User updated successfully");
        setIsModalVisible(false);
        setEditingUser(null);
        form.resetFields();
        fetchUsers();
      } else {
        message.error(response?.message || "Failed to update user");
      }
    } catch (error) {
      message.error("Failed to update user");
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      const response = await deleteData(`${API_ENDPOINTS.USERS}/${userId}`);
      if (response?.status === "OK") {
        message.success("User deleted successfully");
        fetchUsers();
      } else {
        message.error(response?.message || "Failed to delete user");
      }
    } catch (error) {
      message.error("Failed to delete user");
    }
  };

  const handleBulkDelete = async () => {
    try {
      const deletePromises = selectedRows.map((user) =>
        deleteData(`${API_ENDPOINTS.USERS}/${user.id}`)
      );
      await Promise.all(deletePromises);
      message.success(`${selectedRows.length} users deleted successfully`);
      setSelectedRows([]);
      fetchUsers();
    } catch (error) {
      message.error("Failed to delete users");
    }
  };

  const showModal = (user = null, isViewOnly = false) => {
    setEditingUser(user);
    setIsModalVisible(true);
    if (user) {
      form.setFieldsValue(user);
    } else {
      form.resetFields();
    }
  };

  const viewUser = (user) => {
    showModal(user, true);
  };

  const editUser = (user) => {
    showModal(user, false);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingUser(null);
    form.resetFields();
  };

  useEffect(() => {
    fetchUsers();
    //eslint-disable-next-line
  }, []);

  // Enhanced columns with actions
  const enhancedColumns = [
    ...userColumns,
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag color={status === "ACTIVE" ? "green" : "red"}>
          {status || "ACTIVE"}
        </Tag>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => viewUser(record)}
            title="View"
          />
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => editUser(record)}
            title="Edit"
          />
          <Popconfirm
            title="Are you sure you want to delete this user?"
            onConfirm={() => handleDeleteUser(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="text"
              icon={<DeleteOutlined />}
              danger
              title="Delete"
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-100">
        <Flex justify="space-between" align="center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              User Management
            </h1>
            <p className="text-gray-600">
              Manage system users, roles, and permissions
            </p>
          </div>
          <Button
            type="primary"
            size="large"
            icon={<UserAddOutlined />}
            onClick={() => showModal()}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Add New User
          </Button>
        </Flex>
      </div>

      {/* User Statistics */}
      <Row gutter={[20, 20]}>
        <Col xs={24} sm={12} md={6}>
          <Card className="border-l-4 border-l-blue-500">
            <Statistic
              title="Total Users"
              value={userStats.total}
              prefix={<TeamOutlined className="text-blue-500" />}
              valueStyle={{ color: "#1890ff" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="border-l-4 border-l-purple-500">
            <Statistic
              title="Admins"
              value={userStats.admins}
              prefix={<UserOutlined className="text-purple-500" />}
              valueStyle={{ color: "#722ed1" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="border-l-4 border-l-green-500">
            <Statistic
              title="Hospitals"
              value={userStats.hospitals}
              prefix={<UserOutlined className="text-green-500" />}
              valueStyle={{ color: "#52c41a" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="border-l-4 border-l-orange-500">
            <Statistic
              title="Drivers"
              value={userStats.drivers}
              prefix={<UserOutlined className="text-orange-500" />}
              valueStyle={{ color: "#faad14" }}
            />
          </Card>
        </Col>
      </Row>

      {/* Enhanced Search and Filter */}
      <Card className="shadow-sm">
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={8}>
            <Input
              placeholder="Search users by name, email, phone, or ID..."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => handleSearch(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="Filter by role"
              value={filterRole}
              onChange={handleRoleFilter}
              style={{ width: "100%" }}
            >
              <Select.Option value="all">All Roles</Select.Option>
              <Select.Option value="ADMIN">Admin</Select.Option>
              <Select.Option value="HOSPITAL">Hospital</Select.Option>
              <Select.Option value="DRIVER">Driver</Select.Option>
              <Select.Option value="PASSENGER">Passenger</Select.Option>
            </Select>
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Button
              icon={<ReloadOutlined />}
              onClick={fetchUsers}
              loading={isLoading}
            >
              Refresh
            </Button>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Flex gap={8}>
              <Badge count={selectedRows.length} showZero={false}>
                <Popconfirm
                  title="Are you sure you want to delete selected users?"
                  onConfirm={handleBulkDelete}
                  disabled={selectedRows.length === 0}
                >
                  <Button
                    icon={<UserDeleteOutlined />}
                    disabled={selectedRows.length === 0}
                    danger
                  >
                    Delete Selected
                  </Button>
                </Popconfirm>
              </Badge>
              <Button
                icon={<ExportOutlined />}
                onClick={() =>
                  showDrawer("export", {
                    items: filteredPayload,
                    dataType: "users",
                  })
                }
              >
                Export
              </Button>
            </Flex>
          </Col>
        </Row>
      </Card>
      {/* Enhanced Users Table */}
      <Card className="shadow-sm">
        <Table
          dataSource={filteredPayload}
          columns={enhancedColumns}
          rowSelection={{
            type: "checkbox",
            ...rowSelection,
          }}
          showSorterTooltip={false}
          loading={isLoading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} items`,
            size: "default",
          }}
          scroll={{ x: 800 }}
          className="ant-table-striped"
          rowClassName={(record, index) =>
            index % 2 === 0 ? "table-row-light" : "table-row-dark"
          }
        />
      </Card>

      {/* Enhanced User Modal */}
      <Modal
        title={
          <div className="flex items-center gap-3">
            <Avatar icon={<UserAddOutlined />} className="bg-blue-500" />
            <span className="text-lg font-semibold">
              {editingUser ? "Edit User" : "Add New User"}
            </span>
          </div>
        }
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        width={700}
        className="user-modal"
      >
        <Divider />
        <Form
          form={form}
          layout="vertical"
          onFinish={editingUser ? handleUpdateUser : handleCreateUser}
          className="space-y-4"
        >
          <Row gutter={[16, 0]}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="fullName"
                label={
                  <span className="flex items-center gap-2">
                    <UserOutlined className="text-blue-500" />
                    Full Name
                  </span>
                }
                rules={[{ required: true, message: "Please input full name!" }]}
              >
                <Input placeholder="Enter full name" size="large" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="email"
                label={
                  <span className="flex items-center gap-2">
                    <MailOutlined className="text-green-500" />
                    Email Address
                  </span>
                }
                rules={[
                  { required: true, message: "Please input email!" },
                  { type: "email", message: "Please enter a valid email!" },
                ]}
              >
                <Input placeholder="Enter email address" size="large" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={[16, 0]}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="phone"
                label={
                  <span className="flex items-center gap-2">
                    <PhoneOutlined className="text-orange-500" />
                    Phone Number
                  </span>
                }
                rules={[
                  { required: true, message: "Please input phone number!" },
                ]}
              >
                <Input placeholder="Enter phone number" size="large" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="nid"
                label={
                  <span className="flex items-center gap-2">
                    <IdcardOutlined className="text-purple-500" />
                    National ID
                  </span>
                }
                rules={[
                  { required: true, message: "Please input national ID!" },
                ]}
              >
                <Input placeholder="Enter national ID" size="large" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={[16, 0]}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="role"
                label={
                  <span className="flex items-center gap-2">
                    <TeamOutlined className="text-indigo-500" />
                    User Role
                  </span>
                }
                rules={[{ required: true, message: "Please select role!" }]}
              >
                <Select
                  placeholder="Select user role"
                  size="large"
                  dropdownStyle={{ zIndex: 1060 }}
                >
                  <Select.Option value="ADMIN">
                    <div className="flex items-center gap-2">
                      <Avatar size="small" className="bg-purple-500">
                        A
                      </Avatar>
                      Admin
                    </div>
                  </Select.Option>
                  <Select.Option value="HOSPITAL">
                    <div className="flex items-center gap-2">
                      <Avatar size="small" className="bg-green-500">
                        H
                      </Avatar>
                      Hospital
                    </div>
                  </Select.Option>
                  <Select.Option value="DRIVER">
                    <div className="flex items-center gap-2">
                      <Avatar size="small" className="bg-blue-500">
                        D
                      </Avatar>
                      Driver
                    </div>
                  </Select.Option>
                  <Select.Option value="PASSENGER">
                    <div className="flex items-center gap-2">
                      <Avatar size="small" className="bg-orange-500">
                        P
                      </Avatar>
                      Passenger
                    </div>
                  </Select.Option>
                </Select>
              </Form.Item>
            </Col>
            {!editingUser && (
              <Col xs={24} sm={12}>
                <Form.Item
                  name="password"
                  label={
                    <span className="flex items-center gap-2">
                      <EditOutlined className="text-red-500" />
                      Password
                    </span>
                  }
                  rules={[
                    { required: true, message: "Please input password!" },
                    {
                      min: 6,
                      message: "Password must be at least 6 characters!",
                    },
                  ]}
                >
                  <Input.Password placeholder="Enter password" size="large" />
                </Form.Item>
              </Col>
            )}
          </Row>

          <Divider />

          <Form.Item className="mb-0">
            <Flex justify="end" gap={12}>
              <Button onClick={handleCancel} size="large">
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={isLoading}
                size="large"
                className="bg-blue-600 hover:bg-blue-700"
              >
                {editingUser ? "Update User" : "Create User"}
              </Button>
            </Flex>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
