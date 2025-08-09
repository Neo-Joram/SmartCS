import React, { useContext, useEffect, useState } from "react";
import {
  Card,
  Form,
  Input,
  Rate,
  Button,
  Select,
  message,
  Space,
  Divider,
  List,
  Tag,
} from "antd";
import {
  MessageOutlined,
  StarOutlined,
  SendOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { AppContext } from "../../../appProvider";
import { API_ENDPOINTS } from "../../../config/api";
import moment from "moment";

const { TextArea } = Input;

export default function GiveFeedback() {
  const { user, fetchData, postData, isLoading } = useContext(AppContext);
  const [form] = Form.useForm();
  const [userClaims, setUserClaims] = useState([]);
  const [userFeedbacks, setUserFeedbacks] = useState([]);

  useEffect(() => {
    loadUserClaims();
    loadUserFeedbacks();
  }, [user]);

  const loadUserClaims = async () => {
    try {
      if (!user?.id) return;

      const claims = await fetchData(API_ENDPOINTS.CLAIMS);
      const userClaims =
        claims?.filter((claim) => claim.user?.id === user.id) || [];
      setUserClaims(userClaims);
    } catch (error) {
      console.error("Error loading user claims:", error);
    }
  };

  const loadUserFeedbacks = async () => {
    try {
      if (!user?.id) return;

      const feedbacks = await fetchData(API_ENDPOINTS.FEEDBACKS);
      const userFeedbacks =
        feedbacks?.filter((feedback) => feedback.user?.id === user.id) || [];
      setUserFeedbacks(userFeedbacks);
    } catch (error) {
      console.error("Error loading user feedbacks:", error);
    }
  };

  const handleSubmitFeedback = async (values) => {
    try {
      const response = await postData(API_ENDPOINTS.FEEDBACKS, {
        ...values,
        userId: user.id,
      });

      if (response?.status === "OK") {
        message.success("Feedback submitted successfully!");
        form.resetFields();
        loadUserFeedbacks();
      } else {
        message.error(response?.message || "Failed to submit feedback");
      }
    } catch (error) {
      message.error("Failed to submit feedback");
    }
  };

  const rateDescriptions = ["Terrible", "Bad", "Normal", "Good", "Wonderful"];

  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="text-center">
        <h2 className="text-2xl font-semibold mb-2">Give Feedback</h2>
        <p className="text-gray-600">
          Share your experience with the Smart Claim System to help us improve
          our services
        </p>
      </div>

      {/* Feedback Form */}
      <Card
        title={
          <>
            <MessageOutlined /> Submit New Feedback
          </>
        }
      >
        <Form form={form} layout="vertical" onFinish={handleSubmitFeedback}>
          <Form.Item
            name="claimId"
            label="Related Claim (Optional)"
            help="Select a claim this feedback is related to"
          >
            <Select
              placeholder="Select a claim"
              allowClear
              showSearch
              optionFilterProp="children"
            >
              {userClaims.map((claim) => (
                <Select.Option key={claim.id} value={claim.id}>
                  #{claim.id} - {claim.title}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="rating"
            label="Overall Rating"
            rules={[{ required: true, message: "Please provide a rating!" }]}
          >
            <Rate tooltips={rateDescriptions} />
          </Form.Item>

          <Form.Item
            name="category"
            label="Feedback Category"
            rules={[{ required: true, message: "Please select a category!" }]}
          >
            <Select placeholder="Select feedback category">
              <Select.Option value="SERVICE_QUALITY">
                Service Quality
              </Select.Option>
              <Select.Option value="SYSTEM_USABILITY">
                System Usability
              </Select.Option>
              <Select.Option value="RESPONSE_TIME">Response Time</Select.Option>
              <Select.Option value="CLAIM_PROCESS">Claim Process</Select.Option>
              <Select.Option value="SUPPORT">Customer Support</Select.Option>
              <Select.Option value="SUGGESTION">Suggestion</Select.Option>
              <Select.Option value="OTHER">Other</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="comment"
            label="Your Feedback"
            rules={[
              { required: true, message: "Please provide your feedback!" },
              {
                min: 10,
                message: "Feedback must be at least 10 characters long!",
              },
            ]}
          >
            <TextArea
              rows={6}
              placeholder="Please describe your experience, suggestions, or any issues you encountered..."
              showCount
              maxLength={1000}
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                icon={<SendOutlined />}
                loading={isLoading}
              >
                Submit Feedback
              </Button>
              <Button onClick={() => form.resetFields()}>Clear Form</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      {/* Previous Feedbacks */}
      <Card
        title={
          <div className="flex justify-between items-center">
            <span>
              <StarOutlined /> Your Previous Feedbacks
            </span>
            <Button
              icon={<ReloadOutlined />}
              onClick={loadUserFeedbacks}
              loading={isLoading}
              size="small"
            >
              Refresh
            </Button>
          </div>
        }
      >
        {userFeedbacks.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MessageOutlined className="text-4xl mb-2" />
            <p>You haven't submitted any feedback yet.</p>
          </div>
        ) : (
          <List
            dataSource={userFeedbacks}
            renderItem={(feedback) => (
              <List.Item>
                <List.Item.Meta
                  title={
                    <div className="flex items-center gap-2">
                      <Rate disabled value={feedback.rating} />
                      <span>({rateDescriptions[feedback.rating - 1]})</span>
                      {feedback.category && (
                        <Tag color="blue">
                          {feedback.category.replace("_", " ")}
                        </Tag>
                      )}
                    </div>
                  }
                  description={
                    <div>
                      <p className="mb-2">{feedback.comment}</p>
                      <div className="text-sm text-gray-500">
                        <span>
                          Submitted:{" "}
                          {moment(feedback.createdAt).format(
                            "MMM DD, YYYY HH:mm"
                          )}
                        </span>
                        {feedback.claim && (
                          <span className="ml-4">
                            Related to Claim #{feedback.claim.id}
                          </span>
                        )}
                      </div>
                    </div>
                  }
                />
              </List.Item>
            )}
            pagination={{
              pageSize: 5,
              showSizeChanger: false,
            }}
          />
        )}
      </Card>

      <Divider />

      {/* Feedback Guidelines */}
      <Card title="Feedback Guidelines" size="small">
        <ul className="text-sm text-gray-600 space-y-1">
          <li>
            • Be specific about your experience and provide constructive
            feedback
          </li>
          <li>
            • Include details about what worked well and what could be improved
          </li>
          <li>
            • If reporting an issue, describe the steps that led to the problem
          </li>
          <li>
            • Suggestions for new features or improvements are always welcome
          </li>
          <li>• Please be respectful and professional in your feedback</li>
        </ul>
      </Card>
    </div>
  );
}
