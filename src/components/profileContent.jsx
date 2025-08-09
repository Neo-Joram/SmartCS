import { LogoutOutlined } from "@ant-design/icons";
import { Button, Flex, Typography } from "antd";
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../appProvider";
import Cookies from "js-cookie";
import axios from "axios";

const { Text } = Typography;

export default function ProfileContent() {
  const { user } = useContext(AppContext);
  const navigate = useNavigate();

  async function logout() {
    try {
      const token = Cookies.get("accessor");
      if (token) {
        await axios.post(
          process.env.REACT_APP_SERVER_URL + "/logout",
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            withCredentials: true,
          }
        );
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      Cookies.remove("accessor");
      window.location.reload();
    }
  }
  return (
    <div className="w-80">
      <Flex align="baseline" justify="space-between">
        <span className="font-semibold">SmartClaimSystem</span>
        <Button icon={<LogoutOutlined />} onClick={logout}></Button>
      </Flex>

      <Flex className="p-4" align="center" gap={8}>
        <div className="text-4xl p-3 rounded-full border border-gray-400 flex items-center justify-center font-semibold">
          NJ
        </div>
        <Flex vertical gap={1}>
          <span className="font-semibold">{user?.fullName}</span>
          <Text
            copyable={{
              text: user?.email,
            }}
            className="text-xs"
          >
            {user?.email}
          </Text>
        </Flex>
      </Flex>
      <div className="text-right hidden">
        <Button
          type="link"
          onClick={() => navigate("/profile")}
          className="text-xs"
        >
          View account
        </Button>
      </div>
    </div>
  );
}
