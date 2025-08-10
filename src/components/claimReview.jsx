import {
  CheckCircleOutlined,
  DownloadOutlined,
  EyeOutlined,
  FileOutlined,
  LoadingOutlined,
  SmileOutlined,
} from "@ant-design/icons";
import {
  Button,
  Collapse,
  Form,
  Input,
  List,
  message,
  Modal,
  Radio,
  Rate,
  Steps
} from "antd";
import moment from "moment";
import { useContext, useEffect, useState } from "react";
import { AppContext } from "../appProvider";
import { API_ENDPOINTS } from "../config/api";
import { fileService } from "../services/fileService";

const { TextArea } = Input;
export default function ClaimReview({ claim }) {
  const { postData, fetchData } = useContext(AppContext);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [claimDetails, setClaimDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form] = Form.useForm();
  const [claimFiles, setClaimFiles] = useState([]);
  const [previewFile, setPreviewFile] = useState(null);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);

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

  // Load claim files
  const loadClaimFiles = async (claimId) => {
    try {
      const files = await fileService.getFilesByClaimId(claimId);
      // Process files to ensure proper structure
      const processedFiles = files.map((file) => ({
        id: file.id,
        originalFileName: file.originalFileName, // Use real filename from backend
        fileName: file.fileName,
        fileSize: file.fileSize,
        fileType: file.fileType,
        category: file.category,
        uploadedAt: file.uploadedAt,
        filePath: file.filePath,
        uploadedBy: file.uploadedBy,
      }));
      setClaimFiles(processedFiles);
    } catch (error) {
      console.error("Error loading claim files:", error);
      setClaimFiles([]);
    }
  };

  // Handle file preview
  const handleFilePreview = (file) => {
    setPreviewFile(file);
    setIsPreviewVisible(true);
  };

    // Handle file download using filename-based approach
    const handleFileDownload = async (file) => {
      if (!file || !file.fileName) {
        message.error("Invalid file data - missing filename");
        return;
      }
  
      try {
        await fileService.downloadFile(file.id, file.fileName);
        message.success(`Downloaded ${file.originalFileName || file.fileName}`);
      } catch (error) {
        console.error("Error downloading file:", error);
        message.error("Failed to download file");
      }
    };
  

  // Check if file can be previewed
  const canPreview = (fileType) => {
    const previewableTypes = [
      "pdf",
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/gif",
      "text/plain",
    ];
    return previewableTypes.some((type) =>
      fileType?.toLowerCase().includes(type)
    );
  };

  // Fetch detailed claim data when component mounts
  useEffect(() => {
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
            // Load files after getting claim details
            await loadClaimFiles(claimId);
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
              <div className="p-3 bg-slate-50">
                {claimFiles.filter((f) => f.category === "evidence").length >
                0 ? (
                  <List
                    size="small"
                    dataSource={claimFiles.filter(
                      (f) => f.category === "evidence"
                    )}
                    renderItem={(file) => (
                      <List.Item
                        actions={[
                          <Button
                            type="text"
                            size="small"
                            icon={<DownloadOutlined />}
                            onClick={() => handleFileDownload(file)}
                            title={
                              file.filePath?.startsWith("legacy/")
                                ? "Legacy file - download not available"
                                : "Download"
                            }
                            disabled={file.filePath?.startsWith("legacy/")}
                          >
                            Download
                          </Button>
                        ].filter(Boolean)}
                      >
                        <List.Item.Meta
                          avatar={<FileOutlined />}
                          title={
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                              }}
                            >
                              {file.originalFileName}
                              {file.filePath?.startsWith("legacy/") && (
                                <span
                                  style={{
                                    fontSize: "10px",
                                    backgroundColor: "#faad14",
                                    color: "white",
                                    padding: "2px 6px",
                                    borderRadius: "4px",
                                    fontWeight: "bold",
                                  }}
                                >
                                  LEGACY
                                </span>
                              )}
                            </div>
                          }
                          description={
                            file.filePath?.startsWith("legacy/")
                              ? "Legacy file from old system • Download not available"
                              : `${fileService.formatFileSize(
                                  file.fileSize
                                )} • ${new Date(
                                  file.uploadedAt
                                ).toLocaleDateString()} • ${file.fileType}`
                          }
                        />
                      </List.Item>
                    )}
                  />
                ) : (
                  <div className="text-gray-500 italic text-center py-4">
                    No evidence files provided
                  </div>
                )}
              </div>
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
              <div className="p-3 bg-slate-50">
                {claimFiles.filter((f) => f.category === "resolution").length >
                0 ? (
                  <List
                    size="small"
                    dataSource={claimFiles.filter(
                      (f) => f.category === "resolution"
                    )}
                    renderItem={(file) => (
                      <List.Item
                        actions={[
                          <Button
                            type="text"
                            size="small"
                            icon={<DownloadOutlined />}
                            onClick={() => handleFileDownload(file)}
                            title={
                              file.filePath?.startsWith("legacy/")
                                ? "Legacy file - download not available"
                                : "Download"
                            }
                            disabled={file.filePath?.startsWith("legacy/")}
                          >
                            Download
                          </Button>,
                        ].filter(Boolean)}
                      >
                        <List.Item.Meta
                          avatar={<FileOutlined style={{ color: "#52c41a" }} />}
                          title={file.originalFileName}
                          description={`${fileService.formatFileSize(
                            file.fileSize
                          )} • ${new Date(
                            file.uploadedAt
                          ).toLocaleDateString()} • ${file.fileType}`}
                        />
                      </List.Item>
                    )}
                  />
                ) : (
                  <div className="text-gray-500 italic text-center py-4">
                    {item.status === "APPROVED" || item.status === "REJECTED"
                      ? "No resolution files available yet"
                      : "Resolution files will appear here once the claim is processed"}
                  </div>
                )}
              </div>
            ),
          },
        ]}
      />

      {/* Hospital Documents Section */}
      {claimFiles.filter((f) => f.category === "hospital_document").length >
        0 && (
        <Collapse
          size="small"
          expandIconPosition="end"
          items={[
            {
              key: "1",
              label: "Hospital documents",
              children: (
                <div className="p-3 bg-slate-50">
                  <List
                    size="small"
                    dataSource={claimFiles.filter(
                      (f) => f.category === "hospital_document"
                    )}
                    renderItem={(file) => (
                      <List.Item
                        actions={[
                          canPreview(file.fileType) &&
                            !file.filePath?.startsWith("legacy/") && (
                              <Button
                                type="text"
                                size="small"
                                icon={<EyeOutlined />}
                                onClick={() => handleFilePreview(file)}
                                title="Preview"
                              >
                                Preview
                              </Button>
                            ),
                          <Button
                            type="text"
                            size="small"
                            icon={<DownloadOutlined />}
                            onClick={() => handleFileDownload(file)}
                            title={
                              file.filePath?.startsWith("legacy/")
                                ? "Legacy file - download not available"
                                : "Download"
                            }
                            disabled={file.filePath?.startsWith("legacy/")}
                          >
                            Download
                          </Button>,
                        ].filter(Boolean)}
                      >
                        <List.Item.Meta
                          avatar={<FileOutlined style={{ color: "#1890ff" }} />}
                          title={file.originalFileName}
                          description={`${fileService.formatFileSize(
                            file.fileSize
                          )} • ${new Date(
                            file.uploadedAt
                          ).toLocaleDateString()} • ${file.fileType}`}
                        />
                      </List.Item>
                    )}
                  />
                </div>
              ),
            },
          ]}
        />
      )}

      <div className="sticky bottom-0 bg-white border-t mt-6 p-4 -mx-4 -mb-6">
        <div className="flex gap-2 justify-end">
          <Button onClick={showModal} type="primary" size="small">
            Send Feedback
          </Button>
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

      {/* File Preview Modal */}
      <Modal
        title={`Preview: ${previewFile?.originalFileName || "File"}`}
        open={isPreviewVisible}
        onCancel={() => setIsPreviewVisible(false)}
        footer={[
          <Button
            key="download"
            icon={<DownloadOutlined />}
            onClick={() => handleFileDownload(previewFile)}
          >
            Download
          </Button>,
          <Button key="close" onClick={() => setIsPreviewVisible(false)}>
            Close
          </Button>,
        ]}
        width={800}
        bodyStyle={{ padding: 0 }}
      >
        {previewFile && (
          <div style={{ height: "600px", width: "100%" }}>
            {previewFile.fileType?.includes("image") ? (
              <img
                src={fileService.getFilePreviewUrl(previewFile.fileName)}
                alt={previewFile.originalFileName}
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            ) : (
              <iframe
                src={fileService.getFilePreviewUrl(previewFile.fileName)}
                title={previewFile.originalFileName}
                style={{ width: "100%", height: "100%", border: "none" }}
              />
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
