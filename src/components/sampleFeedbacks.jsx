import { Table, Rate, Spin, message } from "antd";
import { useContext, useEffect, useState } from "react";
import { AppContext } from "../appProvider";
import { API_ENDPOINTS } from "../config/api";
import moment from "moment";

export default function SampleFeedbacks() {
  const { fetchData, isLoading } = useContext(AppContext);
  const [feedbacks, setFeedbacks] = useState([]);

  const columns = [
    {
      title: "User",
      dataIndex: ["user", "fullName"],
      key: "user",
      render: (text) => text || "Anonymous",
    },
    {
      title: "Rating",
      dataIndex: "rating",
      key: "rating",
      render: (rating) => <Rate disabled defaultValue={rating || 0} />,
    },
    {
      title: "Comment",
      dataIndex: "comment",
      key: "comment",
      render: (text) =>
        text
          ? text.length > 50
            ? text.substring(0, 50) + "..."
            : text
          : "No comment",
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => moment(date).format("MMM DD, YYYY"),
    },
  ];

  const fetchFeedbacks = async () => {
    try {
      const data = await fetchData(API_ENDPOINTS.FEEDBACKS);
      if (data) {
        setFeedbacks(
          data
            .slice(0, 5)
            .map((feedback) => ({ ...feedback, key: feedback.id }))
        );
      }
    } catch (error) {
      message.error("Failed to fetch feedbacks");
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  if (isLoading) {
    return <Spin size="small" />;
  }

  return (
    <Table
      dataSource={feedbacks}
      columns={columns}
      pagination={false}
      size="small"
    />
  );
}
