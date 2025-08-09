import { Button, Form, Input, message } from "antd";
import React, { useContext } from "react";
import { AppContext } from "../appProvider";
import { API_ENDPOINTS } from "../config/api";

export default function AddHospital() {
  const [form] = Form.useForm();
  const { postData, fetchHospitalData } = useContext(AppContext);

  const onFinish = async (values) => {
    const response = await postData(API_ENDPOINTS.USERS, {
      ...values,
      role: "HOSPITAL",
    });
    if (response?.status === "OK") {
      message.success(response.msg);
      fetchHospitalData();
      form.resetFields();
    } else
      message.error(
        response.msg.includes("Duplicate entry") &&
          "Duplicate entry found! (Email | Hospital name)"
      );
  };

  return (
    <div>
      <div className="pb-6 text-left w-full">
        <span className="text-justify text-gray-600">
          Lorem ipsum dolor sit amet consectetur, adipisicing elit. Culpa
          delectus facilis accusantium iste vero tempora mollitia unde
          consequatur. Perferendis quibusdam eum atque reprehenderit ea cum
          nesciunt quidem vel tempore praesentium.
        </span>
      </div>

      <Form
        form={form}
        layout="vertical"
        requiredMark="optional"
        className="space-y-3"
        onFinish={onFinish}
      >
        <Form.Item
          label="Hospital Name"
          name="hospitalName"
          rules={[
            {
              required: true,
              message: "Please type hospital name!",
            },
          ]}
        >
          <Input placeholder="input placeholder" />
        </Form.Item>
        <Form.Item
          label="Representative"
          name="fullName"
          rules={[
            {
              required: true,
              message: "Please type admin names!",
            },
          ]}
        >
          <Input placeholder="Admin names" />
        </Form.Item>
        <Form.Item
          label="Admin email"
          name="email"
          rules={[
            {
              required: true,
              message: "Please type admin email!",
            },
          ]}
        >
          <Input placeholder="Admin's email" />
        </Form.Item>
        <Form.Item
          label="Phone number"
          name="phone"
          rules={[
            {
              required: true,
              message: "Please type admin's phone!",
            },
          ]}
        >
          <Input placeholder="Admin's phone" />
        </Form.Item>
        <Form.Item
          label="Password"
          name="password"
          rules={[
            {
              required: true,
              message: "Please type admin password!",
            },
          ]}
          hasFeedback
        >
          <Input.Password />
        </Form.Item>
        <Form.Item
          label="Repeat Password"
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
                  new Error("The new password that you entered do not match!")
                );
              },
            }),
          ]}
        >
          <Input.Password />
        </Form.Item>

        <Form.Item className="text-left">
          <Button htmlType="submit" className="px-6 bg-teal-900 text-white">
            Submit
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}
