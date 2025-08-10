import {
  CheckOutlined,
  CloseOutlined,
  EyeOutlined,
  FileTextOutlined,
  ReloadOutlined,
  DownloadOutlined,
  FileOutlined,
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
  List,
  Upload,
} from "antd";
import moment from "moment";
import { useContext, useEffect, useState } from "react";
import { AppContext } from "../../appProvider";
import { API_ENDPOINTS } from "../../config/api";
import UploadFile from "../../components/uploadFile";
import { fileService } from "../../services/fileService";

const { TextArea } = Input;

export default function Approvals() {
  const { fetchData, putData, isLoading, user } = useContext(AppContext);
  const [claims, setClaims] = useState([]);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isApprovalModalVisible, setIsApprovalModalVisible] = useState(false);
  const [approvalType, setApprovalType] = useState("");
  const [form] = Form.useForm();
  const [hospitalFileList, setHospitalFileList] = useState([]);
  const [claimFiles, setClaimFiles] = useState([]);
  const [previewFile, setPreviewFile] = useState(null);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);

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

      // Get uploaded hospital document file IDs
      const hospitalFileIds = hospitalFileList
        .filter((file) => file.response?.id)
        .map((file) => file.response.id);

      const response = await putData(
        API_ENDPOINTS.CLAIM_BY_ID(selectedClaim.id),
        {
          ...selectedClaim,
          status,
          hospitalNotes: values.notes,
          hospitalDocuments: hospitalFileIds, // Include uploaded hospital documents
          reviewedAt: new Date().toISOString(),
          updatedBy: user, // Include the hospital user who updated the claim
        }
      );

      if (response?.status === "OK") {
        message.success(`Claim ${status.toLowerCase()} successfully`);
        setIsApprovalModalVisible(false);
        setSelectedClaim(null);
        setHospitalFileList([]);
        form.resetFields();
        fetchClaims();
      } else {
        message.error(response?.message || `Failed to ${approvalType} claim`);
      }
    } catch (error) {
      message.error(`Failed to ${approvalType} claim`);
    }
  };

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
      console.error("HospitalApprovals: Error loading claim files:", error);
      setClaimFiles([]);
    }
  };

  // Handle file download using filename-based approach
  const handleFileDownload = async (file) => {
    if (!file || !file.fileName) {
      message.error("Invalid file data - missing filename");
      return;
    }

    try {
      // Use fileName (stored filename) for download
      await fileService.downloadFile(file.id, file.fileName);
      message.success(`Downloaded ${file.originalFileName || file.fileName}`);
    } catch (error) {
      console.error("Error downloading file:", error);
      message.error("Failed to download file");
    }
  };

  // Handle file preview
  const handleFilePreview = (file) => {
    setPreviewFile(file);
    setIsPreviewVisible(true);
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

  const showClaimDetails = (claim) => {
    setSelectedClaim(claim);
    setIsModalVisible(true);
    if (claim.id) {
      loadClaimFiles(claim.id);
    }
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
    setHospitalFileList([]);
    setClaimFiles([]);
    setIsPreviewVisible(false);
    setPreviewFile(null);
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

            {/* Evidence Files Section */}
            <div className="mt-4">
              <h3 className="font-semibold mb-2">Evidence Files</h3>
              {claimFiles.filter((f) => f.category === "evidence").length >
              0 ? (
                <List
                  size="small"
                  bordered
                  dataSource={claimFiles.filter(
                    (f) => f.category === "evidence"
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
                <div className="text-gray-500 italic text-center py-2 border rounded">
                  No evidence files found
                </div>
              )}
            </div>

            {/* Hospital Documents Section */}
            {claimFiles.filter((f) => f.category === "hospital_document")
              .length > 0 && (
              <div className="mt-4">
                <h3 className="font-semibold mb-2">Hospital Documents</h3>
                <List
                  size="small"
                  bordered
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

          {approvalType === "approve" && (
            <Form.Item label="Hospital Documents (Optional)">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                <UploadFile
                  setFileList={setHospitalFileList}
                  claimId={selectedClaim?.id}
                  category="hospital_document"
                  allowedTypes={["pdf", "doc", "docx", "jpg", "jpeg", "png"]}
                  maxSize={10}
                  buttonText="Upload Medical Documents"
                  multiple={true}
                />
                <p className="text-sm text-gray-500 mt-2">
                  Upload medical reports, certificates, or other supporting
                  documents. Supported formats: PDF, DOC, DOCX, JPG, PNG • Max
                  10MB per file
                </p>
              </div>
            </Form.Item>
          )}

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
