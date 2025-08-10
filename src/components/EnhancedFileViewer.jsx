import React, { useState, useEffect } from "react";
import {
  Modal,
  Button,
  Card,
  Image,
  Typography,
  Space,
  Tag,
  Divider,
  Row,
  Col,
  Tooltip,
  message,
  Input,
  Switch,
  Alert,
} from "antd";
import {
  EyeOutlined,
  DownloadOutlined,
  FileImageOutlined,
  FilePdfOutlined,
  FileOutlined,
  CopyOutlined,
  ShareAltOutlined,
  LinkOutlined,
  CodeOutlined,
} from "@ant-design/icons";
import API_ENDPOINTS from "../config/api";

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

/**
 * Enhanced File Viewer Component
 *
 * Features:
 * - UUID-based downloads (secure, existing approach)
 * - Filename-based downloads (shareable URLs)
 * - Image preview with zoom
 * - PDF and document iframe display
 * - Downloadable links
 * - Shareable URLs
 * - HTML embedding code generation
 */
const EnhancedFileViewer = ({
  file,
  visible,
  onCancel,
  title = "File Viewer",
}) => {
  const [useFilenameBased, setUseFilenameBased] = useState(false);
  const [embedCode, setEmbedCode] = useState("");
  const [shareableUrl, setShareableUrl] = useState("");

  useEffect(() => {
    if (file) {
      // Always use filename-based URLs as primary method
      const filenameUrl = file.fileName
        ? API_ENDPOINTS.UPLOAD.DOWNLOAD_BY_NAME(file.fileName)
        : null;
      const uuidUrl = API_ENDPOINTS.UPLOAD.DOWNLOAD(file.id);

      const currentUrl = filenameUrl || uuidUrl;
      setShareableUrl(currentUrl);

      // Generate embedding code
      if (file.fileType?.includes("image")) {
        setEmbedCode(
          `<img src="${currentUrl}" alt="${file.originalFileName}" style="max-width:100%; height:auto;" />`
        );
      } else if (file.fileType === "application/pdf") {
        setEmbedCode(
          `<iframe src="${currentUrl}" style="width:100%; height:500px; border:none;"></iframe>`
        );
      } else {
        setEmbedCode(
          `<a href="${currentUrl}" download="${file.originalFileName}">Download ${file.originalFileName}</a>`
        );
      }
    }
  }, [file, useFilenameBased]);

  const copyToClipboard = (text, type) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        message.success(`${type} copied to clipboard!`);
      })
      .catch(() => {
        message.error("Failed to copy to clipboard");
      });
  };

  const handleDownload = () => {
    // Always use filename-based download
    const downloadUrl = file.fileName
      ? API_ENDPOINTS.UPLOAD.DOWNLOAD_BY_NAME(file.fileName)
      : API_ENDPOINTS.UPLOAD.DOWNLOAD(file.id);

    window.open(downloadUrl, "_blank");
  };

  const getFileIcon = (fileType) => {
    if (fileType?.includes("image"))
      return <FileImageOutlined style={{ color: "#52c41a" }} />;
    if (fileType === "application/pdf")
      return <FilePdfOutlined style={{ color: "#ff4d4f" }} />;
    return <FileOutlined style={{ color: "#1890ff" }} />;
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "Unknown size";
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + " " + sizes[i];
  };

  if (!file) return null;

  return (
    <Modal
      title={
        <Space>
          {getFileIcon(file.fileType)}
          {title}
        </Space>
      }
      open={visible}
      onCancel={onCancel}
      width={1000}
      style={{ top: 20 }}
      footer={[
        <Button
          key="download"
          type="primary"
          icon={<DownloadOutlined />}
          onClick={handleDownload}
        >
          Download
        </Button>,
        <Button key="close" onClick={onCancel}>
          Close
        </Button>,
      ]}
    >
      <Row gutter={16}>
        {/* File Preview */}
        <Col span={16}>
          <Card title="File Preview" size="small">
            <div
              style={{
                height: "400px",
                width: "100%",
                overflow: "hidden",
                border: "1px solid #d9d9d9",
              }}
            >
              {file.fileType?.includes("image") ? (
                <Image
                  src={shareableUrl}
                  alt={file.originalFileName}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                  }}
                  fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
                />
              ) : file.fileType === "application/pdf" ? (
                <iframe
                  src={shareableUrl}
                  title={file.originalFileName}
                  style={{ width: "100%", height: "100%", border: "none" }}
                />
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    height: "100%",
                    textAlign: "center",
                  }}
                >
                  {getFileIcon(file.fileType)}
                  <Text style={{ marginTop: 16, fontSize: 16 }}>
                    {file.originalFileName}
                  </Text>
                  <Text type="secondary">
                    Preview not available for this file type
                  </Text>
                  <Button
                    type="primary"
                    icon={<DownloadOutlined />}
                    onClick={handleDownload}
                    style={{ marginTop: 16 }}
                  >
                    Download to View
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </Col>

        {/* File Information & Actions */}
        <Col span={8}>
          <Space direction="vertical" style={{ width: "100%" }}>
            {/* File Info */}
            <Card title="File Information" size="small">
              <Space direction="vertical" style={{ width: "100%" }}>
                <div>
                  <Text strong>Original Name:</Text>
                  <br />
                  <Text copyable>{file.originalFileName}</Text>
                </div>

                <div>
                  <Text strong>File Type:</Text>
                  <br />
                  <Tag color="blue">{file.fileType}</Tag>
                </div>

                <div>
                  <Text strong>Size:</Text>
                  <br />
                  <Text>{formatFileSize(file.fileSize)}</Text>
                </div>

                {file.category && (
                  <div>
                    <Text strong>Category:</Text>
                    <br />
                    <Tag color="green">{file.category}</Tag>
                  </div>
                )}

                {file.uploadedAt && (
                  <div>
                    <Text strong>Uploaded:</Text>
                    <br />
                    <Text>{new Date(file.uploadedAt).toLocaleString()}</Text>
                  </div>
                )}
              </Space>
            </Card>

            {/* URL Type Selector */}
            <Card title="URL Type" size="small">
              <Space direction="vertical" style={{ width: "100%" }}>
                <div>
                  <Text strong>URL Method:</Text>
                  <br />
                  <Switch
                    checked={useFilenameBased}
                    onChange={setUseFilenameBased}
                    checkedChildren="Filename"
                    unCheckedChildren="UUID"
                  />
                </div>

                {useFilenameBased ? (
                  <Alert
                    message="Filename-based URLs"
                    description="Easier to share and embed, but less secure"
                    type="info"
                    showIcon
                    size="small"
                  />
                ) : (
                  <Alert
                    message="UUID-based URLs"
                    description="More secure, prevents direct access"
                    type="success"
                    showIcon
                    size="small"
                  />
                )}
              </Space>
            </Card>

            {/* Shareable URL */}
            <Card title="Shareable URL" size="small">
              <Space direction="vertical" style={{ width: "100%" }}>
                <Input
                  value={shareableUrl}
                  readOnly
                  addonAfter={
                    <Tooltip title="Copy URL">
                      <Button
                        icon={<CopyOutlined />}
                        size="small"
                        onClick={() => copyToClipboard(shareableUrl, "URL")}
                      />
                    </Tooltip>
                  }
                />

                <Space>
                  <Button
                    icon={<ShareAltOutlined />}
                    size="small"
                    onClick={() => window.open(shareableUrl, "_blank")}
                  >
                    Open
                  </Button>
                  <Button
                    icon={<LinkOutlined />}
                    size="small"
                    onClick={() => copyToClipboard(shareableUrl, "URL")}
                  >
                    Copy
                  </Button>
                </Space>
              </Space>
            </Card>

            {/* Embed Code */}
            <Card title="Embed Code" size="small">
              <Space direction="vertical" style={{ width: "100%" }}>
                <TextArea
                  value={embedCode}
                  readOnly
                  rows={4}
                  style={{ fontSize: "12px" }}
                />
                <Button
                  icon={<CodeOutlined />}
                  size="small"
                  block
                  onClick={() => copyToClipboard(embedCode, "Embed code")}
                >
                  Copy Embed Code
                </Button>
              </Space>
            </Card>
          </Space>
        </Col>
      </Row>
    </Modal>
  );
};

export default EnhancedFileViewer;
