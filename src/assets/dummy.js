import {
  AliwangwangOutlined,
  CarOutlined,
  DashboardOutlined,
  FileOutlined,
  FileSyncOutlined,
  FrownOutlined,
  UsergroupAddOutlined,
  UserOutlined,
  DotChartOutlined,
} from "@ant-design/icons";
import { Flex } from "antd";
import { Link } from "react-router-dom";
import React from "react";

export const adminMenu = [
  {
    label: <Link to={"home"}>Home</Link>,
    link: "home",
    icon: <DashboardOutlined style={{ fontSize: 20 }} />,
    key: "1",
  },
  {
    label: "Users",
    link: "users",
    icon: <UserOutlined style={{ fontSize: 20 }} />,
    key: "2",
    children: [
      {
        label: <Link to={"users"}>Active users</Link>,
        link: "users",
        key: "3",
      },
      {
        label: <Link to={"hospitals"}>Hospitals</Link>,
        link: "hospitals",
        key: "4",
      },
    ],
  },
  {
    label: <Link to={"claims"}>Claims</Link>,
    link: "claims",
    icon: <FrownOutlined style={{ fontSize: 20 }} />,
    key: "5",
  },
  {
    label: "Resources",
    link: "resources",
    icon: <FileOutlined style={{ fontSize: 20 }} />,
    key: "6",
    children: [
      { label: <Link to={"files"}>Files</Link>, link: "files", key: "8" },
      {
        label: <Link to={"file-demo"}>File Demo</Link>,
        link: "file-demo",
        key: "11",
      },
    ],
  },
  {
    label: <Link to={"feedbacks"}>Feedbacks</Link>,
    link: "feedbacks",
    icon: <AliwangwangOutlined style={{ fontSize: 20 }} />,
    key: "9",
  },
  {
    label: <Link to={"reports"}>Reports</Link>,
    link: "reports",
    icon: <DotChartOutlined style={{ fontSize: 20 }} />,
    key: "10",
  },
];

export const hospitalMenu = [
  {
    label: "Home",
    link: "home",
    icon: <DashboardOutlined style={{ fontSize: 20 }} />,
    key: "1",
  },
  {
    label: "Approvals",
    link: "approvals",
    icon: <CarOutlined style={{ fontSize: 20 }} />,
    key: "2",
  },
  {
    label: "Reports",
    link: "reports",
    icon: <DotChartOutlined style={{ fontSize: 20 }} />,
    key: "3",
  },
];

export const driverMenu = [
  {
    label: "Home",
    link: "home",
    icon: <DashboardOutlined style={{ fontSize: 20 }} />,
    key: "1",
  },
  {
    label: "Claims",
    link: "claims",
    icon: <FrownOutlined style={{ fontSize: 20 }} />,
    key: "2",
  },
  {
    label: "Profile",
    link: "profile",
    icon: <UsergroupAddOutlined style={{ fontSize: 20 }} />,
    key: "3",
  },
];

export const sampleCards = [
  {
    title: (
      <Flex gap={4}>
        <FileOutlined className="text-xl" /> Something to review
      </Flex>
    ),
    content: "Some content",
  },
  {
    title: (
      <Flex gap={4}>
        <FileOutlined className="text-xl" /> Something to review
      </Flex>
    ),
    content: "Some content",
  },
  {
    title: (
      <Flex gap={4}>
        <FileOutlined className="text-xl" /> Something to review
      </Flex>
    ),
    content: "Some content",
  },
];

// Dynamic import for components to avoid circular dependencies
const SampleClaims = React.lazy(() => import("../components/sampleClaims"));
const SampleFeedbacks = React.lazy(() =>
  import("../components/sampleFeedbacks")
);

export const homeTabs = [
  {
    key: "1",
    label: "Claims",
    children: (
      <React.Suspense fallback={<div>Loading...</div>}>
        <SampleClaims />
      </React.Suspense>
    ),
  },
  {
    key: "2",
    label: "Feedbacks",
    children: (
      <React.Suspense fallback={<div>Loading...</div>}>
        <SampleFeedbacks />
      </React.Suspense>
    ),
  },
  {
    key: "3",
    label: "Updates",
    children: "System updates and announcements will appear here.",
  },
];

// Removed dummy dataSource - using real API data instead

export const hospitalColumns = [
  {
    title: "Hospital",
    dataIndex: "hospitalName",
    key: "hospital",
    sorter: (a, b) => a.hospitalName.localeCompare(b.hospitalName),
  },
  {
    title: "Names",
    dataIndex: "fullName",
    key: "names",
  },
  {
    title: "Phone",
    dataIndex: "phone",
    key: "phone",
  },
  {
    title: "Email",
    dataIndex: "email",
    key: "email",
  },
];

export const userColumns = [
  {
    title: "Names",
    dataIndex: "fullName",
    key: "names",
    sorter: (a, b) => a.fullName.localeCompare(b.fullName),
  },
  {
    title: "Phone",
    dataIndex: "phone",
    key: "phone",
  },
  {
    title: "Email",
    dataIndex: "email",
    key: "email",
  },
  {
    title: "National ID",
    dataIndex: "nid",
    key: "nid",
  },
  {
    title: "Role",
    dataIndex: "role",
    key: "role",
  },
];

// Removed dummy columns and sampleClaims - using real API data instead
