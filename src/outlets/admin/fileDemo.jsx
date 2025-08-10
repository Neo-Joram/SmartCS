import React, { useState, useEffect, useContext } from "react";
import {
  Card,
  Row,
  Col,
  Typography,
  Spin,
  message,
  Button,
  Space,
  Alert,
  Statistic,
  Progress,
} from "antd";
import {
  FileOutlined,
  CloudUploadOutlined,
  EyeOutlined,
  DownloadOutlined,
  PictureOutlined,
  FilePdfOutlined,
} from "@ant-design/icons";
import { AppContext } from "../../appProvider";
import FileDisplayDemo from "../../components/FileDisplayDemo";
import API_ENDPOINTS from "../../config/api";

const { Title, Paragraph, Text } = Typography;

/**
 * Admin File Demo Page
 *
 * Demonstrates the enhanced file handling capabilities:
 * - UUID vs Filename-based downloads
 * - Image galleries
 * - PDF embedding
 * - Enhanced file viewer
 */
const FileDemo = () => {
  const { user } = useContext(AppContext);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalFiles: 0,
    totalImages: 0,
    totalPDFs: 0,
    totalSize: 0,
  });

  useEffect(() => {
    loadFiles();
  }, []);

  const loadFiles = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_ENDPOINTS.UPLOAD.ALL);

      if (response.ok) {
        const allFiles = await response.json();
        setFiles(allFiles);

        // Calculate stats
        const imageFiles = allFiles.filter((f) =>
          f.fileType?.includes("image")
        );
        const pdfFiles = allFiles.filter(
          (f) => f.fileType === "application/pdf"
        );
        const totalSize = allFiles.reduce(
          (sum, f) => sum + (f.fileSize || 0),
          0
        );

        setStats({
          totalFiles: allFiles.length,
          totalImages: imageFiles.length,
          totalPDFs: pdfFiles.length,
          totalSize,
        });

        message.success(`Loaded ${allFiles.length} files for demo`);
      } else {
        message.error("Failed to load files");
      }
    } catch (error) {
      console.error("Error loading files:", error);
      message.error("Error loading files");
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "0 Bytes";
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + " " + sizes[i];
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        <Spin size="large" />
        <div style={{ marginTop: "20px" }}>
          <Text>Loading file demo...</Text>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "24px" }}>
      {/* Header */}
      <Row gutter={[24, 24]}>
        <Col span={24}>
          <Card>
            <Title level={2}>
              <FileOutlined style={{ marginRight: "12px" }} />
              Enhanced File System Demo
            </Title>
            <Paragraph>
              This demo showcases the enhanced file handling capabilities of
              your SmartClaimSystem. The system now supports both UUID-based
              (secure) and filename-based (shareable) file access.
            </Paragraph>

            <Alert
              message="Enhanced Features"
              description={
                <ul style={{ marginBottom: 0, paddingLeft: "20px" }}>
                  <li>
                    <strong>UUID Downloads:</strong> Secure file access with
                    database validation
                  </li>
                  <li>
                    <strong>Filename Downloads:</strong> Direct shareable URLs
                    for easy embedding
                  </li>
                  <li>
                    <strong>Image Gallery:</strong> Direct image display with
                    zoom and preview
                  </li>
                  <li>
                    <strong>PDF Embedding:</strong> In-browser PDF viewing with
                    iframes
                  </li>
                  <li>
                    <strong>Enhanced Viewer:</strong> Comprehensive file preview
                    with embedding codes
                  </li>
                </ul>
              }
              type="info"
              showIcon
              style={{ marginTop: "16px" }}
            />
          </Card>
        </Col>
      </Row>

      {/* Statistics */}
      <Row gutter={[24, 24]}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Files"
              value={stats.totalFiles}
              prefix={<FileOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Images"
              value={stats.totalImages}
              prefix={<PictureOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="PDFs"
              value={stats.totalPDFs}
              prefix={<FilePdfOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Size"
              value={formatFileSize(stats.totalSize)}
              prefix={<CloudUploadOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Demo Content */}
      <Row gutter={[24, 24]}>
        <Col span={24}>
          <FileDisplayDemo files={files} />
        </Col>
      </Row>

      {/* Technical Information */}
      <Row gutter={[24, 24]}>
        <Col span={24}>
          <Card
            title="Implementation Details"
            extra={
              <Space>
                <Button
                  icon={<EyeOutlined />}
                  onClick={() => window.open("/api-docs", "_blank")}
                >
                  API Docs
                </Button>
                <Button
                  type="primary"
                  icon={<CloudUploadOutlined />}
                  onClick={() => (window.location.href = "#/admin/files")}
                >
                  Manage Files
                </Button>
              </Space>
            }
          >
            <Row gutter={16}>
              <Col span={12}>
                <Title level={4}>Backend Enhancements</Title>
                <ul>
                  <li>
                    <Text code>GET /upload/download/{`{fileId}`}</Text> -
                    UUID-based download (existing)
                  </li>
                  <li>
                    <Text code>GET /upload/file/{`{filename}`}</Text> -
                    Filename-based download (new)
                  </li>
                  <li>
                    Automatic inline vs attachment headers for better embedding
                  </li>
                  <li>Enhanced security with database validation</li>
                  <li>Support for legacy file handling</li>
                </ul>
              </Col>
              <Col span={12}>
                <Title level={4}>Frontend Components</Title>
                <ul>
                  <li>
                    <Text code>EnhancedFileViewer.jsx</Text> - Comprehensive
                    file preview
                  </li>
                  <li>
                    <Text code>FileDisplayDemo.jsx</Text> - Multiple display
                    methods
                  </li>
                  <li>
                    Automatic file type detection and appropriate rendering
                  </li>
                  <li>Shareable URLs and embedding code generation</li>
                  <li>Copy-to-clipboard functionality</li>
                </ul>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* Usage Examples */}
      <Row gutter={[24, 24]}>
        <Col span={24}>
          <Card title="Usage Examples">
            <Row gutter={16}>
              <Col span={8}>
                <Card size="small" title="Image Display">
                  <pre
                    style={{
                      background: "#f5f5f5",
                      padding: "12px",
                      fontSize: "12px",
                    }}
                  >
                    {`<img 
  src="/upload/file/image.jpg" 
  alt="Description"
  style={{maxWidth: '100%'}}
/>`}
                  </pre>
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small" title="PDF Embed">
                  <pre
                    style={{
                      background: "#f5f5f5",
                      padding: "12px",
                      fontSize: "12px",
                    }}
                  >
                    {`<iframe 
  src="/upload/file/document.pdf"
  style={{
    width: '100%', 
    height: '500px'
  }}
/>`}
                  </pre>
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small" title="Download Link">
                  <pre
                    style={{
                      background: "#f5f5f5",
                      padding: "12px",
                      fontSize: "12px",
                    }}
                  >
                    {`<a 
  href="/upload/file/report.pdf" 
  download="my-report.pdf"
>
  Download Report
</a>`}
                  </pre>
                </Card>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default FileDemo;
