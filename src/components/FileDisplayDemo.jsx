import React, { useState, useEffect } from "react";
import {
  Card,
  Row,
  Col,
  Button,
  Space,
  Typography,
  Image,
  Alert,
  Divider,
  Tag,
  Tabs,
} from "antd";
import {
  EyeOutlined,
  DownloadOutlined,
  FileImageOutlined,
  CodeOutlined,
  LinkOutlined,
} from "@ant-design/icons";
import API_ENDPOINTS from "../config/api";
import EnhancedFileViewer from "./EnhancedFileViewer";

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;

/**
 * File Display Demo Component
 *
 * Demonstrates different ways to display and embed files:
 * 1. UUID-based URLs (secure)
 * 2. Filename-based URLs (shareable)
 * 3. Direct image display
 * 4. iframe embedding
 * 5. Download links
 */
const FileDisplayDemo = ({ files = [] }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [viewerVisible, setViewerVisible] = useState(false);

  const openFileViewer = (file) => {
    setSelectedFile(file);
    setViewerVisible(true);
  };

  const renderImageGallery = () => (
    <div style={{ padding: "16px" }}>
      <Title level={4}>Image Gallery (Direct Display)</Title>
      <Paragraph>
        Images displayed directly using <Text code>&lt;img&gt;</Text> tags with
        download URLs:
      </Paragraph>

      <Row gutter={[16, 16]}>
        {files
          .filter((file) => file.fileType?.includes("image"))
          .slice(0, 6)
          .map((file) => (
            <Col key={file.id} span={8}>
              <Card
                hoverable
                cover={
                  <div style={{ height: "200px", overflow: "hidden" }}>
                    <Image
                      src={
                        file.fileName
                          ? API_ENDPOINTS.UPLOAD.DOWNLOAD_BY_NAME(file.fileName)
                          : API_ENDPOINTS.UPLOAD.DOWNLOAD(file.id)
                      }
                      alt={file.originalFileName}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                      fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
                    />
                  </div>
                }
                actions={[
                  <Button
                    icon={<EyeOutlined />}
                    onClick={() => openFileViewer(file)}
                    type="text"
                  >
                    View
                  </Button>,
                  <Button
                    icon={<DownloadOutlined />}
                    onClick={() =>
                      window.open(
                        file.fileName
                          ? API_ENDPOINTS.UPLOAD.DOWNLOAD_BY_NAME(file.fileName)
                          : API_ENDPOINTS.UPLOAD.DOWNLOAD(file.id),
                        "_blank"
                      )
                    }
                    type="text"
                  >
                    Download
                  </Button>,
                ]}
              >
                <Card.Meta
                  title={file.originalFileName}
                  description={
                    <Space>
                      <Tag color="green">{file.category}</Tag>
                      <Text type="secondary" style={{ fontSize: "12px" }}>
                        {new Date(file.uploadedAt).toLocaleDateString()}
                      </Text>
                    </Space>
                  }
                />
              </Card>
            </Col>
          ))}
      </Row>
    </div>
  );

  const renderPDFEmbeds = () => (
    <div style={{ padding: "16px" }}>
      <Title level={4}>PDF Documents (iFrame Embedding)</Title>
      <Paragraph>
        PDFs embedded using <Text code>&lt;iframe&gt;</Text> tags:
      </Paragraph>

      <Row gutter={[16, 16]}>
        {files
          .filter((file) => file.fileType === "application/pdf")
          .slice(0, 3)
          .map((file) => (
            <Col key={file.id} span={8}>
              <Card
                title={
                  <Space>
                    <FileImageOutlined />
                    {file.originalFileName}
                  </Space>
                }
                extra={
                  <Button
                    size="small"
                    icon={<EyeOutlined />}
                    onClick={() => openFileViewer(file)}
                  >
                    Full View
                  </Button>
                }
              >
                <div style={{ height: "300px" }}>
                  <iframe
                    src={
                      file.fileName
                        ? API_ENDPOINTS.UPLOAD.DOWNLOAD_BY_NAME(file.fileName)
                        : API_ENDPOINTS.UPLOAD.DOWNLOAD(file.id)
                    }
                    title={file.originalFileName}
                    style={{
                      width: "100%",
                      height: "100%",
                      border: "1px solid #d9d9d9",
                    }}
                  />
                </div>
              </Card>
            </Col>
          ))}
      </Row>
    </div>
  );

  const renderDownloadLinks = () => (
    <div style={{ padding: "16px" }}>
      <Title level={4}>Download Links</Title>
      <Paragraph>Different ways to create download links:</Paragraph>

      {files.slice(0, 5).map((file) => (
        <Card key={file.id} style={{ marginBottom: "8px" }}>
          <Row align="middle">
            <Col span={12}>
              <Space>
                <FileImageOutlined />
                <div>
                  <Text strong>{file.originalFileName}</Text>
                  <br />
                  <Text type="secondary" style={{ fontSize: "12px" }}>
                    {file.fileType} • {Math.round(file.fileSize / 1024)} KB
                  </Text>
                </div>
              </Space>
            </Col>
            <Col span={12}>
              <Space style={{ float: "right" }}>
                {/* Filename-based download (preferred) */}
                <Button
                  icon={<DownloadOutlined />}
                  onClick={() =>
                    window.open(
                      file.fileName
                        ? API_ENDPOINTS.UPLOAD.DOWNLOAD_BY_NAME(file.fileName)
                        : API_ENDPOINTS.UPLOAD.DOWNLOAD(file.id),
                      "_blank"
                    )
                  }
                >
                  Download
                </Button>

                {/* Filename-based download (if available) */}
                {file.fileName && (
                  <Button
                    icon={<LinkOutlined />}
                    onClick={() =>
                      window.open(
                        API_ENDPOINTS.UPLOAD.DOWNLOAD_BY_NAME(file.fileName),
                        "_blank"
                      )
                    }
                  >
                    Filename Download
                  </Button>
                )}

                <Button
                  icon={<EyeOutlined />}
                  onClick={() => openFileViewer(file)}
                >
                  Preview
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>
      ))}
    </div>
  );

  const renderCodeExamples = () => (
    <div style={{ padding: "16px" }}>
      <Title level={4}>Implementation Examples</Title>

      <Alert
        message="Backend Controller Enhancement"
        description={
          <div>
            <Paragraph>
              Your enhanced backend now supports both UUID and filename-based
              downloads:
            </Paragraph>
            <pre
              style={{
                background: "#f5f5f5",
                padding: "12px",
                borderRadius: "4px",
              }}
            >
              {`// UUID-based (secure)
@GetMapping("/download/{fileId}")
public ResponseEntity<Resource> downloadFile(@PathVariable String fileId)

// Filename-based (shareable)  
@GetMapping("/file/{filename:.+}")
public ResponseEntity<Resource> downloadFileByName(@PathVariable String filename)`}
            </pre>
          </div>
        }
        type="success"
        style={{ marginBottom: "16px" }}
      />

      <Row gutter={16}>
        <Col span={12}>
          <Card title="Frontend Image Display" size="small">
            <pre
              style={{
                background: "#f5f5f5",
                padding: "12px",
                fontSize: "12px",
              }}
            >
              {`// Direct image display
<img 
  src={API_ENDPOINTS.UPLOAD.DOWNLOAD(fileId)} 
  alt="My Image" 
  style={{maxWidth: '100%'}} 
/>

// Using filename
<img 
  src={API_ENDPOINTS.UPLOAD.DOWNLOAD_BY_NAME(filename)} 
  alt="My Image" 
  style={{maxWidth: '100%'}} 
/>`}
            </pre>
          </Card>
        </Col>

        <Col span={12}>
          <Card title="Frontend iFrame Embedding" size="small">
            <pre
              style={{
                background: "#f5f5f5",
                padding: "12px",
                fontSize: "12px",
              }}
            >
              {`// PDF iframe embedding
<iframe 
  src={API_ENDPOINTS.UPLOAD.DOWNLOAD(fileId)}
  style={{width: '100%', height: '500px'}}
  title="Document"
/>

// Download link
<a 
  href={API_ENDPOINTS.UPLOAD.DOWNLOAD(fileId)} 
  download={originalFileName}
>
  Download File
</a>`}
            </pre>
          </Card>
        </Col>
      </Row>
    </div>
  );

  if (!files || files.length === 0) {
    return (
      <Card>
        <Alert
          message="No Files Available"
          description="Upload some files to see the file display demo in action."
          type="info"
          showIcon
        />
      </Card>
    );
  }

  return (
    <div>
      <Card>
        <Title level={3}>Enhanced File Display & Download Demo</Title>
        <Paragraph>
          This demo shows different ways to display, embed, and download files
          using your enhanced file system. It supports both UUID-based (secure)
          and filename-based (shareable) URLs.
        </Paragraph>

        <Tabs defaultActiveKey="1">
          <TabPane tab="Image Gallery" key="1">
            {renderImageGallery()}
          </TabPane>

          <TabPane tab="PDF Embeds" key="2">
            {renderPDFEmbeds()}
          </TabPane>

          <TabPane tab="Download Links" key="3">
            {renderDownloadLinks()}
          </TabPane>

          <TabPane tab="Code Examples" key="4">
            {renderCodeExamples()}
          </TabPane>
        </Tabs>
      </Card>

      <EnhancedFileViewer
        file={selectedFile}
        visible={viewerVisible}
        onCancel={() => setViewerVisible(false)}
        title="Enhanced File Viewer"
      />
    </div>
  );
};

export default FileDisplayDemo;
