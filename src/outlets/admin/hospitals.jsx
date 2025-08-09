import {
  ExportOutlined,
  UserAddOutlined,
  UserDeleteOutlined,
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
import { hospitalColumns } from "../../assets/dummy";
import { API_ENDPOINTS } from "../../config/api";

export default function Hospitals() {
  const { fetchData, postData, putData, deleteData, isLoading } =
    useContext(AppContext);
  const { showDrawer } = useOutletContext();
  const [selectedRows, setSelectedRows] = useState([]);
  const [payload, setPayload] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingHospital, setEditingHospital] = useState(null);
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

  const hospitalDataWithKey = payload.map((hospital) => ({
    ...hospital,
    key: hospital.id,
  }));

  async function fetchHospitals() {
    try {
      const data = await fetchData(API_ENDPOINTS.USERS);

      // Handle different response formats and null responses
      const usersArray = Array.isArray(data)
        ? data
        : data?.data && Array.isArray(data.data)
        ? data.data
        : [];

      const hospitals = usersArray
        .filter((element) => element.role === "HOSPITAL")
        .map((element) => ({
          ...element,
          key: element.id,
        }));

      setPayload(hospitals);
    } catch (error) {
      console.error("Error fetching hospitals:", error);
      message.error("Failed to fetch hospitals");
      setPayload([]);
    }
  }

  const handleCreateHospital = async (values) => {
    try {
      const response = await postData(API_ENDPOINTS.USERS, {
        ...values,
        role: "HOSPITAL",
      });
      if (response?.status === "OK") {
        message.success("Hospital created successfully");
        setIsModalVisible(false);
        form.resetFields();
        fetchHospitals();
      } else {
        message.error(response?.message || "Failed to create hospital");
      }
    } catch (error) {
      message.error("Failed to create hospital");
    }
  };

  const handleUpdateHospital = async (values) => {
    try {
      const response = await putData(
        `${API_ENDPOINTS.USERS}/${editingHospital.id}`,
        values
      );
      if (response?.status === "OK") {
        message.success("Hospital updated successfully");
        setIsModalVisible(false);
        setEditingHospital(null);
        form.resetFields();
        fetchHospitals();
      } else {
        message.error(response?.message || "Failed to update hospital");
      }
    } catch (error) {
      message.error("Failed to update hospital");
    }
  };

  const handleDeleteHospital = async (hospitalId) => {
    try {
      const response = await deleteData(`${API_ENDPOINTS.USERS}/${hospitalId}`);
      if (response?.status === "OK") {
        message.success("Hospital deleted successfully");
        fetchHospitals();
      } else {
        message.error(response?.message || "Failed to delete hospital");
      }
    } catch (error) {
      message.error("Failed to delete hospital");
    }
  };

  const handleBulkDelete = async () => {
    try {
      const deletePromises = selectedRows.map((hospital) =>
        deleteData(`${API_ENDPOINTS.USERS}/${hospital.id}`)
      );
      await Promise.all(deletePromises);
      message.success(`${selectedRows.length} hospitals deleted successfully`);
      setSelectedRows([]);
      fetchHospitals();
    } catch (error) {
      message.error("Failed to delete hospitals");
    }
  };

  const showModal = (hospital = null, isViewOnly = false) => {
    setEditingHospital(hospital);
    setIsModalVisible(true);
    if (hospital) {
      form.setFieldsValue(hospital);
    } else {
      form.resetFields();
    }
  };

  const viewHospital = (hospital) => {
    showModal(hospital, true);
  };

  const editHospital = (hospital) => {
    showModal(hospital, false);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingHospital(null);
    form.resetFields();
  };

  useEffect(() => {
    fetchHospitals();
    //eslint-disable-next-line
  }, []);

  // Enhanced columns with actions
  const enhancedColumns = [
    ...hospitalColumns,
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
            onClick={() => viewHospital(record)}
            title="View"
          />
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => editHospital(record)}
            title="Edit"
          />
          <Popconfirm
            title="Are you sure you want to delete this hospital?"
            onConfirm={() => handleDeleteHospital(record.id)}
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
          <span className="text-2xl font-semibold">Registered hospitals</span>
          <Button
            type="primary"
            icon={<UserAddOutlined />}
            onClick={() => showModal()}
          >
            Add Hospital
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
            title="Are you sure you want to delete selected hospitals?"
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
        </Flex>
        <Flex className="" align="center">
          <span>{selectedRows.length} selected</span>
          <Divider type="vertical" className="border h-4 bg-black/30" />
          <Button
            icon={<ExportOutlined />}
            type="text"
            className="py-5 rounded-none"
            onClick={() =>
              showDrawer("export", {
                items: hospitalDataWithKey,
                dataType: "hospitals",
              })
            }
          >
            Export Hospitals
          </Button>
        </Flex>
      </Flex>

      <Table
        dataSource={hospitalDataWithKey}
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
        }}
      />

      {/* Hospital Modal */}
      <Modal
        title={editingHospital ? "Edit Hospital" : "Add Hospital"}
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={
            editingHospital ? handleUpdateHospital : handleCreateHospital
          }
        >
          <Form.Item
            name="fullName"
            label="Hospital Name"
            rules={[{ required: true, message: "Please input hospital name!" }]}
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
            label="Registration Number"
            rules={[
              { required: true, message: "Please input registration number!" },
            ]}
          >
            <Input />
          </Form.Item>
          {!editingHospital && (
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
                {editingHospital ? "Update" : "Create"}
              </Button>
              <Button onClick={handleCancel}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
