import { Table, Tag, Spin, message } from "antd";
import { useContext, useEffect, useState } from "react";
import { AppContext } from "../appProvider";
import { API_ENDPOINTS } from "../config/api";
import moment from "moment";

export default function SampleClaims() {
  const { fetchData, isLoading } = useContext(AppContext);
  const [claims, setClaims] = useState([]);

  const columns = [
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      render: (text) => text || "N/A",
    },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      render: (type) => (
        <Tag color={type === "EMERGENCY_V" ? "red" : "blue"}>
          {type || "N/A"}
        </Tag>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag
          color={
            status === "PENDING"
              ? "orange"
              : status === "APPROVED"
              ? "green"
              : status === "REJECTED"
              ? "red"
              : "blue"
          }
        >
          {status || "PENDING"}
        </Tag>
      ),
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => moment(date).format("MMM DD, YYYY"),
    },
  ];

  const fetchClaims = async () => {
    try {
      const data = await fetchData(API_ENDPOINTS.CLAIMS);
      if (data) {
        setClaims(
          data.slice(0, 5).map((claim) => ({ ...claim, key: claim.id }))
        );
      }
    } catch (error) {
      message.error("Failed to fetch claims");
    }
  };

  useEffect(() => {
    fetchClaims();
  }, []);

  if (isLoading) {
    return <Spin size="small" />;
  }

  return (
    <Table
      dataSource={claims}
      columns={columns}
      pagination={false}
      size="small"
    />
  );
}
