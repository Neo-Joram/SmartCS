import {
  ExportOutlined,
  UserDeleteOutlined,
  UserAddOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import {
  Button,
  Divider,
  Flex,
  Table,
  Modal,
  Form,
  Input,
  message,
  Popconfirm,
  Space,
  Tag,
} from "antd";
import { useContext, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { AppContext } from "../../appProvider";
import { API_ENDPOINTS } from "../../config/api";

export default function Drivers() {
  const { showDrawer } = useOutletContext();
  const { fetchData, postData, putData, deleteData, isLoading } =
    useContext(AppContext);
  const [selectedRows, setSelectedRows] = useState([]);
  const [payload, setPayload] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);
  const [form] = Form.useForm();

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

  const driversWithKeys = payload.map((driver) => ({
    ...driver,
    key: driver.id,
  }));

  async function fetchDrivers() {
    try {
      const data = await fetchData(API_ENDPOINTS.USERS);
      if (!data) return;

      setPayload(
        data
          .filter((element) => element.role === "DRIVER")
          .map((element) => ({
            ...element,
            key: element.id,
          }))
      );
    } catch (error) {
      message.error("Failed to fetch drivers");
    }
  }

  const handleCreateDriver = async (values) => {
    try {
      const response = await postData(API_ENDPOINTS.USERS, {
        ...values,
        role: "DRIVER",
      });
      if (response?.status === "OK") {
        message.success("Driver created successfully");
        setIsModalVisible(false);
        form.resetFields();
        fetchDrivers();
      } else {
        message.error(response?.message || "Failed to create driver");
      }
    } catch (error) {
      message.error("Failed to create driver");
    }
  };

  const handleUpdateDriver = async (values) => {
    try {
      const response = await putData(
        `${API_ENDPOINTS.USERS}/${editingDriver.id}`,
        values
      );
      if (response?.status === "OK") {
        message.success("Driver updated successfully");
        setIsModalVisible(false);
        setEditingDriver(null);
        form.resetFields();
        fetchDrivers();
      } else {
        message.error(response?.message || "Failed to update driver");
      }
    } catch (error) {
      message.error("Failed to update driver");
    }
  };

  const handleDeleteDriver = async (driverId) => {
    try {
      const response = await deleteData(`${API_ENDPOINTS.USERS}/${driverId}`);
      if (response?.status === "OK") {
        message.success("Driver deleted successfully");
        fetchDrivers();
      } else {
        message.error(response?.message || "Failed to delete driver");
      }
    } catch (error) {
      message.error("Failed to delete driver");
    }
  };

  const handleBulkDelete = async () => {
    try {
      const deletePromises = selectedRows.map((driver) =>
        deleteData(`${API_ENDPOINTS.USERS}/${driver.id}`)
      );
      await Promise.all(deletePromises);
      message.success(`${selectedRows.length} drivers deleted successfully`);
      setSelectedRows([]);
      fetchDrivers();
    } catch (error) {
      message.error("Failed to delete drivers");
    }
  };

  const showModal = (driver = null) => {
    setEditingDriver(driver);
    setIsModalVisible(true);
    if (driver) {
      form.setFieldsValue(driver);
    } else {
      form.resetFields();
    }
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingDriver(null);
    form.resetFields();
  };

  useEffect(() => {
    fetchDrivers();
    //eslint-disable-next-line
  }, []);

  // Enhanced columns with actions
  const enhancedColumns = [
    {
      title: "Name",
      dataIndex: "fullName",
      key: "fullName",
      sorter: (a, b) => a.fullName?.localeCompare(b.fullName),
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Phone",
      dataIndex: "phone",
      key: "phone",
    },
    {
      title: "NID",
      dataIndex: "nid",
      key: "nid",
    },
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
            onClick={() => showModal(record)}
            title="View"
          />
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => showModal(record)}
            title="Edit"
          />
          <Popconfirm
            title="Are you sure you want to delete this driver?"
            onConfirm={() => handleDeleteDriver(record.id)}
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
    <div className="flex flex-col gap-4">
      <div className="text-left sticky top-0 bg-white z-10 pb-4">
        <Flex justify="space-between" align="center">
          <span className="text-2xl font-semibold">Registered drivers</span>
          <Button
            type="primary"
            icon={<UserAddOutlined />}
            onClick={() => showModal()}
          >
            Add Driver
          </Button>
        </Flex>
      </div>
      <Flex
        justify="space-between"
        align="center"
        className="border-t sticky top-[71px] bg-white z-10"
      >
        <Flex className="" align="center">
          <Popconfirm
            title="Are you sure you want to delete selected drivers?"
            onConfirm={handleBulkDelete}
            disabled={selectedRows.length === 0}
          >
            <Button
              icon={<UserDeleteOutlined />}
              type="text"
              className="py-5 rounded-none"
              disabled={selectedRows.length === 0}
              danger
            >
              Delete Selected
            </Button>
          </Popconfirm>
          <Divider type="vertical" className="border h-4 bg-black/30" />
          <Button
            icon={<ExportOutlined />}
            type="text"
            className="py-5 rounded-none"
            onClick={() => showDrawer("export", { items: driversWithKeys })}
          >
            Export Drivers
          </Button>
        </Flex>

        <span>{selectedRows.length} selected</span>
      </Flex>

      <Table
        dataSource={driversWithKeys}
        columns={enhancedColumns}
        rowSelection={{
          type: "checkbox",
          ...rowSelection,
        }}
        loading={isLoading}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} items`,
        }}
      />

      {/* Driver Modal */}
      <Modal
        title={editingDriver ? "Edit Driver" : "Add Driver"}
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={editingDriver ? handleUpdateDriver : handleCreateDriver}
        >
          <Form.Item
            name="fullName"
            label="Full Name"
            rules={[{ required: true, message: "Please input full name!" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: "Please input email!" },
              { type: "email", message: "Please enter a valid email!" },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="phone"
            label="Phone"
            rules={[{ required: true, message: "Please input phone number!" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="nid"
            label="National ID"
            rules={[{ required: true, message: "Please input national ID!" }]}
          >
            <Input />
          </Form.Item>
          {!editingDriver && (
            <Form.Item
              name="password"
              label="Password"
              rules={[{ required: true, message: "Please input password!" }]}
            >
              <Input.Password />
            </Form.Item>
          )}
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={isLoading}>
                {editingDriver ? "Update" : "Create"}
              </Button>
              <Button onClick={handleCancel}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
