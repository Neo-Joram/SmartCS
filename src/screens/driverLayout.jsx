import React, { useState, useContext, useEffect } from "react";
import { Avatar, Drawer, Flex, Layout, Popover, theme, Badge } from "antd";
import {
  BellOutlined,
  EllipsisOutlined,
  IssuesCloseOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  AdvancedSearch,
  ClaimReview,
  ExportReport,
  NewClaim,
  ProfileContent,
  ThemeToggle,
} from "../components";
import Notifications from "../components/notifications";
import { useTheme } from "../contexts/ThemeContext";
import { Outlet } from "react-router-dom";
import AdvancedMenu from "../components/advancedMenu";
import { driverMenu } from "../assets/dummy";
import { AppContext } from "../appProvider";
import { API_ENDPOINTS } from "../config/api";

const { Header, Footer } = Layout;

export default function DriverLayout() {
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();
  const { isDarkMode } = useTheme();
  const { fetchData, user } = useContext(AppContext);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolling, setScrolling] = useState(false);
  const [drawerItem, setDrawerItem] = useState({});
  const [exportItems, setExportItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Handle window resize for responsive drawer
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleScroll = (e) => {
    const scrollTop = e.target.scrollTop;
    setScrolling(scrollTop > 0);
  };

  const [open, setOpen] = useState(false);
  const [drawerTitle, setDrawerTitle] = useState("Do some action");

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

  const showDrawer = (action, item, items) => {
    setOpen(true);
    setDrawerItem(item);
    setExportItems(items);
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

  return (
    <Layout className="h-screen w-full">
      <Header
        style={{
          display: "flex",
          alignItems: "center",
        }}
        className="mb:px-4 mb:h-12 mb:w-full"
      >
        <Flex
          align="center"
          justify="space-between"
          className="ds:pr-6 w-full mb:px-0 mb:h-12"
        >
          <Flex align="center" gap={24}>
            <Flex align="center" className="cursor-pointer">
              <IssuesCloseOutlined className="text-2xl text-lime-400" />
              <span className="text-lg font-bold text-white/80">SmartCS</span>
            </Flex>
            <div className="mb:hidden">
              <AdvancedMenu items={driverMenu} />
            </div>
          </Flex>
          <Flex align="center" gap={10}>
            <AdvancedSearch setSearchQuery={setSearchQuery} />
            <ThemeToggle />
            <Popover
              placement="bottom"
              content={<Notifications onClaimClick={handleClaimClick} />}
              trigger="click"
              getPopupContainer={() => document.body}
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
              content={<AdvancedMenu items={driverMenu} />}
              trigger="click"
              getPopupContainer={() => document.body}
            >
              <Avatar
                size={32}
                icon={<EllipsisOutlined />}
                className="bg-black/10 cursor-pointer"
              />
            </Popover>
            <Popover
              content={<ProfileContent />}
              trigger="click"
              placement="bottomRight"
              getPopupContainer={() => document.body}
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
        <Layout className="relative w-full min-h-[92vh] overflow-auto">
          <div
            style={{
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
            onScroll={handleScroll}
            className={`px-6 pb-6 mb:px-4 ${
              scrolling ? "pt-0" : "pt-6"
            } mx-12 mt-6 mb:mx-2 mb:mt-2 z-0`}
          >
            <Outlet context={{ searchQuery, showDrawer }} />
          </div>
          <Footer
            style={{
              textAlign: "center",
              bottom: 0,
            }}
          >
            Smart Claim System ©{new Date().getFullYear()} Created by Yoramu
          </Footer>
        </Layout>

        <Drawer
          title={drawerTitle}
          closable={true}
          onClose={onClose}
          open={open}
          getContainer={false}
          placement="right"
          className="border-none"
          width={isMobile ? "95%" : "450"}
          zIndex={1000}
          maskClosable={true}
          destroyOnClose={true}
        >
          {drawerTitle.includes("Create") ? (
            <NewClaim />
          ) : drawerTitle.includes("Export") ? (
            <ExportReport items={exportItems} />
          ) : (
            <ClaimReview claim={drawerItem} />
          )}
        </Drawer>
      </Layout>
    </Layout>
  );
}
