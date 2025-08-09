import {
  CloseOutlined,
  LockOutlined,
  MenuOutlined,
  MessageOutlined,
  SettingOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Avatar, Button, Flex, Layout, Menu, theme } from "antd";
import React, { useContext, useState } from "react";
import { useMediaQuery } from "react-responsive";
import { Outlet, useNavigate } from "react-router-dom";
import { AppContext } from "../../appProvider";

const { Sider } = Layout;

export default function Profile() {
  const mobile = useMediaQuery({ maxWidth: 800 });
  const { user } = useContext(AppContext);
  const {
    token: { colorBgContainer },
  } = theme.useToken();
  const navigate = useNavigate();
  const [showSider, setShowSider] = useState(false);

  const items2 = [
    { key: "1", icon: <UserOutlined />, label: "Overview", value: "overview" },
    {
      key: "2",
      icon: <LockOutlined />,
      label: "Security Info",
      value: "security-info",
    },
    {
      key: "3",
      icon: <SettingOutlined />,
      label: "Settings",
      value: "settings",
    },
    { type: "divider" },
    {
      key: "5",
      icon: <MessageOutlined />,
      label: "Give Feedback",
      value: "give-feedback",
    },
  ];

  const handleShowSider = () => {
    setShowSider(!showSider);
  };

  return (
    <Layout className="flex mb:gap-0">
      {mobile ? (
        <Button
          icon={showSider ? <CloseOutlined /> : <MenuOutlined />}
          onClick={handleShowSider}
          className="mb:absolute mb:top-1 mb:left-1 z-0"
        />
      ) : null}
      <Sider
        style={{
          background: colorBgContainer,
          borderRight: "1px solid #f0f0f0",
        }}
        width={mobile ? "260" : "20%"}
        className={`mb:absolute mb:left-2 mb:top-10 ${
          showSider ? "" : "mb:hidden"
        } mb:px-2 mb:z-50 mb:shadow-xl mb:py-4 mb:rounded-b-md`}
      >
        <div className="flex flex-col items-center gap-4">
          <Flex className="w-full items-center gap-4">
            <Avatar size={58} icon={<UserOutlined />} />
            <div className="text-left">
              <h2>{user?.fullName || "User"}</h2>
              <span className="text-gray-500">{user?.role || "Driver"}</span>
            </div>
          </Flex>

          <Menu
            mode="inline"
            defaultSelectedKeys={["1"]}
            style={{
              height: "100%",
              textAlign: "left",
            }}
            items={items2}
            onClick={(e) => {
              navigate(e.item.props.value);
              handleShowSider();
            }}
          />
        </div>
      </Sider>
      <Layout style={{ background: colorBgContainer }}>
        <Outlet />
      </Layout>
    </Layout>
  );
}
