import React, { useState, useContext, useEffect } from "react";
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  IssuesCloseOutlined,
  BellOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Badge,
  Button,
  Drawer,
  Flex,
  Layout,
  Popover,
  theme,
} from "antd";
import { hospitalMenu } from "../assets/dummy";
import { Link, Outlet, useLocation } from "react-router-dom";
import {
  AdvancedSearch,
  ProfileContent,
  ThemeToggle,
  NewClaim,
  ClaimReview,
  ExportReport,
} from "../components";
import Notifications from "../components/notifications";
import { useTheme } from "../contexts/ThemeContext";
import { AppContext } from "../appProvider";
import { API_ENDPOINTS } from "../config/api";
const { Header, Sider, Content } = Layout;

export default function HospitalLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolling, setScrolling] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { isDarkMode } = useTheme();
  const { fetchData, user } = useContext(AppContext);
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const path = useLocation().pathname;

  const [open, setOpen] = useState(false);
  const [drawerTitle, setDrawerTitle] = useState("Do some action");
  const [drawerAction, setDrawerAction] = useState("review");
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [exportData, setExportData] = useState([]);

  const showDrawer = (action, data = null) => {
    setOpen(true);
    setDrawerAction(action);
    if (data?.item) {
      setSelectedClaim(data.item);
    }
    if (data?.items) {
      setExportData(data.items);
    }
    if (action === "review") {
      setDrawerTitle("Review & Manage claim");
    } else if (action === "add") {
      setDrawerTitle("Create new claim");
    } else {
      setDrawerTitle("Export claims");
    }
  };
  const onClose = () => {
    setOpen(false);
  };

  const handleScroll = (e) => {
    const scrollTop = e.target.scrollTop;
    setScrolling(scrollTop > 0);
  };

  // Load unread notification count
  useEffect(() => {
    const loadUnreadCount = async () => {
      if (user?.id) {
        try {
          const count = await fetchData(
            `${API_ENDPOINTS.NOTIFICATIONS}/unread-count/${user.id}`
          );
          setUnreadCount(count || 0);
        } catch (error) {
          console.error("Error loading unread count:", error);
        }
      }
    };

    loadUnreadCount();
    // Poll for updates every 30 seconds
    const interval = setInterval(loadUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [user, fetchData]);

  const handleClaimClick = (claim) => {
    showDrawer("review", { item: claim });
  };

  return (
    <Layout className="h-screen">
      <Header
        className="bg-slate-600 flex gap-2 w-full"
        style={{
          padding: 0,
        }}
      >
        <div
          className={`px-6 h-[64px] bg-slate-600 flex items-center ${
            collapsed ? "justify-center" : "w-52"
          }`}
        >
          <Flex align="center" gap={4}>
            <IssuesCloseOutlined className="text-2xl text-lime-400" />
            {collapsed ? null : (
              <span className="text-lg font-bold text-white/80">SmartCS</span>
            )}
          </Flex>
        </div>
        <Flex align="center" justify="space-between" className="pr-6 w-full">
          <Flex align="center">
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{
                fontSize: "16px",
                width: 64,
                height: 64,
                color: "white",
              }}
            />
            <span className="text-md font-semibold text-white/80">
              Hospital Admin Center
            </span>
          </Flex>
          <AdvancedSearch setSearchQuery={setSearchQuery} />
          <Flex align="center" gap={4}>
            <ThemeToggle />
            <Popover
              placement="bottomRight"
              content={<Notifications onClaimClick={handleClaimClick} />}
              trigger="click"
              overlayStyle={{ zIndex: 1050 }}
            >
              <Badge count={unreadCount} size="small">
                <Avatar
                  size={32}
                  icon={<BellOutlined />}
                  className="cursor-pointer"
                />
              </Badge>
            </Popover>
            <Popover
              placement="bottomRight"
              content={<ProfileContent />}
              trigger="click"
            >
              <Avatar
                size={32}
                icon={<UserOutlined />}
                className="cursor-pointer"
              />
            </Popover>
          </Flex>
        </Flex>
      </Header>
      <Layout className="relative w-full h-[92vh] overflow-hidden">
        <Sider
          trigger={null}
          collapsible
          collapsed={collapsed}
          className="bg-gray-50 w-52"
        >
          <div className="flex flex-col gap-1 mx-1 pb-4 mt-4">
            {hospitalMenu.map((item, index) => (
              <Link
                to={item.link}
                key={index}
                className={`${
                  path.includes(item.label.toLowerCase()) ? "bg-blue-200" : ""
                } px-6 py-2.5 rounded-lg flex items-center gap-2 hover:bg-gray-100`}
              >
                {item.icon} <span>{collapsed ? "" : item.label}</span>
              </Link>
            ))}
          </div>
        </Sider>
        <Content
          style={{
            minHeight: 280,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
            overflow: "auto",
            paddingLeft: "24px",
            paddingRight: "24px",
            paddingBottom: "24px",
            paddingTop: scrolling ? "0" : "24px",
          }}
          onScroll={handleScroll}
        >
          <Outlet context={{ searchQuery, showDrawer }} />
        </Content>

        <Drawer
          title={drawerTitle}
          closable={true}
          onClose={onClose}
          open={open}
          getContainer={false}
          className="border-none"
          width={drawerAction === "add" ? 600 : 450}
        >
          {drawerAction === "add" ? (
            <NewClaim />
          ) : drawerAction === "export" ? (
            <ExportReport dataType="claims" items={exportData} />
          ) : (
            <ClaimReview claim={{ item: selectedClaim }} />
          )}
        </Drawer>
      </Layout>
    </Layout>
  );
}
