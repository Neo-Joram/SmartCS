import { UploadOutlined } from "@ant-design/icons";
import { Button, message, Upload } from "antd";
import React, { useState } from "react";
import { API_ENDPOINTS } from "../config/api";
import Cookies from "js-cookie";

export default function UploadFile({ setFileList }) {
  const [fileList, updateFileList] = useState([]);

  const props = {
    name: "file",
    action: API_ENDPOINTS.UPLOAD,
    headers: {
      Authorization: `Bearer ${Cookies.get("accessor")}`, // ✅ use real auth token
    },
    fileList, // ✅ controls uploaded files
    onChange(info) {
      updateFileList(info.fileList); // ✅ always update internal file list

      if (info.file.status === "done") {
        message.success(`${info.file.name} file uploaded successfully`);
        setFileList?.(info.fileList); // only call if function is passed
      } else if (info.file.status === "error") {
        message.error(`${info.file.name} file upload failed.`);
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
    <Upload {...props} className="py-2" multiple>
      <Button icon={<UploadOutlined />}>Upload</Button>
    </Upload>
  );
}
