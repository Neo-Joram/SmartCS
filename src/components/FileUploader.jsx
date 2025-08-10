import React, { useState } from "react";
import {
  Upload,
  Button,
  message,
  List,
  Typography,
  Space,
  Popconfirm,
} from "antd";
import {
  UploadOutlined,
  DownloadOutlined,
  DeleteOutlined,
  FileOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { fileService } from "../services/fileService";

const { Text } = Typography;
const { Dragger } = Upload;

const FileUploader = ({
  userId,
  claimId = null,
  category = "general",
  allowedTypes = [],
  maxSize = 5,
  multiple = true,
  existingFiles = [],
  onFilesChange = () => {},
  disabled = false,
  showExistingFiles = true,
  uploadText = "Click or drag files to upload",
}) => {
  const [uploading, setUploading] = useState(false);
  const [fileList, setFileList] = useState(existingFiles);

  const uploadProps = {
    name: "files",
    multiple: multiple,
    disabled: disabled,
    showUploadList: false,
    beforeUpload: (file) => {
      // Validate file type
      if (
        allowedTypes.length > 0 &&
        !fileService.isFileTypeAllowed(file, allowedTypes)
      ) {
        message.error(
          `File type not allowed. Allowed types: ${allowedTypes.join(", ")}`
        );
        return false;
      }

      // Validate file size
      if (!fileService.isFileSizeValid(file, maxSize)) {
        message.error(`File size must be less than ${maxSize}MB`);
        return false;
      }

      return false; // Prevent automatic upload
    },
    onChange: async (info) => {
      const { fileList: newFileList } = info;

      if (newFileList.length > 0) {
        setUploading(true);

        try {
          let uploadResult;

          if (multiple && newFileList.length > 1) {
            const files = newFileList.map((f) => f.originFileObj);
            uploadResult = await fileService.uploadMultiple(
              files,
              userId,
              claimId,
              category
            );
          } else {
            uploadResult = await fileService.uploadSingle(
              newFileList[0].originFileObj,
              userId,
              claimId,
              category
            );
          }

          if (uploadResult.status === "OK") {
            const newFiles = Array.isArray(uploadResult.data)
              ? uploadResult.data
              : [uploadResult.data];
            const updatedFiles = [...fileList, ...newFiles];
            setFileList(updatedFiles);
            onFilesChange(updatedFiles);
            message.success(`${newFiles.length} file(s) uploaded successfully`);
          } else {
            message.error(uploadResult.message || "Upload failed");
          }
        } catch (error) {
          console.error("Upload error:", error);
          message.error("Upload failed: " + error.message);
        } finally {
          setUploading(false);
        }
      }
    },
  };

  const handleDownload = async (file) => {
    try {
      // Use fileName for download
      await fileService.downloadFile(file.id, file.fileName);
    } catch (error) {
      message.error("Download failed: " + error.message);
    }
  };

  const handleDelete = async (file) => {
    try {
      const result = await fileService.deleteFile(file.id);
      if (result.status === "OK") {
        const updatedFiles = fileList.filter((f) => f.id !== file.id);
        setFileList(updatedFiles);
        onFilesChange(updatedFiles);
        message.success("File deleted successfully");
      } else {
        message.error(result.message || "Delete failed");
      }
    } catch (error) {
      message.error("Delete failed: " + error.message);
    }
  };

  const getFileIcon = (fileName) => {
    const extension = fileService.getFileExtension(fileName).toLowerCase();
    const imageExtensions = ["jpg", "jpeg", "png", "gif", "bmp"];
    const documentExtensions = ["pdf", "doc", "docx", "txt"];

    if (imageExtensions.includes(extension)) {
      return <EyeOutlined style={{ color: "#1890ff" }} />;
    } else if (documentExtensions.includes(extension)) {
      return <FileOutlined style={{ color: "#52c41a" }} />;
    }
    return <FileOutlined />;
  };

  return (
    <div className="file-uploader">
      {/* Upload Area */}
      {!disabled && (
        <Dragger {...uploadProps} style={{ marginBottom: 16 }}>
          <p className="ant-upload-drag-icon">
            <UploadOutlined />
          </p>
          <p className="ant-upload-text">{uploadText}</p>
          <p className="ant-upload-hint">
            {allowedTypes.length > 0 && (
              <>Allowed types: {allowedTypes.join(", ")}. </>
            )}
            Max size: {maxSize}MB per file.
          </p>
        </Dragger>
      )}

      {/* Existing Files List */}
      {showExistingFiles && fileList.length > 0 && (
        <List
          header={<Text strong>Uploaded Files ({fileList.length})</Text>}
          bordered
          dataSource={fileList}
          renderItem={(file) => (
            <List.Item
              actions={[
                <Button
                  type="text"
                  icon={<DownloadOutlined />}
                  onClick={() => handleDownload(file)}
                  title="Download"
                />,
                !disabled && (
                  <Popconfirm
                    title="Are you sure you want to delete this file?"
                    onConfirm={() => handleDelete(file)}
                    okText="Yes"
                    cancelText="No"
                  >
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      title="Delete"
                    />
                  </Popconfirm>
                ),
              ].filter(Boolean)}
            >
              <List.Item.Meta
                avatar={getFileIcon(file.originalFileName)}
                title={file.originalFileName}
                description={
                  <Space>
                    <Text type="secondary">
                      {fileService.formatFileSize(file.fileSize)}
                    </Text>
                    <Text type="secondary">•</Text>
                    <Text type="secondary">{file.category}</Text>
                    {file.uploadedAt && (
                      <>
                        <Text type="secondary">•</Text>
                        <Text type="secondary">
                          {new Date(file.uploadedAt).toLocaleDateString()}
                        </Text>
                      </>
                    )}
                  </Space>
                }
              />
            </List.Item>
          )}
        />
      )}

      {/* Loading State */}
      {uploading && (
        <div style={{ textAlign: "center", padding: "20px" }}>
          <Text type="secondary">Uploading files...</Text>
        </div>
      )}
    </div>
  );
};

export default FileUploader;
