import {
  FileAddOutlined,
  IssuesCloseOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { Avatar, Button, Card, Divider, Flex, Image, message, Tag } from "antd";
import moment from "moment";
import { useContext, useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { AppContext } from "../../appProvider";
import { API_ENDPOINTS } from "../../config/api";

export default function DrHome() {
  const { showDrawer } = useOutletContext();
  const navigate = useNavigate();
  const { fetchData, user, isLoading } = useContext(AppContext);
  const [payload, setPayload] = useState([]);

  async function fetchUserClaims() {
    try {
      if (!user?.id) return;

      const data = await fetchData(API_ENDPOINTS.CLAIMS_BY_USER(user.id));
      if (!data) return;

      setPayload(
        data.map((element) => ({
          ...element,
          key: element.id,
        }))
      );
    } catch (error) {
      message.error("Failed to fetch claims");
    }
  }

  useEffect(() => {
    if (user?.id) {
      fetchUserClaims();
      // Set up polling for real-time updates
      const interval = setInterval(fetchUserClaims, 30000); // Poll every 30 seconds
      return () => clearInterval(interval);
    }
    //eslint-disable-next-line
  }, [user]);

  const imgURL =
    "https://images.pexels.com/photos/125514/pexels-photo-125514.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1";

  const aboutUsInfo = [
    {
      title: "About SmartClaimSystem",
      description:
        "SmartClaimSystem is Rwanda's leading transport claims management platform, designed to provide efficient, transparent, and fair resolution of transport-related issues.",
      icon: "🏛️",
      category: "Platform Overview",
    },
    {
      title: "Our Mission",
      description:
        "To revolutionize transport claim management in Rwanda by providing a digital platform that ensures quick, fair, and transparent resolution of claims.",
      icon: "🎯",
      category: "Mission & Vision",
    },
    {
      title: "24/7 Support",
      description:
        "Our dedicated support team is available around the clock to assist you with any questions or concerns about your claims.",
      icon: "🕐",
      category: "Customer Support",
    },
    {
      title: "Secure & Reliable",
      description:
        "Your data is protected with enterprise-grade security, and our platform maintains 99.9% uptime for your peace of mind.",
      icon: "🔒",
      category: "Security & Trust",
    },
    {
      title: "Partnership with RURA",
      description:
        "Officially partnered with Rwanda Utilities Regulatory Authority to ensure compliance and regulatory oversight of all claims.",
      icon: "🤝",
      category: "Official Partnership",
    },
    {
      title: "Fast Resolution",
      description:
        "Most claims are processed within 48-72 hours, with emergency claims receiving priority handling for immediate resolution.",
      icon: "⚡",
      category: "Service Guarantee",
    },
  ];

  return (
    <div className="flex mb:block gap-4 justify-between">
      <div className="w-full">
        <Flex className="h-60 mx-32 mb:mx-0 tb:mx-16 lp:mx-24 ds:h-80 gap-2 overflow-hidden mb:flex-col mb:h-auto">
          <Image
            src={imgURL}
            className="aspect-video w-full mb:w-full"
            style={{ borderRadius: 6 }}
          />
          <div className="mb:hidden tb:hidden">
            <Image
              src={imgURL}
              className="aspect-video w-full"
              style={{ borderRadius: 6 }}
            />
          </div>
        </Flex>

        <div className="text-left flex flex-col gap-1 mt-10">
          <div className="flex justify-between items-center">
            <span className="text-2xl font-semibold">
              Your claims ({payload.length})
            </span>
            <Button
              icon={<ReloadOutlined />}
              onClick={fetchUserClaims}
              loading={isLoading}
              size="small"
            >
              Refresh
            </Button>
          </div>
        </div>
        <Flex
          align="center"
          justify="space-between"
          className="w-full border-t"
        >
          <Button
            icon={<FileAddOutlined />}
            type="text"
            className="py-5 rounded-none"
            onClick={() => showDrawer("add")}
          >
            New Claim
          </Button>
          <Button
            type="text"
            className="py-5 rounded-none"
            variant="link"
            onClick={() => navigate("/claims")}
          >
            See all
          </Button>
        </Flex>

        <div className="grid grid-cols-1 mb:grid-cols-1 tb:grid-cols-2 lp:grid-cols-3 ds:grid-cols-4 gap-4 mb:gap-3 py-4">
          {payload.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              <div className="bg-gray-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <IssuesCloseOutlined className="text-4xl text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No claims found</h3>
              <p className="text-gray-600 mb-4">
                Click "New Claim" to create your first claim.
              </p>
              <Button
                type="primary"
                icon={<FileAddOutlined />}
                onClick={() => showDrawer("add")}
              >
                Create New Claim
              </Button>
            </div>
          ) : (
            payload.slice(0, 8).map((item, index) => (
              <Card
                key={index}
                hoverable
                onClick={() => showDrawer("review", { item })}
                className="transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
                cover={
                  <div className="flex items-center justify-center bg-gradient-to-r from-blue-200 to-blue-400 py-2">
                    <Avatar
                      size={40}
                      icon={<IssuesCloseOutlined />}
                      className="bg-white text-blue-500 shadow-lg"
                    />
                  </div>
                }
              >
                <Card.Meta
                  title={
                    <div className="flex justify-between items-start mb-2">
                      <span className="truncate font-semibold text-gray-800">
                        {item.title}
                      </span>
                      <Tag
                        color={
                          item.status === "PENDING"
                            ? "orange"
                            : item.status === "APPROVED"
                            ? "green"
                            : item.status === "REJECTED"
                            ? "red"
                            : "blue"
                        }
                        className="ml-1 font-medium"
                      >
                        {item.status}
                      </Tag>
                    </div>
                  }
                  description={
                    <div>
                      <p className="line-clamp-2 text-gray-600 mb-3">
                        {item.description}
                      </p>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500">
                          {moment(item.createdAt).format("MMM DD, YYYY")}
                        </span>
                        <span className="text-xs text-blue-500 font-medium">
                          View Details →
                        </span>
                      </div>
                    </div>
                  }
                />
              </Card>
            ))
          )}
        </div>

        <div className="text-left flex flex-col gap-1 mt-10 mb-2 pb-2 border-b">
          <span className="text-2xl font-semibold">About SmartClaimSystem</span>
          <span className="text-sm text-gray-600">
            Learn more about our platform and services
          </span>
        </div>

        <div className="grid grid-cols-1 mb:grid-cols-1 tb:grid-cols-2 lp:grid-cols-2 ds:grid-cols-3 gap-4 py-4">
          {aboutUsInfo.map((item, index) => (
            <Card
              key={index}
              hoverable
              className="transition-all duration-300 hover:shadow-lg hover:-translate-y-1 border-l-4 border-blue-400"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{item.icon}</span>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800 line-clamp-1">
                      {item.title}
                    </h3>
                    <span className="text-xs text-blue-600 font-medium">
                      {item.category}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 text-justify line-clamp-3">
                  {item.description}
                </p>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg border border-blue-200">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-2xl">📞</span>
            <h3 className="text-lg font-semibold text-gray-800">Need Help?</h3>
          </div>
          <p className="text-sm text-gray-700 mb-3">
            If you have any questions or need assistance with your claims, our
            support team is here to help.
          </p>
          <div className="flex flex-wrap gap-2 text-xs">
            <Tag color="blue">Email: support@smartclaimsystem.rw</Tag>
            <Tag color="green">Phone: +250 788 123 456</Tag>
            <Tag color="purple">Hours: 24/7</Tag>
          </div>
        </div>
      </div>
    </div>
  );
}
