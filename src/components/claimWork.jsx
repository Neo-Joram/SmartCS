import { DownloadOutlined, EyeOutlined, FileOutlined } from "@ant-design/icons";
import {
  Button,
  Collapse,
  Flex,
  Form,
  Input,
  List,
  message,
  Modal,
  Tag,
} from "antd";
import TextArea from "antd/es/input/TextArea";
import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../appProvider";
import { API_ENDPOINTS } from "../config/api";
import { fileService } from "../services/fileService";
import UploadFile from "./uploadFile";

export default function ClaimWork({ claim }) {
  const [internalTitleForm] = Form.useForm();
  const [resolutionForm] = Form.useForm();
  const { putData, fetchHospitalData } = useContext(AppContext);
  const [fileList, setFileList] = useState([]);
  const [existingFiles, setExistingFiles] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitBtnRef = React.useRef(null);

  // Load files from API - real files with proper structure
  const loadExistingFiles = async () => {
    if (!claim?.id) {
      setExistingFiles([]);
      return;
    }

    try {
      const files = await fileService.getFilesByClaimId(claim.id);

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

      setExistingFiles(processedFiles);
    } catch (error) {
      console.error("ClaimWork: Error loading files:", error);
      setExistingFiles([]);
    }
  };

  const [previewFile, setPreviewFile] = useState(null);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);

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

  // Load files when component mounts or claim changes
  useEffect(() => {
    if (claim?.id) {
      loadExistingFiles();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [claim?.id]);

  // Handle internal title save
  const handleInternalTitleSave = async (values) => {
    setIsSubmitting(true);
    try {
      const response = await putData(API_ENDPOINTS.CLAIM_BY_ID(claim?.id), {
        ...values,
        user: { id: "9489d85f-39fa-4477-bbb2-b5f6fa09f3b3" },
      });

      if (response?.status === "OK") {
        message.success("Internal title updated successfully");
        fetchHospitalData();
      } else {
        message.error(response?.msg || "Failed to update internal title");
      }
    } catch (error) {
      message.error("An error occurred while updating");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle claim resolution
  const handleResolve = async (values) => {
    setIsSubmitting(true);
    try {
      const uploadedFiles = fileList
        .filter((file) => file.response?.filename)
        .map((file) => file.response.filename);

      const response = await putData(API_ENDPOINTS.CLAIM_BY_ID(claim?.id), {
        ...values,
        status: "RESOLVED",
        resolveFiles: uploadedFiles,
        user: { id: "9489d85f-39fa-4477-bbb2-b5f6fa09f3b3" },
      });

      if (response?.status === "OK") {
        message.success("Claim resolved successfully");
        fetchHospitalData();
        resolutionForm.resetFields();
        setFileList([]);
      } else {
        message.error(
          response?.msg?.includes("Duplicate entry")
            ? "Duplicate entry found!"
            : response?.msg || "Failed to resolve claim"
        );
      }
    } catch (error) {
      message.error("An error occurred while resolving claim");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isResolved =
    claim?.status === "APPROVED" || claim?.status === "REJECTED";
  const isEmergency = claim?.type === "EMERGENCY_V";

  return (
    <div className="">
      <Flex className="min-h-96">
        <Flex vertical className="w-2/3 border-r pr-2 h-full" gap={10}>
          <Flex
            justify="space-between"
            align="baseline"
            className="border-b pb-2 px-2"
          >
            <span className="text-lg font-semibold">{claim?.title}</span>
            <Flex align="baseline" gap={4}>
              <span className="border-r pr-1 font-semibold">{claim?.type}</span>
              <span className="border-r pr-1 italic">{claim?.status}</span>
              <span className="text-teal-600">Yoramu Niyonzima</span>
            </Flex>
          </Flex>

          {isEmergency && claim?.status === "PENDING" && (
            <div className="bg-yellow-100 border border-yellow-300 text-yellow-700 p-2 mx-2 rounded">
              This emergency claim is{" "}
              <strong>awaiting hospital verification</strong>.
            </div>
          )}

          <Flex vertical className="text-left px-2">
            <span>Original title</span>
            <span className="p-3 w-full text-justify bg-slate-50">
              {claim?.title || "No title provided"}
            </span>
          </Flex>

          <Flex vertical className="text-left px-2">
            <span>Your internal title</span>
            <Flex gap={6}>
              <Form
                form={internalTitleForm}
                requiredMark="optional"
                onFinish={handleInternalTitleSave}
                className="flex items-center justify-between gap-2 w-full"
                initialValues={{
                  internalTitle: claim?.internalTitle || "",
                }}
              >
                <Form.Item
                  name="internalTitle"
                  className="flex-1"
                  rules={[
                    {
                      max: 200,
                      message: "Title must be less than 200 characters",
                    },
                  ]}
                >
                  <Input
                    variant="filled"
                    placeholder="Insert your internal title"
                    disabled={isSubmitting}
                  />
                </Form.Item>
                <Form.Item>
                  <Button
                    htmlType="submit"
                    loading={isSubmitting}
                    disabled={isResolved}
                  >
                    Save
                  </Button>
                </Form.Item>
              </Form>
            </Flex>
          </Flex>

          <Flex vertical className="text-left px-2">
            <span>Claim time and location</span>
            <span className="p-3 w-full text-justify bg-slate-50">
              {claim?.claimDate || "Date not provided"} |{" "}
              {claim?.location || "Location not provided"}
            </span>
          </Flex>

          <Collapse
            size="small"
            defaultActiveKey={["1"]}
            expandIconPosition="end"
            className="text-left m-2"
            items={[
              {
                key: "1",
                label: "Claimer statement",
                children: (
                  <Flex vertical className="text-left px-2">
                    <span className="text-justify">
                      {claim?.description || "No description provided"}
                    </span>
                  </Flex>
                ),
              },
            ]}
          />

          <Collapse
            size="small"
            expandIconPosition="end"
            className="text-left m-2"
            items={[
              {
                key: "1",
                label: "Claim evidences",
                children: (
                  <div className="p-3 bg-slate-50">
                    {existingFiles.filter((f) => f.category === "evidence")
                      .length > 0 ? (
                      <List
                        size="small"
                        dataSource={existingFiles.filter(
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
                      <div className="text-gray-500 italic text-center py-4">
                        No evidence files uploaded
                      </div>
                    )}
                  </div>
                ),
              },
            ]}
          />

          {claim?.type === "EMERGENCY_V" && (
            <Collapse
              size="small"
              expandIconPosition="end"
              className="text-left m-2"
              items={[
                {
                  key: "1",
                  label: "Hospital review",
                  children: (
                    <Flex vertical className="text-left px-2" gap={10}>
                      <Flex className="justify-between border-b pb-1">
                        <span className="text-lg font-semibold">
                          Review title
                        </span>
                        <Tag color="#87d068">Confirmed</Tag>
                      </Flex>

                      <span className="p-3 w-full text-justify bg-slate-50">
                        King Faisal Hospital | Dr Mugabe John | 01 Jan 2025
                        12:00 AM
                      </span>

                      <span className="text-justify">
                        {claim?.description || "No review description"}
                      </span>

                      <div className="space-y-3">
                        <span className="text-lg font-semibold">
                          Hospital Attachments
                        </span>
                        {existingFiles.filter(
                          (f) => f.category === "hospital_document"
                        ).length > 0 ? (
                          <List
                            size="small"
                            bordered
                            dataSource={existingFiles.filter(
                              (f) => f.category === "hospital_document"
                            )}
                            renderItem={(file) => (
                              <List.Item
                                actions={[
                                  canPreview(file.fileType) && (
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
                                    title="Download"
                                  >
                                    Download
                                  </Button>,
                                ].filter(Boolean)}
                              >
                                <List.Item.Meta
                                  avatar={
                                    <FileOutlined
                                      style={{ color: "#52c41a" }}
                                    />
                                  }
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
                          <div className="text-gray-500 italic text-center py-2 border rounded">
                            No hospital attachments
                          </div>
                        )}
                      </div>
                    </Flex>
                  ),
                },
              ]}
            />
          )}
        </Flex>

        {/* Resolution Side */}
        <Flex vertical className="w-1/3 ml-2" gap={10}>
          <Flex align="baseline" className="border-b pb-1 px-2">
            <span className="text-lg font-semibold text-left w-full">
              Claim Operations
            </span>
            <Button
              onClick={() => submitBtnRef.current.click()}
              disabled={isResolved || isSubmitting}
            >
              Resolve
            </Button>
          </Flex>

          <Form
            form={resolutionForm}
            onFinish={handleResolve}
            requiredMark="optional"
            layout="vertical"
            className="px-2"
            disabled={isResolved}
          >
            <Form.Item
              label="Resolution title"
              name="resolutionTitle"
              rules={[
                { required: true, message: "Resolution title is required" },
                {
                  max: 200,
                  message: "Title must be less than 200 characters",
                },
              ]}
            >
              <Input
                placeholder="Enter resolution title"
                disabled={isSubmitting}
              />
            </Form.Item>

            <Form.Item
              label="Issue description"
              name="issueDescription"
              rules={[
                { required: true, message: "Issue description is required" },
                {
                  min: 10,
                  message: "Description must be at least 10 characters",
                },
                {
                  max: 1000,
                  message: "Description must be less than 1000 characters",
                },
              ]}
            >
              <TextArea
                placeholder="Describe the issue"
                autoSize={{ minRows: 3, maxRows: 4 }}
                disabled={isSubmitting}
                showCount
                maxLength={1000}
              />
            </Form.Item>

            <Form.Item
              label="Resolution description"
              name="resolutionDescription"
              rules={[
                {
                  required: true,
                  message: "Resolution description is required",
                },
                {
                  min: 20,
                  message: "Resolution must be at least 20 characters",
                },
                {
                  max: 2000,
                  message: "Resolution must be less than 2000 characters",
                },
              ]}
            >
              <TextArea
                placeholder="Describe the resolution"
                autoSize={{ minRows: 6, maxRows: 10 }}
                disabled={isSubmitting}
                showCount
                maxLength={2000}
              />
            </Form.Item>

            <Form.Item label="Attach resolution files">
              <UploadFile
                setFileList={setFileList}
                claimId={claim?.id}
                category="resolution"
                allowedTypes={["pdf", "doc", "docx", "jpg", "png", "jpeg"]}
                maxSize={10}
                buttonText="Upload Resolution Files"
                disabled={isSubmitting}
              />
            </Form.Item>

            <Form.Item className="hidden">
              <Button
                type="primary"
                htmlType="submit"
                loading={isSubmitting}
                ref={submitBtnRef}
                className="w-full"
              >
                Resolve Claim
              </Button>
            </Form.Item>
          </Form>
        </Flex>
      </Flex>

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
