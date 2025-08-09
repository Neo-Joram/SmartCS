import {
  ExportOutlined,
  MessageOutlined,
  DeleteOutlined,
  EyeOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Button,
  Flex,
  List,
  Rate,
  Skeleton,
  Popconfirm,
  message,
  Modal,
  Space,
  Tag,
  Divider,
} from "antd";
import React, { useContext, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { AppContext } from "../../appProvider";
import { API_ENDPOINTS } from "../../config/api";
import moment from "moment";

const desc = ["terrible", "bad", "normal", "good", "wonderful"];

export default function Feedbacks() {
  const { showDrawer } = useOutletContext();
  const { fetchData, deleteData, isLoading } = useContext(AppContext);
  const [payload, setPayload] = useState([]);
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  async function fetchFeedbacks() {
    try {
      const data = await fetchData(API_ENDPOINTS.FEEDBACKS);

      // Handle different response formats and null responses
      const feedbacksArray = Array.isArray(data)
        ? data
        : data?.data && Array.isArray(data.data)
        ? data.data
        : [];

      const processedFeedbacks = feedbacksArray.map((element) => ({
        ...element,
        names: `${element.firstName || ""} ${element.lastName || ""}`.trim(),
        key: element.id,
      }));

      setPayload(processedFeedbacks);
    } catch (error) {
      console.error("Error fetching feedbacks:", error);
      message.error("Failed to fetch feedbacks");
      setPayload([]);
    }
  }

  const handleDeleteFeedback = async (feedbackId) => {
    try {
      const response = await deleteData(
        `${API_ENDPOINTS.FEEDBACKS}/${feedbackId}`
      );
      if (response?.status === "OK") {
        message.success("Feedback deleted successfully");
        fetchFeedbacks();
      } else {
        message.error(response?.message || "Failed to delete feedback");
      }
    } catch (error) {
      message.error("Failed to delete feedback");
    }
  };

  const showFeedbackDetails = (feedback) => {
    setSelectedFeedback(feedback);
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setSelectedFeedback(null);
  };

  useEffect(() => {
    fetchFeedbacks();
    //eslint-disable-next-line
  }, []);

  return (
    <div className="flex flex-col">
      <div className="text-left flex flex-col gap-1 sticky top-0 bg-white z-10 pb-4">
        <Flex justify="space-between" align="center">
          <div>
            <span className="text-2xl font-semibold">Review feedbacks</span>
            <div>
              <span>
                Review customer feedback and ratings for the claims system.
              </span>
            </div>
          </div>
          <Button
            icon={<ReloadOutlined />}
            onClick={fetchFeedbacks}
            loading={isLoading}
          >
            Refresh
          </Button>
        </Flex>
      </div>
      <Flex
        justify="space-between"
        align="center"
        className="border-t sticky top-[71px] bg-white z-10"
      >
        <Flex className="" align="center">
          <Button
            icon={<ExportOutlined />}
            type="text"
            className="py-5 rounded-none"
            onClick={() => showDrawer("export", { items: payload })}
          >
            Export Feedbacks
          </Button>
        </Flex>
        <span className="text-gray-500">Total: {payload.length} feedbacks</span>
      </Flex>

      <List
        className="demo-loadmore-list"
        loading={isLoading}
        itemLayout="horizontal"
        dataSource={payload}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} items`,
        }}
        renderItem={(item) => (
          <List.Item
            actions={[
              <Button
                type="text"
                icon={<EyeOutlined />}
                onClick={() => showFeedbackDetails(item)}
                title="View Details"
              />,
              <Popconfirm
                title="Are you sure you want to delete this feedback?"
                onConfirm={() => handleDeleteFeedback(item.id)}
                okText="Yes"
                cancelText="No"
              >
                <Button
                  type="text"
                  icon={<DeleteOutlined />}
                  danger
                  title="Delete"
                />
              </Popconfirm>,
            ]}
          >
            <Skeleton avatar title={false} loading={item.loading} active>
              <List.Item.Meta
                avatar={<Avatar icon={<MessageOutlined />} />}
                title={
                  <div className="flex items-center gap-2">
                    <span>{item.user?.fullName || "Anonymous"}</span>
                    <Tag color="blue">Claim #{item.claim?.id}</Tag>
                  </div>
                }
                description={
                  <div className="text-left">
                    <p>{item?.comment}</p>
                    <small className="text-gray-500">
                      {moment(item.createdAt).format("YYYY-MM-DD HH:mm")}
                    </small>
                  </div>
                }
              />
              <div className="flex flex-col items-end gap-2">
                <Rate tooltips={desc} disabled value={item?.rating} />
                <span className="text-sm text-gray-500">
                  {desc[item?.rating - 1]}
                </span>
              </div>
            </Skeleton>
          </List.Item>
        )}
      />

      {/* Feedback Details Modal */}
      <Modal
        title="Feedback Details"
        open={isModalVisible}
        onCancel={handleCancel}
        footer={[
          <Button key="close" onClick={handleCancel}>
            Close
          </Button>,
          <Popconfirm
            key="delete"
            title="Are you sure you want to delete this feedback?"
            onConfirm={() => {
              handleDeleteFeedback(selectedFeedback?.id);
              handleCancel();
            }}
            okText="Yes"
            cancelText="No"
          >
            <Button danger>Delete Feedback</Button>
          </Popconfirm>,
        ]}
        width={600}
      >
        {selectedFeedback && (
          <div className="space-y-4">
            <div>
              <strong>User:</strong>{" "}
              {selectedFeedback.user?.fullName || "Anonymous"}
            </div>
            <div>
              <strong>Claim ID:</strong> {selectedFeedback.claim?.id}
            </div>
            <div>
              <strong>Rating:</strong>
              <div className="mt-1">
                <Rate disabled value={selectedFeedback.rating} />
                <span className="ml-2">
                  {desc[selectedFeedback.rating - 1]}
                </span>
              </div>
            </div>
            <div>
              <strong>Comment:</strong>
              <p className="mt-1 p-3 bg-gray-50 rounded">
                {selectedFeedback.comment}
              </p>
            </div>
            <div>
              <strong>Submitted:</strong>{" "}
              {moment(selectedFeedback.createdAt).format("YYYY-MM-DD HH:mm:ss")}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
