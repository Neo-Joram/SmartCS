import {
  CheckCircleOutlined,
  LoadingOutlined,
  SmileOutlined,
} from "@ant-design/icons";
import {
  Button,
  Collapse,
  Form,
  Input,
  message,
  Modal,
  Radio,
  Rate,
  Steps,
} from "antd";
import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { AppContext } from "../appProvider";
import { API_ENDPOINTS } from "../config/api";

const { TextArea } = Input;
export default function ClaimReview({ claim }) {
  const { postData } = useContext(AppContext);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  // Handle case where no claim is passed or claim is null
  const item = claim?.item || {
    id: "sample-123",
    type: "SERVICE_ISSUE",
    title: "Bus breakdown during journey",
    status: "PENDING",
    location: "Kigali-Musanze Route",
    description:
      "Bus broke down halfway through the journey, causing significant delay and inconvenience to passengers.",
    createdAt: new Date().toISOString(),
    evidences: ["evidence1.jpg", "evidence2.pdf", "witness_statement.doc"],
    resolveFiles: ["resolution_report.pdf", "compensation_details.doc"],
  };

  const date = new Date(item?.createdAt);

  const formattedDate = `On ${String(date.getDate()).padStart(2, "0")}/${String(
    date.getMonth() + 1
  ).padStart(2, "0")}/${date.getFullYear()} at ${date.toLocaleTimeString(
    "en-US",
    {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }
  )}`;
  const showModal = () => {
    setIsModalOpen(true);
  };

  async function sendFeedback(values) {
    const response = await postData(API_ENDPOINTS.FEEDBACKS, {
      ...values,
      claim: { id: item.id },
    });
    message.success(response.msg);
    form.resetFields();
  }

  const handleOk = () => {
    form.submit();
    setIsModalOpen(false);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };
  return (
    <div className="flex flex-col gap-4 text-left mb-6">
      <span className="text-xl font-semibold">Claim request</span>
      <span>{item.type} - #82938478299</span>
      <span>Created by Me - {formattedDate}</span>
      <span>Location: {item.location}</span>
      <Steps
        direction="vertical"
        className="text-xs"
        items={[
          {
            title: "Submitted",
            status: "finish",
            icon: <CheckCircleOutlined className="text-sm" />,
            description: "this is a description",
          },
          {
            title: "Pending",
            status: "process",
            icon: <LoadingOutlined className="text-sm" />,
            description: "This claim is being worked on.",
          },
          {
            title: "Resolved",
            status:
              item.status === "APPROVED"
                ? "finish"
                : item.status === "REJECTED"
                ? "error"
                : "wait",
            icon: <SmileOutlined className="text-sm" />,
            description: "The claim was resolved. Check the decision.",
          },
        ]}
      />
      <span className="text-lg font-semibold">Claim request details</span>
      <span>Claim Id: #82938478299</span>
      <span className="hidden">Phone: +000 110000000</span>
      <span className="hidden">Email: neojoram@example.com</span>
      <span className="text-gray-600 text-justify">
        Description: {item?.description}
      </span>
      <Collapse
        size="small"
        expandIconPosition="end"
        items={[
          {
            key: "1",
            label: "Claim evidences",
            children: (
              <ul className="p-3 bg-slate-50 space-y-3">
                {item.evidences && item.evidences.length > 0 ? (
                  item.evidences.map((evidence, index) => (
                    <li key={index}>
                      <Link to={"#evidence"} target="_blank" variant="link">
                        {evidence}
                      </Link>
                    </li>
                  ))
                ) : (
                  <li className="text-gray-500 italic">
                    No evidences provided
                  </li>
                )}
              </ul>
            ),
          },
        ]}
      />
      <Collapse
        size="small"
        expandIconPosition="end"
        items={[
          {
            key: "1",
            label: "Resolution files",
            children: (
              <ul className="p-3 bg-slate-50 space-y-3">
                {item.resolveFiles && item.resolveFiles.length > 0 ? (
                  item.resolveFiles.map((resolveFile, index) => (
                    <li key={index}>
                      <Link to={"#resolveFile"} target="_blank" variant="link">
                        {resolveFile}
                      </Link>
                    </li>
                  ))
                ) : (
                  <li className="text-gray-500 italic">
                    No resolution files available
                  </li>
                )}
              </ul>
            ),
          },
        ]}
      />

      <div className="absolute bottom-0 left-0 px-6 py-2 w-full">
        <Button onClick={showModal}>Send feedback</Button>
      </div>

      <Modal
        title="Send us feedback"
        open={isModalOpen}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <span>
          Lorem ipsum, dolor sit amet consectetur adipisicing elit. Deserunt,
          nesciunt expedita! Id possimus cum corporis provident pariatur
          accusantium, omnis commodi
        </span>
        <Form
          form={form}
          layout="vertical"
          requiredMark="optional"
          onFinish={sendFeedback}
          className="pt-3 pb-2"
        >
          <Form.Item
            name="rating"
            rules={[
              {
                required: true,
                message: "Please type the claim title!",
              },
            ]}
            className="mb-1"
          >
            <Rate />
          </Form.Item>
          <Form.Item label="Resolved" name="resolved" required>
            <Radio.Group>
              <Radio value="true">Yes</Radio>
              <Radio value="false">No</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item name="comment" required={false}>
            <TextArea
              placeholder="Your feedback verbatim"
              autoSize={{
                minRows: 2,
                maxRows: 3,
              }}
              showCount
              maxLength={100}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
