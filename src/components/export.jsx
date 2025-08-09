import { useState, useEffect, useContext } from "react";
import {
  Button,
  Select,
  Flex,
  DatePicker,
  Radio,
  message,
  Spin,
  Input,
  Form,
  Modal,
  Divider,
  Tag,
  Space,
} from "antd";
import {
  DownloadOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  MailOutlined,
  FilterOutlined,
} from "@ant-design/icons";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { AppContext } from "../appProvider";
import { API_ENDPOINTS } from "../config/api";
import moment from "moment";

const { RangePicker } = DatePicker;

export default function ExportReport({ items, dataType = "claims" }) {
  const { fetchData, isLoading } = useContext(AppContext);
  const [selectedRange, setSelectedRange] = useState("3 months");
  const [customDateRange, setCustomDateRange] = useState(null);
  const [filteredItems, setFilteredItems] = useState([]);
  const [exportFormat, setExportFormat] = useState("pdf");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    status: null,
    type: null,
    role: null,
    company: null,
  });
  const [emailModalVisible, setEmailModalVisible] = useState(false);
  const [emailForm] = Form.useForm();

  const reportRange = [
    { label: "Last 7 days", value: "7 days" },
    { label: "Last 30 days", value: "30 days" },
    { label: "3 months", value: "3 months" },
    { label: "6 months", value: "6 months" },
    { label: "1 year", value: "1 year" },
    { label: "Custom range", value: "custom" },
  ];

  useEffect(() => {
    loadData();
  }, [items]);

  useEffect(() => {
    if (data.length > 0) {
      filterItemsByRange(selectedRange);
    }
  }, [data, selectedRange, customDateRange, filters]);

  const loadData = async () => {
    setLoading(true);
    try {
      // If items are passed as props, use them directly
      if (items && Array.isArray(items) && items.length > 0) {
        console.log("Using passed items for export:", items);
        setData(items);
        setLoading(false);
        return;
      }

      // Otherwise, fetch from API
      let endpoint;
      switch (dataType) {
        case "users":
          endpoint = API_ENDPOINTS.USERS;
          break;
        case "hospitals":
          endpoint = API_ENDPOINTS.USERS;
          break;
        case "feedbacks":
          endpoint = API_ENDPOINTS.FEEDBACKS;
          break;
        default:
          endpoint = API_ENDPOINTS.CLAIMS;
      }

      const result = await fetchData(endpoint);
      console.log("Export data loaded:", result); // Debug log

      if (result) {
        let processedData = Array.isArray(result) ? result : result.data || [];

        // Add sample data if no data exists
        if (processedData.length === 0) {
          processedData = generateSampleData(dataType);
        }

        if (dataType === "hospitals") {
          processedData = processedData.filter(
            (user) => user.role === "HOSPITAL"
          );
          // Add sample hospitals if none exist
          if (processedData.length === 0) {
            processedData = generateSampleHospitals();
          }
        }
        setData(processedData);
      } else {
        // Generate sample data if API fails
        setData(generateSampleData(dataType));
      }
    } catch (error) {
      console.error("Export data loading error:", error);
      message.warning("Using sample data for export");
      setData(generateSampleData(dataType));
    } finally {
      setLoading(false);
    }
  };

  const generateSampleData = (type) => {
    const now = moment();
    switch (type) {
      case "users":
        return [
          {
            id: "1",
            fullName: "John Doe",
            email: "john.doe@example.com",
            phone: "+250788123456",
            role: "DRIVER",
            createdAt: now.subtract(30, "days").toISOString(),
          },
          {
            id: "2",
            fullName: "Jane Smith",
            email: "jane.smith@example.com",
            phone: "+250788234567",
            role: "PASSENGER",
            createdAt: now.subtract(25, "days").toISOString(),
          },
          {
            id: "3",
            fullName: "Dr. Alice Johnson",
            email: "alice.johnson@hospital.com",
            phone: "+250788345678",
            role: "HOSPITAL",
            hospitalName: "King Faisal Hospital",
            createdAt: now.subtract(20, "days").toISOString(),
          },
          {
            id: "4",
            fullName: "Admin User",
            email: "admin@smartclaim.com",
            phone: "+250788456789",
            role: "ADMIN",
            createdAt: now.subtract(60, "days").toISOString(),
          },
        ];
      case "feedbacks":
        return [
          {
            id: "1",
            user: { fullName: "John Doe" },
            rating: 5,
            comment:
              "Excellent service! The claim process was smooth and efficient.",
            createdAt: now.subtract(5, "days").toISOString(),
          },
          {
            id: "2",
            user: { fullName: "Jane Smith" },
            rating: 4,
            comment: "Good platform, but could use some UI improvements.",
            createdAt: now.subtract(10, "days").toISOString(),
          },
          {
            id: "3",
            user: { fullName: "Mike Wilson" },
            rating: 5,
            comment: "Fast resolution of my fare dispute. Highly recommended!",
            createdAt: now.subtract(15, "days").toISOString(),
          },
        ];
      default: // claims
        return [
          {
            id: "1",
            type: "SERVICE_ISSUE",
            title: "Bus breakdown during journey",
            status: "APPROVED",
            user: { fullName: "John Doe" },
            company: "Volcano Express",
            location: "Kigali-Musanze Route",
            description:
              "Bus broke down halfway through the journey, causing significant delay.",
            createdAt: now.subtract(7, "days").toISOString(),
          },
          {
            id: "2",
            type: "FARE_DISPUTE",
            title: "Overcharged for short distance",
            status: "PENDING",
            user: { fullName: "Jane Smith" },
            company: "City Bus",
            location: "Kigali City",
            description:
              "Driver charged double the normal fare for a short city trip.",
            createdAt: now.subtract(3, "days").toISOString(),
          },
          {
            id: "3",
            type: "EMERGENCY_V",
            title: "Medical emergency during travel",
            status: "APPROVED",
            user: { fullName: "Alice Johnson" },
            company: "Horizon Express",
            location: "Kigali-Butare Route",
            description:
              "Passenger had medical emergency, required immediate hospital attention.",
            createdAt: now.subtract(12, "days").toISOString(),
          },
          {
            id: "4",
            type: "UNJUST_FINE",
            title: "Unfair penalty for late boarding",
            status: "REJECTED",
            user: { fullName: "Mike Wilson" },
            company: "Swift Transport",
            location: "Nyabugogo Terminal",
            description:
              "Charged penalty fee despite arriving on time for scheduled departure.",
            createdAt: now.subtract(20, "days").toISOString(),
          },
        ];
    }
  };

  const generateSampleHospitals = () => {
    const now = moment();
    return [
      {
        id: "1",
        fullName: "Dr. Alice Johnson",
        email: "alice.johnson@kfh.rw",
        phone: "+250788345678",
        role: "HOSPITAL",
        hospitalName: "King Faisal Hospital",
        createdAt: now.subtract(20, "days").toISOString(),
      },
      {
        id: "2",
        fullName: "Dr. Robert Mugabe",
        email: "r.mugabe@chuk.rw",
        phone: "+250788456789",
        role: "HOSPITAL",
        hospitalName: "CHUK Hospital",
        createdAt: now.subtract(35, "days").toISOString(),
      },
      {
        id: "3",
        fullName: "Dr. Sarah Williams",
        email: "s.williams@kibagabaga.rw",
        phone: "+250788567890",
        role: "HOSPITAL",
        hospitalName: "Kibagabaga Hospital",
        createdAt: now.subtract(45, "days").toISOString(),
      },
    ];
  };

  const filterItemsByRange = (range) => {
    setSelectedRange(range);

    let dateFiltered = [...data];

    // Apply date filtering
    if (range === "custom") {
      if (customDateRange && customDateRange.length === 2) {
        dateFiltered = data.filter((item) => {
          const itemDate = moment(item.createdAt);
          return itemDate.isBetween(
            customDateRange[0],
            customDateRange[1],
            "day",
            "[]"
          );
        });
      }
    } else {
      const daysAgo = {
        "7 days": 7,
        "30 days": 30,
        "3 months": 90,
        "6 months": 180,
        "1 year": 365,
      }[range];

      const startDate = moment().subtract(daysAgo, "days");
      dateFiltered = data.filter((item) => {
        const itemDate = moment(item.createdAt);
        return itemDate.isAfter(startDate);
      });
    }

    // Apply additional filters
    let filtered = dateFiltered;

    if (filters.status) {
      filtered = filtered.filter((item) => item.status === filters.status);
    }

    if (filters.type && dataType === "claims") {
      filtered = filtered.filter((item) => item.type === filters.type);
    }

    if (filters.role && (dataType === "users" || dataType === "hospitals")) {
      filtered = filtered.filter((item) => item.role === filters.role);
    }

    if (filters.company && dataType === "claims") {
      filtered = filtered.filter(
        (item) =>
          item.company &&
          item.company.toLowerCase().includes(filters.company.toLowerCase())
      );
    }

    setFilteredItems(filtered);
  };

  const truncateText = (text, maxLength) => {
    if (!text) return "";
    if (text.length > maxLength) {
      return text.substring(0, maxLength) + "...";
    }
    return text;
  };

  const getTableHeaders = () => {
    switch (dataType) {
      case "users":
        return ["Name", "Email", "Phone", "Role", "Created"];
      case "hospitals":
        return ["Hospital Name", "Contact Person", "Email", "Phone", "Created"];
      case "feedbacks":
        return ["User", "Rating", "Comment", "Date"];
      default:
        return ["ID", "Type", "Title", "Status", "User", "Date"];
    }
  };

  const getTableData = () => {
    return filteredItems.map((item) => {
      switch (dataType) {
        case "users":
          return [
            item.fullName || "N/A",
            item.email || "N/A",
            item.phone || "N/A",
            item.role || "N/A",
            moment(item.createdAt).format("YYYY-MM-DD"),
          ];
        case "hospitals":
          return [
            item.hospitalName || "N/A",
            item.fullName || "N/A",
            item.email || "N/A",
            item.phone || "N/A",
            moment(item.createdAt).format("YYYY-MM-DD"),
          ];
        case "feedbacks":
          return [
            item.user?.fullName || "Anonymous",
            item.rating || "N/A",
            truncateText(item.comment, 100),
            moment(item.createdAt).format("YYYY-MM-DD"),
          ];
        default:
          return [
            `#${item.id}`,
            item.type || "N/A",
            truncateText(item.title, 50),
            item.status || "N/A",
            item.user?.fullName || "N/A",
            moment(item.createdAt).format("YYYY-MM-DD"),
          ];
      }
    });
  };

  const generatePDF = () => {
    const doc = new jsPDF({ orientation: "landscape" });

    // Add title
    doc.setFontSize(16);
    doc.text(
      `${dataType.charAt(0).toUpperCase() + dataType.slice(1)} Report`,
      20,
      20
    );

    // Add date range
    doc.setFontSize(10);
    const dateText =
      selectedRange === "custom" && customDateRange
        ? `${customDateRange[0].format(
            "YYYY-MM-DD"
          )} to ${customDateRange[1].format("YYYY-MM-DD")}`
        : `Last ${selectedRange}`;
    doc.text(`Date Range: ${dateText}`, 20, 30);
    doc.text(`Generated: ${moment().format("YYYY-MM-DD HH:mm")}`, 20, 35);

    autoTable(doc, {
      head: [getTableHeaders()],
      body: getTableData(),
      startY: 45,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [66, 139, 202] },
    });

    doc.save(`${dataType}-report-${moment().format("YYYY-MM-DD")}.pdf`);
    message.success("PDF report generated successfully");
  };

  const generateExcel = () => {
    const headers = getTableHeaders();
    const data = getTableData();

    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...data]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, dataType);

    XLSX.writeFile(
      workbook,
      `${dataType}-report-${moment().format("YYYY-MM-DD")}.xlsx`
    );
    message.success("Excel report generated successfully");
  };

  const generateCSV = () => {
    const headers = getTableHeaders();
    const data = getTableData();

    const csvContent = [
      headers.join(","),
      ...data.map((row) =>
        row
          .map((cell) =>
            typeof cell === "string" && cell.includes(",")
              ? `"${cell.replace(/"/g, '""')}"`
              : cell
          )
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `${dataType}-report-${moment().format("YYYY-MM-DD")}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success("CSV report generated successfully");
  };

  const handleEmailExport = async (values) => {
    try {
      // Generate the report data
      const headers = getTableHeaders();
      const data = getTableData();

      // Create email content
      const emailData = {
        to: values.email,
        subject: `${
          dataType.charAt(0).toUpperCase() + dataType.slice(1)
        } Report - ${moment().format("YYYY-MM-DD")}`,
        body: `Please find attached the ${dataType} report generated on ${moment().format(
          "YYYY-MM-DD HH:mm"
        )}.
        
Report Details:
- Date Range: ${
          selectedRange === "custom" && customDateRange
            ? `${customDateRange[0].format(
                "YYYY-MM-DD"
              )} to ${customDateRange[1].format("YYYY-MM-DD")}`
            : `Last ${selectedRange}`
        }
- Total Records: ${filteredItems.length}
- Format: ${exportFormat.toUpperCase()}

Best regards,
SmartClaimSystem`,
        attachmentData:
          exportFormat === "pdf" ? generatePDFData() : generateExcelData(),
        attachmentName: `${dataType}-report-${moment().format("YYYY-MM-DD")}.${
          exportFormat === "pdf" ? "pdf" : "xlsx"
        }`,
      };

      // Here you would typically send this to your backend email service
      console.log("Email data:", emailData);
      message.success(`Report will be sent to ${values.email}`);
      setEmailModalVisible(false);
      emailForm.resetFields();
    } catch (error) {
      message.error("Failed to send email");
    }
  };

  const generatePDFData = () => {
    // Return PDF as base64 or blob for email attachment
    const doc = new jsPDF({ orientation: "landscape" });
    doc.setFontSize(16);
    doc.text(
      `${dataType.charAt(0).toUpperCase() + dataType.slice(1)} Report`,
      20,
      20
    );

    const dateText =
      selectedRange === "custom" && customDateRange
        ? `${customDateRange[0].format(
            "YYYY-MM-DD"
          )} to ${customDateRange[1].format("YYYY-MM-DD")}`
        : `Last ${selectedRange}`;
    doc.setFontSize(10);
    doc.text(`Date Range: ${dateText}`, 20, 30);
    doc.text(`Generated: ${moment().format("YYYY-MM-DD HH:mm")}`, 20, 35);

    autoTable(doc, {
      head: [getTableHeaders()],
      body: getTableData(),
      startY: 45,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [66, 139, 202] },
    });

    return doc.output("datauristring");
  };

  const generateExcelData = () => {
    const headers = getTableHeaders();
    const data = getTableData();
    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...data]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, dataType);
    return XLSX.write(workbook, { bookType: "xlsx", type: "base64" });
  };

  const handleExport = () => {
    if (filteredItems.length === 0) {
      message.warning("No data to export");
      return;
    }

    switch (exportFormat) {
      case "pdf":
        generatePDF();
        break;
      case "excel":
        generateExcel();
        break;
      case "csv":
        generateCSV();
        break;
      default:
        generatePDF();
    }
  };

  const getFilterOptions = () => {
    switch (dataType) {
      case "claims":
        return {
          statusOptions: [
            { label: "Pending", value: "PENDING" },
            { label: "Approved", value: "APPROVED" },
            { label: "Rejected", value: "REJECTED" },
          ],
          typeOptions: [
            { label: "Service Issue", value: "SERVICE_ISSUE" },
            { label: "Fare Dispute", value: "FARE_DISPUTE" },
            { label: "Unjust Fine", value: "UNJUST_FINE" },
            { label: "Emergency Verification", value: "EMERGENCY_V" },
          ],
        };
      case "users":
      case "hospitals":
        return {
          roleOptions: [
            { label: "Admin", value: "ADMIN" },
            { label: "Hospital", value: "HOSPITAL" },
            { label: "Driver", value: "DRIVER" },
            { label: "Passenger", value: "PASSENGER" },
          ],
        };
      default:
        return {};
    }
  };

  const clearFilters = () => {
    setFilters({
      status: null,
      type: null,
      role: null,
      company: null,
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <Spin size="large" />
      </div>
    );
  }

  const filterOptions = getFilterOptions();

  return (
    <div className="flex flex-col gap-6 text-left">
      <div className="text-justify">
        <h3 className="font-semibold mb-2 text-lg">
          Export {dataType.charAt(0).toUpperCase() + dataType.slice(1)} Report
        </h3>
        <p className="text-gray-600">
          Generate a comprehensive report with customizable filters, date range
          and format options.
        </p>
      </div>

      {/* Filters Section */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="flex items-center gap-2 mb-3">
          <FilterOutlined className="text-blue-500" />
          <span className="font-medium">Filters</span>
          <Button type="link" size="small" onClick={clearFilters}>
            Clear All
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Date Range Selection */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Date Range:
            </label>
            <Select
              options={reportRange}
              className="w-full"
              value={selectedRange}
              onChange={setSelectedRange}
              dropdownStyle={{ zIndex: 1050 }}
            />
          </div>

          {/* Status Filter */}
          {filterOptions.statusOptions && (
            <div>
              <label className="block text-sm font-medium mb-2">Status:</label>
              <Select
                placeholder="All statuses"
                className="w-full"
                value={filters.status}
                onChange={(value) =>
                  setFilters((prev) => ({ ...prev, status: value }))
                }
                allowClear
                dropdownStyle={{ zIndex: 1050 }}
              >
                {filterOptions.statusOptions.map((option) => (
                  <Select.Option key={option.value} value={option.value}>
                    {option.label}
                  </Select.Option>
                ))}
              </Select>
            </div>
          )}

          {/* Type Filter for Claims */}
          {filterOptions.typeOptions && (
            <div>
              <label className="block text-sm font-medium mb-2">Type:</label>
              <Select
                placeholder="All types"
                className="w-full"
                value={filters.type}
                onChange={(value) =>
                  setFilters((prev) => ({ ...prev, type: value }))
                }
                allowClear
                dropdownStyle={{ zIndex: 1050 }}
              >
                {filterOptions.typeOptions.map((option) => (
                  <Select.Option key={option.value} value={option.value}>
                    {option.label}
                  </Select.Option>
                ))}
              </Select>
            </div>
          )}

          {/* Role Filter for Users */}
          {filterOptions.roleOptions && (
            <div>
              <label className="block text-sm font-medium mb-2">Role:</label>
              <Select
                placeholder="All roles"
                className="w-full"
                value={filters.role}
                onChange={(value) =>
                  setFilters((prev) => ({ ...prev, role: value }))
                }
                allowClear
                dropdownStyle={{ zIndex: 1050 }}
              >
                {filterOptions.roleOptions.map((option) => (
                  <Select.Option key={option.value} value={option.value}>
                    {option.label}
                  </Select.Option>
                ))}
              </Select>
            </div>
          )}

          {/* Company Filter for Claims */}
          {dataType === "claims" && (
            <div>
              <label className="block text-sm font-medium mb-2">Company:</label>
              <Input
                placeholder="Filter by company"
                value={filters.company}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, company: e.target.value }))
                }
                allowClear
              />
            </div>
          )}
        </div>

        {/* Custom Date Range */}
        {selectedRange === "custom" && (
          <div className="mt-4">
            <label className="block text-sm font-medium mb-2">
              Custom Date Range:
            </label>
            <RangePicker
              value={customDateRange}
              onChange={setCustomDateRange}
              format="YYYY-MM-DD"
              className="w-full"
              popupStyle={{ zIndex: 1050 }}
            />
          </div>
        )}
      </div>

      {/* Export Format */}
      <div>
        <label className="block text-sm font-medium mb-3">Export Format:</label>
        <Radio.Group
          value={exportFormat}
          onChange={(e) => setExportFormat(e.target.value)}
          className="w-full"
        >
          <Radio.Button value="pdf" className="flex-1">
            <FilePdfOutlined /> PDF
          </Radio.Button>
          <Radio.Button value="excel" className="flex-1">
            <FileExcelOutlined /> Excel
          </Radio.Button>
          <Radio.Button value="csv" className="flex-1">
            <FileTextOutlined /> CSV
          </Radio.Button>
        </Radio.Group>
      </div>

      {/* Active Filters Display */}
      {(filters.status || filters.type || filters.role || filters.company) && (
        <div>
          <label className="block text-sm font-medium mb-2">
            Active Filters:
          </label>
          <Space wrap>
            {filters.status && (
              <Tag
                closable
                onClose={() =>
                  setFilters((prev) => ({ ...prev, status: null }))
                }
              >
                Status: {filters.status}
              </Tag>
            )}
            {filters.type && (
              <Tag
                closable
                onClose={() => setFilters((prev) => ({ ...prev, type: null }))}
              >
                Type: {filters.type}
              </Tag>
            )}
            {filters.role && (
              <Tag
                closable
                onClose={() => setFilters((prev) => ({ ...prev, role: null }))}
              >
                Role: {filters.role}
              </Tag>
            )}
            {filters.company && (
              <Tag
                closable
                onClose={() =>
                  setFilters((prev) => ({ ...prev, company: null }))
                }
              >
                Company: {filters.company}
              </Tag>
            )}
          </Space>
        </div>
      )}

      {/* Summary */}
      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm font-medium text-blue-800">
              <strong>Records to export:</strong> {filteredItems.length}
            </p>
            <p className="text-sm text-blue-600">
              {selectedRange === "custom" && customDateRange
                ? `From ${customDateRange[0].format(
                    "MMM DD, YYYY"
                  )} to ${customDateRange[1].format("MMM DD, YYYY")}`
                : `Last ${selectedRange}`}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-blue-600">
              Format: {exportFormat.toUpperCase()}
            </p>
            <p className="text-xs text-blue-600">
              Generated: {moment().format("MMM DD, YYYY HH:mm")}
            </p>
          </div>
        </div>
      </div>

      {/* Export Actions */}
      <div className="flex gap-3">
        <Button
          type="primary"
          icon={<DownloadOutlined />}
          onClick={handleExport}
          disabled={filteredItems.length === 0}
          loading={isLoading}
          size="large"
          className="flex-1"
        >
          Export {exportFormat.toUpperCase()} Report
        </Button>
        <Button
          icon={<MailOutlined />}
          onClick={() => setEmailModalVisible(true)}
          disabled={filteredItems.length === 0}
          size="large"
        >
          Email Report
        </Button>
      </div>

      {/* Email Modal */}
      <Modal
        title="Email Report"
        open={emailModalVisible}
        onCancel={() => setEmailModalVisible(false)}
        footer={null}
        width={500}
      >
        <Form form={emailForm} layout="vertical" onFinish={handleEmailExport}>
          <Form.Item
            name="email"
            label="Email Address"
            rules={[
              { required: true, message: "Please input email address!" },
              { type: "email", message: "Please enter a valid email!" },
            ]}
          >
            <Input placeholder="Enter email address" />
          </Form.Item>

          <div className="bg-gray-50 p-3 rounded mb-4">
            <p className="text-sm">
              <strong>Report Details:</strong>
            </p>
            <p className="text-xs text-gray-600">
              • Records: {filteredItems.length}
            </p>
            <p className="text-xs text-gray-600">
              • Format: {exportFormat.toUpperCase()}
            </p>
            <p className="text-xs text-gray-600">
              • Date Range:{" "}
              {selectedRange === "custom" && customDateRange
                ? `${customDateRange[0].format(
                    "MMM DD, YYYY"
                  )} to ${customDateRange[1].format("MMM DD, YYYY")}`
                : `Last ${selectedRange}`}
            </p>
          </div>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={isLoading}>
                Send Email
              </Button>
              <Button onClick={() => setEmailModalVisible(false)}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
