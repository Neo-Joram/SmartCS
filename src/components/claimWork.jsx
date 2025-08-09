import { Button, Collapse, Flex, Form, Input, message, Tag } from "antd";
import TextArea from "antd/es/input/TextArea";
import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import UploadFile from "./uploadFile";
import { AppContext } from "../appProvider";
import { API_ENDPOINTS } from "../config/api";

export default function ClaimWork({ claim }) {
  const [internalTitleForm] = Form.useForm();
  const [resolutionForm] = Form.useForm();
  const { putData, fetchHospitalData } = useContext(AppContext);
  const [fileList, setFileList] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitBtnRef = React.useRef(null);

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
                  <ul className="p-3 bg-slate-50 space-y-3">
                    {claim?.evidences?.length > 0 ? (
                      claim.evidences.map((evidence, index) => (
                        <li key={index}>
                          <Link to={"#evidence"} target="_blank">
                            {evidence}
                          </Link>
                        </li>
                      ))
                    ) : (
                      <li className="text-gray-500 italic">
                        No evidences provided
                      </li>
                    )}
                  </ul>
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

                      <ul className="p-3 space-y-3">
                        <span className="text-lg">Attachments</span>
                        {claim?.evidences?.length > 0 ? (
                          claim.evidences.map((evidence, index) => (
                            <li key={index}>
                              <Link
                                to={"#evidence"}
                                target="_blank"
                                variant="link"
                              >
                                {evidence}
                              </Link>
                            </li>
                          ))
                        ) : (
                          <li className="text-gray-500 italic">
                            No attachments
                          </li>
                        )}
                      </ul>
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
            <Button onClick={() => submitBtnRef.current.click()} disabled={isResolved || isSubmitting}>
              Resolve
            </Button>
          </Flex>

          <Form
            form={resolutionForm}
            onFinish={handleResolve}
            requiredMark="optional"
            layout="vertical"
            className="px-2" disabled={isResolved}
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

            <Form.Item label="Attach files">
              <UploadFile setFileList={setFileList} disabled={isSubmitting} />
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
    </div>
  );
}
