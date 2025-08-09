import {
  ExportOutlined,
  FilterOutlined,
  PlusOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { Button, Divider, Flex, List, Skeleton } from "antd";
import { useContext, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { AppContext } from "../../appProvider";
import { API_ENDPOINTS } from "../../config/api";

export default function Claim() {
  const { showDrawer } = useOutletContext();
  const { fetchData, isLoading, user } = useContext(AppContext);
  const [payload, setPayload] = useState([]);

  async function fetch() {
    if (!user?.id) return;

    try {
      const data = await fetchData(API_ENDPOINTS.CLAIMS_BY_USER(user.id));

      // Handle different response formats and null responses
      const claimsArray = Array.isArray(data)
        ? data
        : data?.data && Array.isArray(data.data)
        ? data.data
        : [];

      const processedClaims = claimsArray.map((element) => ({
        ...element,
        names: `${element.firstName || ""} ${element.lastName || ""}`.trim(),
        key: element.id,
      }));

      setPayload(processedClaims);
    } catch (error) {
      console.error("Error fetching user claims:", error);
      setPayload([]);
    }
  }

  useEffect(() => {
    if (user?.id) {
      fetch();
      // Set up polling for real-time updates
      const interval = setInterval(fetch, 30000); // Poll every 30 seconds
      return () => clearInterval(interval);
    }
    //eslint-disable-next-line
  }, [user]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-between items-baseline">
        <span className="text-2xl font-semibold">Your claims</span>
        <Button
          icon={<ReloadOutlined />}
          type="text"
          className="rounded-none tb:hidden lp:hidden ds:hidden"
          onClick={fetch}
        >
          Refresh
        </Button>
      </div>
      <Flex
        justify="space-between"
        align="center"
        className="border-t overflow-y-auto mb:-mt-2"
      >
        <Flex className="" align="center">
          <Button
            icon={<PlusOutlined />}
            type="text"
            className="py-5 rounded-none"
            onClick={() => showDrawer("add")}
          >
            New
          </Button>
          <Divider type="vertical" className="border h-4 bg-black/30" />
          <Button
            icon={<ReloadOutlined />}
            type="text"
            className="py-5 rounded-none mb:hidden"
            onClick={fetch}
            loading={isLoading}
          >
            Refresh
          </Button>
        </Flex>

        <Flex align="center" gap={4}>
          <Button
            icon={<FilterOutlined />}
            type="text"
            className="py-5 rounded-none hidden"
            // onClick={clearFilters}
          >
            Clear filters
          </Button>
          <Button
            icon={<ExportOutlined />}
            type="text"
            className="py-5 rounded-none"
            onClick={() =>
              showDrawer("export", {}, { data: [...payload], type: "Claims" })
            }
          >
            Download PDF
          </Button>
        </Flex>
      </Flex>

      <List
        className="demo-loadmore-list"
        loading={isLoading}
        itemLayout="horizontal"
        dataSource={payload}
        renderItem={(item) => (
          <List.Item onClick={() => showDrawer("review", { item })}>
            <Skeleton avatar title={false} loading={item.loading} active>
              <List.Item.Meta
                title={<a href="#a">{item.title}</a>}
                description={
                  <span className="line-clamp-2">{item.description}</span>
                }
                style={{ textAlign: "justify" }}
              />
            </Skeleton>
          </List.Item>
        )}
      />
    </div>
  );
}
