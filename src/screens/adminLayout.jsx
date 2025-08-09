import {
  BellOutlined,
  IssuesCloseOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SettingOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Badge,
  Button,
  Drawer,
  Flex,
  Layout,
  Menu,
  Popover,
  theme,
} from "antd";
import React, { useState, useContext, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { adminMenu } from "../assets/dummy";
import {
  AddHospital,
  AdvancedSearch,
  DeleteData,
  ProfileContent,
  ClaimReview,
  ExportReport,
  Settings,
  ThemeToggle,
} from "../components";
import Notifications from "../components/notifications";
import { useTheme } from "../contexts/ThemeContext";
import { AppContext } from "../appProvider";
import { API_ENDPOINTS } from "../config/api";

const { Header, Sider, Content } = Layout;

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolling, setScrolling] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { isDarkMode } = useTheme();
  const { fetchData, user } = useContext(AppContext);
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  const location = useLocation();
  const activeKey = adminMenu.reduce((selectedKey, item) => {
    if (item.link && location.pathname.includes(item.link)) {
      return item.key;
    }

    if (item.children) {
      const childKey = item.children.find((child) =>
        location.pathname.includes(child.link)
      )?.key;

      return childKey || selectedKey;
    }

    return selectedKey;
  }, "1");

  const handleScroll = (e) => {
    const scrollTop = e.target.scrollTop;
    setScrolling(scrollTop > 0);
  };

  const [open, setOpen] = useState(false);
  const [drawerTitle, setDrawerTitle] = useState("Do some action");
  const [drawerAction, setDrawerAction] = useState("review");
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [exportData, setExportData] = useState([]);
  const [exportDataType, setExportDataType] = useState(null);

  const showDrawer = (action, data = null) => {
    setOpen(true);
    setDrawerAction(action);
    if (data?.item) {
      setSelectedClaim(data.item);
    }
    if (data?.items) {
      setExportData(data.items);
    }
    if (data?.dataType) {
      setExportDataType(data.dataType);
    }
    const currentPage = location.pathname.split("/")[2];
    if (action === "review") {
      setDrawerTitle("Review & Manage " + currentPage);
    } else if (action === "add") {
      setDrawerTitle(
        "Add New " +
          currentPage?.charAt(0).toUpperCase() +
          currentPage?.slice(1)
      );
    } else if (action === "delete") {
      setDrawerTitle("Delete " + currentPage);
    } else if (action === "export") {
      setDrawerTitle(
        "📊 Export " +
          (currentPage === "reports" ? "Analytics Report" : currentPage)
      );
    } else {
      setDrawerTitle("Action: " + currentPage);
    }
  };
  const onClose = () => {
    setOpen(false);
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
              Admin Dashboard
            </span>
          </Flex>
          <AdvancedSearch setSearchQuery={setSearchQuery} />
          <Flex align="center" gap={10}>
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
                  className="bg-black/10 cursor-pointer"
                />
              </Badge>
            </Popover>
            <Popover
              placement="bottomRight"
              content={<Settings />}
              trigger="click"
              overlayStyle={{ zIndex: 1050 }}
            >
              <Avatar
                size={32}
                icon={<SettingOutlined />}
                className="bg-black/10 cursor-pointer"
              />
            </Popover>
            <Popover
              placement="bottomRight"
              content={<ProfileContent />}
              trigger="click"
              overlayStyle={{ zIndex: 1050 }}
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
          <Menu
            defaultSelectedKeys={activeKey}
            mode="inline"
            items={adminMenu}
            className="text-left mt-3 bg-transparent"
          />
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
          className="border-none"
          width={"450"}
          zIndex={1000}
        >
          {drawerAction === "add" ? (
            <AddHospital />
          ) : drawerAction === "delete" ? (
            <DeleteData />
          ) : drawerAction === "export" ? (
            <ExportReport
              dataType={exportDataType || location.pathname.split("/")[2]}
              items={exportData}
            />
          ) : (
            <ClaimReview claim={{ item: selectedClaim }} />
          )}
        </Drawer>
      </Layout>
    </Layout>
  );
}
