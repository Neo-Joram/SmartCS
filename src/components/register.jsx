import React, { useContext, useState } from "react";
import {
  IdcardOutlined,
  KeyOutlined,
  LockOutlined,
  MailOutlined,
  PhoneOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Button, Form, Input, Flex, message, Radio } from "antd";
import { AppContext } from "../appProvider";
import { API_ENDPOINTS } from "../config/api";

export default function RegisterCpt(props) {
  const [form] = Form.useForm();
  const { postData } = useContext(AppContext);
  const [current, setCurrent] = useState(0);
  const [formData, setFormData] = useState({});

  const onFinish = async (values) => {
    const response = await postData(
      API_ENDPOINTS.USERS,
      {
        ...formData,
        ...values,
      },
      false
    );
    if (response?.status === "OK") {
      message.success(response.msg);
      form.resetFields();
      props?.setSwitchState(0);
    } else
      message.error(
        response.msg.includes("Duplicate entry") &&
          "Duplicate entry found! (Email | National ID)"
      );
  };

  function nextStep() {
    form
      .validateFields()
      .then((values) => {
        setFormData({ ...formData, ...values });
        setCurrent(current < 3 ? current + 1 : current);
      })
      .catch((errorInfo) => {
        console.log("Validation failed:", errorInfo);
      });
  }
  function prevStep() {
    setCurrent(current !== 0 && current - 1);
  }

  return (
    <div className="w-full">
      <Flex justify="space-between" align="center" className="pb-6">
        <p className="text-2xl text-left font-semibold">Sign up</p>
        <p>
          {current === 0
            ? "Names"
            : current === 1
            ? "Details"
            : current === 2
            ? "Password"
            : "Who"}
        </p>
      </Flex>

      <Form
        form={form}
        name="signup"
        initialValues={{
          remember: true,
        }}
        style={{}}
        size="large"
        onFinish={onFinish}
      >
        {current === 0 ? (
          <>
            <Form.Item
              name="fullName"
              rules={[
                {
                  required: true,
                  message: "Please input your Full Name!",
                },
              ]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="Full Name"
                variant="outlined"
              />
            </Form.Item>
            <Form.Item
              name="email"
              rules={[
                {
                  required: true,
                  message: "Please input your Email!",
                },
              ]}
            >
              <Input
                prefix={<MailOutlined />}
                placeholder="Email"
                variant="outlined"
              />
            </Form.Item>
          </>
        ) : current === 1 ? (
          <>
            <Form.Item
              name="phone"
              rules={[
                {
                  required: true,
                  message: "Please input your Phone!",
                },
              ]}
            >
              <Input
                prefix={<PhoneOutlined />}
                placeholder="phone"
                type="tel"
                variant="outlined"
                showCount="true"
                maxLength={10}
              />
            </Form.Item>
            <Form.Item
              name="nid"
              rules={[
                {
                  required: true,
                  message: "Please input National ID!",
                },
              ]}
            >
              <Input
                prefix={<IdcardOutlined />}
                placeholder="National ID"
                variant="outlined"
                type="number"
                showCount="true"
                maxLength={16}
              />
            </Form.Item>
          </>
        ) : current === 2 ? (
          <>
            <Form.Item
              name="password"
              rules={[
                {
                  required: true,
                  message: "Please type Password!",
                },
              ]}
              hasFeedback
            >
              <Input.Password prefix={<KeyOutlined />} placeholder="Password" />
            </Form.Item>
            <Form.Item
              name="passwordMatcher"
              dependencies={["password"]}
              hasFeedback
              rules={[
                {
                  required: true,
                  message: "Please repeat the password!",
                },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue("password") === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(
                      new Error(
                        "The new password that you entered do not match!"
                      )
                    );
                  },
                }),
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Repeat password"
              />
            </Form.Item>
          </>
        ) : (
          <>
            <Form.Item
              name="role"
              rules={[
                {
                  required: true,
                  message: "Please choose your role!",
                },
              ]}
            >
              <Radio.Group>
                <Radio value="PASSENGER"> Passenger </Radio>
                <Radio value="DRIVER"> Driver </Radio>
              </Radio.Group>
            </Form.Item>
          </>
        )}

        <Flex justify="space-between" align="center" className="pb-2">
          <span>
            You have an account?{" "}
            <a
              href="#signin"
              className="text-blue-800 cursor-pointer"
              onClick={() => props?.setSwitchState(0)}
            >
              Sign in!
            </a>
          </span>
        </Flex>

        <Form.Item>
          <Flex justify="space-between" align="center" gap={10}>
            <Button
              type="default"
              onClick={prevStep}
              className={`w-1/3 ${current === 0 && "hidden"}`}
            >
              Previous
            </Button>
            {current === 3 ? (
              <>
                <Button block type="primary" htmlType="submit">
                  Create
                </Button>
              </>
            ) : (
              <Button
                type="primary"
                onClick={nextStep}
                className={`${current > 0 ? "w-2/3" : "w-full"}`}
              >
                Next
              </Button>
            )}
          </Flex>
        </Form.Item>
      </Form>
    </div>
  );
}
