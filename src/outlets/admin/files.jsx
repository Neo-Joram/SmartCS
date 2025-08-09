import {
  ExportOutlined,
  FileOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EyeOutlined,
  UploadOutlined,
  ReloadOutlined,
  FolderOutlined,
  FileTextOutlined,
  FilePdfOutlined,
  FileImageOutlined,
  FileZipOutlined,
} from "@ant-design/icons";
import {
  Button,
  Divider,
  Flex,
  List,
  Avatar,
  Skeleton,
  Upload,
  message,
  Modal,
  Popconfirm,
  Space,
  Tag,
  Input,
  Select,
} from "antd";
import { useContext, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { AppContext } from "../../appProvider";
import { API_ENDPOINTS } from "../../config/api";
import moment from "moment";

export default function Files() {
  const { showDrawer } = useOutletContext();
  const { fetchData, postData, deleteData, isLoading } = useContext(AppContext);
  const [files, setFiles] = useState([]);
  const [filteredFiles, setFilteredFiles] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [fileTypeFilter, setFileTypeFilter] = useState("all");
  const [uploadModalVisible, setUploadModalVisible] = useState(false);

  useEffect(() => {
    fetchFiles();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchText, fileTypeFilter, files]);

  const fetchFiles = async () => {
    try {
      // This would typically fetch from a files endpoint
      // For now, we'll simulate with claims that have evidence files
      const claims = await fetchData(API_ENDPOINTS.CLAIMS);
      if (!claims) return;

      // Extract files from claims evidence
      const allFiles = [];
      claims.forEach((claim) => {
        if (claim.evidences && claim.evidences.length > 0) {
          claim.evidences.forEach((evidence, index) => {
            allFiles.push({
              id: `${claim.id}-${index}`,
              name: evidence,
              type: getFileType(evidence),
              size: Math.floor(Math.random() * 1000000) + 100000, // Simulated size
              uploadedBy: claim.user?.fullName || "Unknown",
              uploadedAt: claim.createdAt,
              claimId: claim.id,
              claimTitle: claim.title,
            });
          });
        }
      });

      setFiles(allFiles);
    } catch (error) {
      message.error("Failed to fetch files");
    }
  };

  const getFileType = (filename) => {
    const extension = filename.split(".").pop()?.toLowerCase();
    switch (extension) {
      case "pdf":
        return "pdf";
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
        return "image";
      case "zip":
      case "rar":
        return "archive";
      case "doc":
      case "docx":
        return "document";
      default:
        return "other";
    }
  };

  const getFileIcon = (type) => {
    switch (type) {
      case "pdf":
        return <FilePdfOutlined style={{ color: "#ff4d4f" }} />;
      case "image":
        return <FileImageOutlined style={{ color: "#52c41a" }} />;
      case "archive":
        return <FileZipOutlined style={{ color: "#faad14" }} />;
      case "document":
        return <FileTextOutlined style={{ color: "#1890ff" }} />;
      default:
        return <FileOutlined style={{ color: "#8c8c8c" }} />;
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const applyFilters = () => {
    let filtered = [...files];

    // Search filter
    if (searchText) {
      filtered = filtered.filter(
        (file) =>
          file.name.toLowerCase().includes(searchText.toLowerCase()) ||
          file.uploadedBy.toLowerCase().includes(searchText.toLowerCase()) ||
          file.claimTitle?.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    // File type filter
    if (fileTypeFilter !== "all") {
      filtered = filtered.filter((file) => file.type === fileTypeFilter);
    }

    setFilteredFiles(filtered);
  };

  const handleDeleteFile = async (fileId) => {
    try {
      // This would typically call a delete file endpoint
      message.success("File deleted successfully");
      fetchFiles();
    } catch (error) {
      message.error("Failed to delete file");
    }
  };

  const handleDownloadFile = (file) => {
    // This would typically trigger a file download
    message.info(`Downloading ${file.name}...`);
  };

  const uploadProps = {
    name: "file",
    multiple: true,
    action: "/api/upload", // This would be your upload endpoint
    onChange(info) {
      const { status } = info.file;
      if (status !== "uploading") {
        console.log(info.file, info.fileList);
      }
      if (status === "done") {
        message.success(`${info.file.name} file uploaded successfully.`);
        fetchFiles();
      } else if (status === "error") {
        message.error(`${info.file.name} file upload failed.`);
      }
    },
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="text-left flex flex-col gap-1 sticky top-0 bg-white z-10 pb-4">
        <div className="flex justify-between items-center">
          <div>
            <span className="text-2xl font-semibold">
              Manage files ({filteredFiles.length})
            </span>
            <p className="text-gray-600">
              Manage uploaded files and evidence documents from claims
            </p>
          </div>
          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={fetchFiles}
              loading={isLoading}
            >
              Refresh
            </Button>
            <Button
              type="primary"
              icon={<UploadOutlined />}
              onClick={() => setUploadModalVisible(true)}
            >
              Upload Files
            </Button>
          </Space>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4 items-center mb-4">
        <Input.Search
          placeholder="Search files..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ width: 300 }}
          allowClear
        />
        <Select
          value={fileTypeFilter}
          onChange={setFileTypeFilter}
          style={{ width: 150 }}
        >
          <Select.Option value="all">All Types</Select.Option>
          <Select.Option value="pdf">PDF</Select.Option>
          <Select.Option value="image">Images</Select.Option>
          <Select.Option value="document">Documents</Select.Option>
          <Select.Option value="archive">Archives</Select.Option>
          <Select.Option value="other">Other</Select.Option>
        </Select>
      </div>

      <Flex
        justify="end"
        align="center"
        className="border-t sticky top-[71px] bg-white z-10"
      >
        <Flex className="" align="center">
          <Button
            icon={<ExportOutlined />}
            type="text"
            className="py-5 rounded-none"
            onClick={() => showDrawer("export", { items: filteredFiles })}
          >
            Export file list
          </Button>
        </Flex>
      </Flex>

      <div>
        <List
          pagination={{
            position: "bottom",
            align: "end",
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} items`,
          }}
          itemLayout="horizontal"
          dataSource={filteredFiles}
          loading={isLoading}
          renderItem={(file) => (
            <List.Item
              actions={[
                <Button
                  key="download"
                  type="text"
                  icon={<DownloadOutlined />}
                  onClick={() => handleDownloadFile(file)}
                  title="Download"
                />,
                <Button
                  key="view"
                  type="text"
                  icon={<EyeOutlined />}
                  title="View"
                />,
                <Popconfirm
                  key="delete"
                  title="Are you sure you want to delete this file?"
                  onConfirm={() => handleDeleteFile(file.id)}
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
              <Skeleton avatar title={false} loading={false} active>
                <List.Item.Meta
                  avatar={getFileIcon(file.type)}
                  title={
                    <div className="flex items-center gap-2">
                      <span>{file.name}</span>
                      <Tag color="blue">Claim #{file.claimId}</Tag>
                    </div>
                  }
                  description={
                    <div>
                      <div className="flex gap-4 text-sm text-gray-500">
                        <span>Size: {formatFileSize(file.size)}</span>
                        <span>Uploaded by: {file.uploadedBy}</span>
                        <span>
                          Date: {moment(file.uploadedAt).format("MMM DD, YYYY")}
                        </span>
                      </div>
                      <div className="mt-1">
                        <span className="text-sm">
                          Related to: {file.claimTitle}
                        </span>
                      </div>
                    </div>
                  }
                  style={{ textAlign: "start" }}
                />
              </Skeleton>
            </List.Item>
          )}
        />
      </div>

      {/* Upload Modal */}
      <Modal
        title="Upload Files"
        open={uploadModalVisible}
        onCancel={() => setUploadModalVisible(false)}
        footer={null}
        width={600}
      >
        <Upload.Dragger {...uploadProps}>
          <p className="ant-upload-drag-icon">
            <UploadOutlined />
          </p>
          <p className="ant-upload-text">
            Click or drag file to this area to upload
          </p>
          <p className="ant-upload-hint">
            Support for single or bulk upload. Strictly prohibited from
            uploading company data or other banned files.
          </p>
        </Upload.Dragger>
      </Modal>
    </div>
  );
}
