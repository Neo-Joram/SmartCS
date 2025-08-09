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

  const news = [
    {
      title: "New office opening",
      description:
        "We are excited to announce the opening of our new office in downtown.",
      author: "Jane Doe",
      image: imgURL,
    },
    {
      title: "Employee of the month",
      description:
        "Congratulations to John Smith for being the employee of the month.",
      author: "HR Team",
      image: imgURL,
    },
    {
      title: "Annual company picnic",
      description: "Join us for our annual company picnic at the central park.",
      author: "Event Coordinator",
      image: imgURL,
    },
    {
      title: "New product launch",
      description: "We are thrilled to launch our new product line next month.",
      author: "Marketing Team",
      image: imgURL,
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
          <span className="text-2xl font-semibold">Company news</span>
        </div>

        <Flex className="grid grid-cols-1 mb:grid-cols-1 tb:grid-cols-2 lp:grid-cols-2 ds:grid-cols-3 gap-4 py-4">
          {news.map((item, index) => (
            <>
              <Flex className="gap-3" key={index}>
                <div className="w-32">
                  <Image src={item.image} style={{ borderRadius: 6 }} />
                </div>
                <Flex vertical className="w-3/4 text-left gap-1">
                  <span className="line-clamp-2 font-semibold">
                    {item.title}
                  </span>
                  <span className="line-clamp-1 text-xs text-gray-500">
                    {item.description}
                  </span>
                  <small className="font-semibold">{item.author}</small>
                </Flex>
              </Flex>
              <Divider
                type="horizontal"
                className="my-0 bg-black/10 hidden mb:block"
              />
            </>
          ))}
        </Flex>
      </div>
    </div>
  );
}
