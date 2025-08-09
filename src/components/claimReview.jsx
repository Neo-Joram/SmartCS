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
import moment from "moment";
import { Link } from "react-router-dom";
import { AppContext } from "../appProvider";
import { API_ENDPOINTS } from "../config/api";

const { TextArea } = Input;
export default function ClaimReview({ claim }) {
  const { postData, fetchData } = useContext(AppContext);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [claimDetails, setClaimDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form] = Form.useForm();

  // Get real claim data or fallback to passed item
  const item = claimDetails ||
    claim?.item ||
    claim || {
      id: "N/A",
      type: "SERVICE_ISSUE",
      title: "No claim selected",
      status: "PENDING",
      location: "Location not specified",
      description: "No description available",
      createdAt: new Date().toISOString(),
      evidences: [],
      resolveFiles: [],
    };

  // Fetch detailed claim data when component mounts
  React.useEffect(() => {
    const fetchClaimDetails = async () => {
      const claimId = claim?.item?.id || claim?.id;
      if (claimId) {
        try {
          setLoading(true);
          const response = await fetchData(
            `${API_ENDPOINTS.CLAIMS}/${claimId}`
          );
          if (response) {
            setClaimDetails(response);
          }
        } catch (error) {
          console.error("Failed to fetch claim details:", error);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };

    fetchClaimDetails();
  }, [claim, fetchData]);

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
  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <LoadingOutlined className="text-2xl" />
        <span className="ml-2">Loading claim details...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 text-left mb-6">
      <span className="text-xl font-semibold">Claim Details</span>
      <div
        className={`p-3 rounded-lg border-l-4 ${
          item.status === "APPROVED"
            ? "bg-green-50 border-green-400"
            : item.status === "REJECTED"
            ? "bg-red-50 border-red-400"
            : "bg-blue-50 border-blue-400"
        }`}
      >
        <div className="flex justify-between items-start">
          <div>
            <p
              className={`font-semibold ${
                item.status === "APPROVED"
                  ? "text-green-800"
                  : item.status === "REJECTED"
                  ? "text-red-800"
                  : "text-blue-800"
              }`}
            >
              {item.type || "Service Issue"}
            </p>
            <p
              className={`text-sm ${
                item.status === "APPROVED"
                  ? "text-green-600"
                  : item.status === "REJECTED"
                  ? "text-red-600"
                  : "text-blue-600"
              }`}
            >
              Claim ID: #{item.id}
            </p>
          </div>
          <div
            className={`px-2 py-1 rounded text-xs font-semibold ${
              item.status === "APPROVED"
                ? "bg-green-100 text-green-800"
                : item.status === "REJECTED"
                ? "bg-red-100 text-red-800"
                : item.status === "PENDING"
                ? "bg-orange-100 text-orange-800"
                : "bg-gray-100 text-gray-800"
            }`}
          >
            {item.status}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-2 text-sm">
        <div>
          <span className="font-semibold">Created:</span> {formattedDate}
        </div>
        <div>
          <span className="font-semibold">Location:</span>{" "}
          {item.location || "Not specified"}
        </div>
        <div>
          <span className="font-semibold">Status:</span>{" "}
          <span
            className={`font-bold ${
              item.status === "APPROVED"
                ? "text-green-600"
                : item.status === "REJECTED"
                ? "text-red-600"
                : "text-orange-600"
            }`}
          >
            {item.status}
          </span>
        </div>
        <div>
          <span className="font-semibold">Title:</span> {item.title}
        </div>
      </div>
      <Steps
        direction="vertical"
        className="text-xs"
        current={
          item.status === "SUBMITTED"
            ? 0
            : item.status === "PENDING"
            ? 1
            : item.status === "IN_REVIEW" || item.status === "UNDER_REVIEW"
            ? 2
            : item.status === "APPROVED" || item.status === "REJECTED"
            ? 3
            : 1
        }
        items={[
          {
            title: "Claim Submitted",
            status: "finish",
            icon: <CheckCircleOutlined className="text-sm" />,
            description: item.createdAt
              ? `Submitted on ${moment(item.createdAt).format(
                  "MMM DD, YYYY at HH:mm"
                )}`
              : "Claim has been successfully submitted to the system",
          },
          {
            title: item.status === "PENDING" ? "Under Review" : "Processing",
            status:
              item.status === "PENDING" ||
              item.status === "IN_REVIEW" ||
              item.status === "UNDER_REVIEW"
                ? "process"
                : item.status === "APPROVED" || item.status === "REJECTED"
                ? "finish"
                : "wait",
            icon: <LoadingOutlined className="text-sm" />,
            description:
              item.status === "PENDING"
                ? "Your claim is waiting for admin review"
                : item.status === "IN_REVIEW" || item.status === "UNDER_REVIEW"
                ? "Claim is currently being reviewed by our team"
                : item.reviewedAt
                ? `Reviewed on ${moment(item.reviewedAt).format(
                    "MMM DD, YYYY at HH:mm"
                  )}`
                : "Claim will be reviewed shortly",
          },
          {
            title:
              item.status === "APPROVED"
                ? "Approved & Resolved"
                : item.status === "REJECTED"
                ? "Claim Rejected"
                : "Final Decision",
            status:
              item.status === "APPROVED"
                ? "finish"
                : item.status === "REJECTED"
                ? "error"
                : "wait",
            icon:
              item.status === "APPROVED" ? (
                <CheckCircleOutlined className="text-sm text-green-600" />
              ) : item.status === "REJECTED" ? (
                <SmileOutlined className="text-sm text-red-600" />
              ) : (
                <SmileOutlined className="text-sm" />
              ),
            description:
              item.status === "APPROVED"
                ? item.resolvedAt
                  ? `Approved and resolved on ${moment(item.resolvedAt).format(
                      "MMM DD, YYYY at HH:mm"
                    )}`
                  : "Your claim has been approved and compensation will be processed"
                : item.status === "REJECTED"
                ? item.resolvedAt
                  ? `Rejected on ${moment(item.resolvedAt).format(
                      "MMM DD, YYYY at HH:mm"
                    )}`
                  : "Unfortunately, your claim has been rejected. Check resolution files for details"
                : "Awaiting final decision on your claim",
          },
        ]}
      />
      <div className="mt-4">
        <span className="text-lg font-semibold mb-3 block">Description</span>
        <div className="bg-gray-50 p-4 rounded-lg text-gray-700 text-justify">
          {item?.description || "No description provided"}
        </div>
      </div>
      <Collapse
        size="small"
        expandIconPosition="end"
        items={[
          {
            key: "1",
            label: "Claim evidences",
            children: (
              <ul className="p-3 bg-slate-50 space-y-3">
                {item.evidenceFiles && item.evidenceFiles.length > 0 ? (
                  item.evidenceFiles.map((evidence, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <span className="text-blue-500">📎</span>
                      <Link
                        to={evidence.url || "#evidence"}
                        target="_blank"
                        className="text-blue-600 hover:underline"
                      >
                        {evidence.fileName ||
                          evidence.originalName ||
                          `Evidence ${index + 1}`}
                      </Link>
                      <span className="text-xs text-gray-500">
                        (
                        {evidence.fileSize
                          ? `${(evidence.fileSize / 1024).toFixed(1)}KB`
                          : "Size unknown"}
                        )
                      </span>
                    </li>
                  ))
                ) : item.evidences && item.evidences.length > 0 ? (
                  item.evidences.map((evidence, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <span className="text-blue-500">📎</span>
                      <Link
                        to="#evidence"
                        target="_blank"
                        className="text-blue-600 hover:underline"
                      >
                        {evidence}
                      </Link>
                    </li>
                  ))
                ) : (
                  <li className="text-gray-500 italic">
                    No evidence files provided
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
                {item.resolutionFiles && item.resolutionFiles.length > 0 ? (
                  item.resolutionFiles.map((resolveFile, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <span className="text-green-500">📋</span>
                      <Link
                        to={resolveFile.url || "#resolveFile"}
                        target="_blank"
                        className="text-green-600 hover:underline"
                      >
                        {resolveFile.fileName ||
                          resolveFile.originalName ||
                          `Resolution ${index + 1}`}
                      </Link>
                      <span className="text-xs text-gray-500">
                        (
                        {resolveFile.fileSize
                          ? `${(resolveFile.fileSize / 1024).toFixed(1)}KB`
                          : "Size unknown"}
                        )
                      </span>
                    </li>
                  ))
                ) : item.resolveFiles && item.resolveFiles.length > 0 ? (
                  item.resolveFiles.map((resolveFile, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <span className="text-green-500">📋</span>
                      <Link
                        to="#resolveFile"
                        target="_blank"
                        className="text-green-600 hover:underline"
                      >
                        {resolveFile}
                      </Link>
                    </li>
                  ))
                ) : (
                  <li className="text-gray-500 italic">
                    {item.status === "APPROVED" || item.status === "REJECTED"
                      ? "No resolution files available yet"
                      : "Resolution files will appear here once the claim is processed"}
                  </li>
                )}
              </ul>
            ),
          },
        ]}
      />

      <div className="sticky bottom-0 bg-white border-t mt-6 p-4 -mx-4 -mb-6">
        <div className="flex gap-2 justify-end">
          <Button onClick={showModal} type="primary" size="small">
            Send Feedback
          </Button>
          {item.status === "APPROVED" && (
            <Button type="default" size="small">
              View Compensation
            </Button>
          )}
        </div>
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
