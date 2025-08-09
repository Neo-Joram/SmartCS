import { LockOutlined, UserOutlined } from "@ant-design/icons";
import { Button, Flex, Form, Input, message } from "antd";
import Cookies from "js-cookie";
import React, { useContext } from "react";
import { AppContext } from "../appProvider";
import { API_ENDPOINTS } from "../config/api";

export default function LoginCpt(props) {
  const { postData } = useContext(AppContext);

  const onFinish = async (values) => {
    const response = await postData(API_ENDPOINTS.AUTH, values, false);

    if (response.token) {
      Cookies.set("accessor", response.token, {
        expires: 1, // 1 day
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
      });
      setTimeout(() => {
        window.location.replace("/");
      }, 200);
    } else {
      message.error(response.error);
    }
  };

  return (
    <div className="w-full">
      <p className="text-2xl text-left pb-4 font-semibold">Sign in</p>

      <Form
        name="login"
        initialValues={{
          remember: true,
        }}
        style={{}}
        size="large"
        onFinish={onFinish}
      >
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
            prefix={<UserOutlined />}
            type="email"
            placeholder="email"
            variant="outlined"
          />
        </Form.Item>

        <Form.Item
          name="password"
          rules={[
            {
              required: true,
              message: "Please input your Password!",
            },
          ]}
        >
          <Input
            prefix={<LockOutlined />}
            type="password"
            placeholder="Password"
          />
        </Form.Item>
        <Flex justify="space-between" align="center" className="pb-2">
          <span>
            No account?{" "}
            <a
              href="#signup"
              className="text-blue-800 cursor-pointer"
              onClick={() => props?.setSwitchState(1)}
            >
              Create one!
            </a>
          </span>
          <span>Forgot password</span>
        </Flex>

        <Form.Item>
          <Button block type="primary" htmlType="submit">
            Log in
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}
