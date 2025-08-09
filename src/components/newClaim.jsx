import {
  Button,
  DatePicker,
  Flex,
  Form,
  Input,
  message,
  Select,
  Card,
  Alert,
} from "antd";
import {
  FileTextOutlined,
  AlertOutlined,
  CarOutlined,
  MedicineBoxOutlined,
} from "@ant-design/icons";
import React, { useContext, useState } from "react";
import { AppContext } from "../appProvider";
import UploadFile from "./uploadFile";
import { API_ENDPOINTS } from "../config/api";
import moment from "moment";

const { TextArea } = Input;
export default function NewClaim() {
  const [form] = Form.useForm();
  const { postData, user, isLoading } = useContext(AppContext);
  const [fileList, setFileList] = useState([]);
  const [selectedType, setSelectedType] = useState(null);
  const fileNames = fileList.map((file) => file.name);

  const onFinish = async (values) => {
    if (fileNames.length === 0) {
      message.warning("Please upload at least one evidence file");
      return;
    }

    try {
      const claimData = {
        ...values,
        evidences: fileNames,
        user: user,
        status: "PENDING",
        createdAt: new Date().toISOString(),
        claimDate: values.claimDate
          ? values.claimDate.toISOString()
          : new Date().toISOString(),
      };

      const response = await postData(API_ENDPOINTS.CLAIMS, claimData);

      if (response?.status === "OK") {
        message.success(
          "Claim submitted successfully! You will receive notifications about updates."
        );
        form.resetFields();
        setFileList([]);
        setSelectedType(null);
      } else {
        message.error(response?.message || "Failed to submit claim");
      }
    } catch (error) {
      message.error("An error occurred while submitting the claim");
    }
  };

  const claimType = [
    {
      value: "SERVICE_ISSUE",
      label: "Service Issue",
      icon: <CarOutlined />,
      description:
        "Issues with transport service quality, delays, or service problems",
    },
    {
      value: "FARE_DISPUTE",
      label: "Fare Dispute",
      icon: <FileTextOutlined />,
      description:
        "Disputes regarding fare charges, overcharging, or billing issues",
    },
    {
      value: "UNJUST_FINE",
      label: "Unjust Fine",
      icon: <AlertOutlined />,
      description: "Unfair fines or penalties that need to be contested",
    },
    {
      value: "EMERGENCY_V",
      label: "Emergency Verification",
      icon: <MedicineBoxOutlined />,
      description: "Medical emergencies requiring hospital verification",
    },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto">
      <Card className="mb-6">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Submit New Claim
          </h2>
          <p className="text-gray-600">
            Fill out the form below to submit your claim. All fields marked with
            * are required. You will receive notifications about the status of
            your claim.
          </p>
        </div>

        {selectedType === "EMERGENCY_V" && (
          <Alert
            message="Emergency Claim Notice"
            description="This claim will be sent to hospitals for verification. Please ensure all medical evidence is properly uploaded."
            type="warning"
            showIcon
            className="mb-4"
          />
        )}
      </Card>

      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          className="w-full"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb:gap-2">
            <Form.Item
              label="Claim Type"
              name="type"
              rules={[{ required: true, message: "Please select claim type!" }]}
              className="mb:col-span-1 md:col-span-2"
            >
              <Select
                placeholder="Select claim type"
                onChange={setSelectedType}
                className="w-full"
              >
                {claimType.map((type) => (
                  <Select.Option key={type.value} value={type.value}>
                    <div className="flex items-center gap-2">
                      {type.icon}
                      <div>
                        <div className="font-medium">{type.label}</div>
                        <div className="text-xs text-gray-500">
                          {type.description}
                        </div>
                      </div>
                    </div>
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label="Title"
              name="title"
              rules={[{ required: true, message: "Please input title!" }]}
            >
              <Input placeholder="Enter claim title" />
            </Form.Item>

            <Form.Item
              label="Date of Incident"
              name="claimDate"
              rules={[
                { required: true, message: "Please select incident date!" },
              ]}
            >
              <DatePicker
                className="w-full"
                placeholder="Select date"
                disabledDate={(current) =>
                  current && current > moment().endOf("day")
                }
              />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb:gap-2">
            <Form.Item
              label="Location"
              name="location"
              rules={[{ required: true, message: "Please input location!" }]}
            >
              <Input placeholder="Enter incident location" />
            </Form.Item>

            <Form.Item
              label="Company/Service Provider"
              name="company"
              rules={[
                { required: true, message: "Please input company name!" },
              ]}
            >
              <Input placeholder="Enter company or service provider name" />
            </Form.Item>
          </div>

          <Form.Item
            label="Description"
            name="description"
            rules={[
              {
                required: true,
                message: "Please provide a detailed description!",
              },
            ]}
          >
            <TextArea
              placeholder="Provide a detailed description of the incident..."
              autoSize={{ minRows: 4, maxRows: 8 }}
              showCount
              maxLength={500}
            />
          </Form.Item>

          <Form.Item
            label="Evidence Files"
            name="evidence"
            rules={[
              {
                required: true,
                message: "Please upload at least one evidence file!",
              },
            ]}
          >
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
              <UploadFile setFileList={setFileList} />
              <p className="text-sm text-gray-500 mt-2">
                Upload photos, documents, or other evidence related to your
                claim. Supported formats: JPG, PNG, PDF, DOC
              </p>
            </div>
          </Form.Item>

          <div className="flex justify-end gap-4 pt-4 border-t">
            <Button
              onClick={() => {
                form.resetFields();
                setFileList([]);
                setSelectedType(null);
              }}
              className="px-6"
            >
              Reset
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={isLoading}
              className="px-8 bg-blue-600 hover:bg-blue-700"
            >
              Submit Claim
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}
