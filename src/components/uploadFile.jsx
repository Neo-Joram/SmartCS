import { UploadOutlined } from "@ant-design/icons";
import { Button, message, Upload } from "antd";
import React, { useState, useContext } from "react";
import { fileService } from "../services/fileService";
import { AppContext } from "../appProvider";

export default function UploadFile({
  setFileList,
  claimId = null,
  category = "evidence",
  multiple = true,
  allowedTypes = [],
  maxSize = 5,
  buttonText = "Upload Files",
}) {
  const [fileList, updateFileList] = useState([]);
  const [uploading, setUploading] = useState(false);
  const { user } = useContext(AppContext);

  const handleUpload = async (options) => {
    const { file, onSuccess, onError, onProgress } = options;

    if (!user?.id) {
      message.error("User not authenticated");
      onError(new Error("User not authenticated"));
      return;
    }

    // Validate file type if specified
    if (
      allowedTypes.length > 0 &&
      !fileService.isFileTypeAllowed(file, allowedTypes)
    ) {
      const error = `File type not allowed. Allowed types: ${allowedTypes.join(
        ", "
      )}`;
      message.error(error);
      onError(new Error(error));
      return;
    }

    // Validate file size
    if (!fileService.isFileSizeValid(file, maxSize)) {
      const error = `File size must be less than ${maxSize}MB`;
      message.error(error);
      onError(new Error(error));
      return;
    }

    setUploading(true);
    try {
      const result = await fileService.uploadSingle(
        file,
        user.id,
        claimId,
        category
      );

      if (result.status === "OK") {
        onSuccess(result.data);
        message.success(`${file.name} uploaded successfully`);
      } else {
        throw new Error(result.message || "Upload failed");
      }
    } catch (error) {
      console.error("Upload error:", error);
      message.error(`Upload failed: ${error.message}`);
      onError(error);
    } finally {
      setUploading(false);
    }
  };

  const props = {
    name: "file",
    multiple: multiple,
    customRequest: handleUpload,
    fileList: fileList,
    onChange(info) {
      updateFileList(info.fileList);
      setFileList?.(info.fileList);
    },
    onRemove: async (file) => {
      if (file.response?.id) {
        try {
          await fileService.deleteFile(file.response.id);
          message.success("File deleted successfully");
        } catch (error) {
          message.error("Failed to delete file");
        }
      }
    },
    progress: {
      strokeColor: {
        "0%": "#108ee9",
        "100%": "#87d068",
      },
      strokeWidth: 3,
      format: (percent) => percent && `${parseFloat(percent.toFixed(2))}%`,
    },
  };

  return (
    <div className="upload-file-component">
      <Upload {...props} className="py-2">
        <Button icon={<UploadOutlined />} loading={uploading}>
          {buttonText}
        </Button>
      </Upload>
      {allowedTypes.length > 0 && (
        <div className="text-xs text-gray-500 mt-1">
          Allowed types: {allowedTypes.join(", ")} • Max size: {maxSize}MB
        </div>
      )}
    </div>
  );
}
