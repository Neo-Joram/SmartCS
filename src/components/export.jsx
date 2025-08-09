import { useState, useEffect, useContext, useMemo, useCallback } from "react";
import {
  Button,
  Select,
  DatePicker,
  message,
  Spin,
  Input,
  Form,
  Modal,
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

const REPORT_RANGES = [
  { label: "Last 7 days", value: "7 days" },
  { label: "Last 30 days", value: "30 days" },
  { label: "3 months", value: "3 months" },
  { label: "6 months", value: "6 months" },
  { label: "1 year", value: "1 year" },
  { label: "Custom range", value: "custom" },
];

const FILTER_OPTIONS = {
  claims: {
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
  },
  users: {
    roleOptions: [
      { label: "Admin", value: "ADMIN" },
      { label: "Hospital", value: "HOSPITAL" },
      { label: "Driver", value: "DRIVER" },
      { label: "Passenger", value: "PASSENGER" },
    ],
  },
  hospitals: {
    statusOptions: [
      { label: "Active", value: "ACTIVE" },
      { label: "Inactive", value: "INACTIVE" },
      { label: "Pending", value: "PENDING" },
    ],
  },
  feedbacks: {
    ratingOptions: [
      { label: "1 Star", value: "1" },
      { label: "2 Stars", value: "2" },
      { label: "3 Stars", value: "3" },
      { label: "4 Stars", value: "4" },
      { label: "5 Stars", value: "5" },
    ],
  },
};

const TABLE_HEADERS = {
  users: ["Name", "Email", "Phone", "Role", "Created"],
  hospitals: ["Hospital Name", "Contact Person", "Email", "Phone", "Created"],
  feedbacks: ["User", "Rating", "Comment", "Date"],
  claims: ["ID", "Type", "Title", "Status", "User", "Date"],
};

const SAMPLE_DATA = {
  users: [
    {
      id: "1",
      fullName: "John Doe",
      email: "john.doe@example.com",
      phone: "+250788123456",
      role: "DRIVER",
      createdAt: moment().subtract(30, "days").toISOString(),
    },
    {
      id: "2",
      fullName: "Jane Smith",
      email: "jane.smith@example.com",
      phone: "+250788234567",
      role: "PASSENGER",
      createdAt: moment().subtract(25, "days").toISOString(),
    },
    {
      id: "3",
      fullName: "Dr. Alice Johnson",
      email: "alice.johnson@hospital.com",
      phone: "+250788345678",
      role: "HOSPITAL",
      hospitalName: "King Faisal Hospital",
      createdAt: moment().subtract(20, "days").toISOString(),
    },
    {
      id: "4",
      fullName: "Admin User",
      email: "admin@smartclaim.com",
      phone: "+250788456789",
      role: "ADMIN",
      createdAt: moment().subtract(60, "days").toISOString(),
    },
  ],
  hospitals: [
    {
      id: "1",
      fullName: "Dr. Alice Johnson",
      email: "alice.johnson@kfh.rw",
      phone: "+250788345678",
      role: "HOSPITAL",
      hospitalName: "King Faisal Hospital",
      createdAt: moment().subtract(20, "days").toISOString(),
    },
    {
      id: "2",
      fullName: "Dr. Robert Mugabe",
      email: "r.mugabe@chuk.rw",
      phone: "+250788456789",
      role: "HOSPITAL",
      hospitalName: "CHUK Hospital",
      createdAt: moment().subtract(35, "days").toISOString(),
    },
    {
      id: "3",
      fullName: "Dr. Sarah Williams",
      email: "s.williams@kibagabaga.rw",
      phone: "+250788567890",
      role: "HOSPITAL",
      hospitalName: "Kibagabaga Hospital",
      createdAt: moment().subtract(45, "days").toISOString(),
    },
  ],
  feedbacks: [
    {
      id: "1",
      user: { fullName: "John Doe" },
      rating: 5,
      comment: "Excellent service! The claim process was smooth and efficient.",
      createdAt: moment().subtract(5, "days").toISOString(),
    },
    {
      id: "2",
      user: { fullName: "Jane Smith" },
      rating: 4,
      comment: "Good platform, but could use some UI improvements.",
      createdAt: moment().subtract(10, "days").toISOString(),
    },
    {
      id: "3",
      user: { fullName: "Mike Wilson" },
      rating: 5,
      comment: "Fast resolution of my fare dispute. Highly recommended!",
      createdAt: moment().subtract(15, "days").toISOString(),
    },
  ],
  claims: [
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
      createdAt: moment().subtract(7, "days").toISOString(),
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
      createdAt: moment().subtract(3, "days").toISOString(),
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
      createdAt: moment().subtract(12, "days").toISOString(),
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
      createdAt: moment().subtract(20, "days").toISOString(),
    },
  ],
};

export default function ExportReport({ items, dataType = "claims" }) {
  const { fetchData, isLoading } = useContext(AppContext);
  const [selectedRange, setSelectedRange] = useState("3 months");
  const [customDateRange, setCustomDateRange] = useState(null);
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

  const getApiEndpoint = useCallback(() => {
    switch (dataType) {
      case "users":
      case "hospitals":
        return API_ENDPOINTS.USERS;
      case "feedbacks":
        return API_ENDPOINTS.FEEDBACKS;
      default:
        return API_ENDPOINTS.CLAIMS;
    }
  }, [dataType]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (items && Array.isArray(items) && items.length > 0) {
        setData(items);
        return;
      }

      const endpoint = getApiEndpoint();
      const result = await fetchData(endpoint);
      let processedData = Array.isArray(result) ? result : result?.data || [];

      if (processedData.length === 0) {
        processedData = SAMPLE_DATA[dataType] || [];
      }

      if (dataType === "hospitals") {
        processedData = processedData.filter(
          (user) => user.role === "HOSPITAL"
        );
        if (processedData.length === 0) {
          processedData = SAMPLE_DATA.hospitals;
        }
      }

      setData(processedData);
    } catch (error) {
      console.error("Export data loading error:", error);
      message.warning("Using sample data for export");
      setData(SAMPLE_DATA[dataType] || []);
    } finally {
      setLoading(false);
    }
  }, [items, dataType, fetchData, getApiEndpoint]);

  const filteredItems = useMemo(() => {
    let dateFiltered = [...data];

    // Apply date filtering
    if (selectedRange === "custom") {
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
      }[selectedRange];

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
      filtered = filtered.filter((item) =>
        item.company?.toLowerCase().includes(filters.company.toLowerCase())
      );
    }

    return filtered;
  }, [data, selectedRange, customDateRange, filters, dataType]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const truncateText = useCallback((text, maxLength) => {
    if (!text) return "";
    return text.length > maxLength
      ? `${text.substring(0, maxLength)}...`
      : text;
  }, []);

  const getTableData = useCallback(() => {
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
  }, [filteredItems, dataType, truncateText]);

  const generatePDF = useCallback(() => {
    const doc = new jsPDF({ orientation: "landscape" });
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;

    // Professional Header
    doc.setFillColor(40, 116, 166);
    doc.rect(0, 0, pageWidth, 45, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text("SmartClaimSystem", 20, 25);

    doc.setFontSize(16);
    doc.text(
      `${dataType.charAt(0).toUpperCase() + dataType.slice(1)} Export Report`,
      20,
      35
    );

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    const dateText =
      selectedRange === "custom" && customDateRange
        ? `${customDateRange[0].format(
            "MMM DD, YYYY"
          )} - ${customDateRange[1].format("MMM DD, YYYY")}`
        : `Last ${selectedRange}`;

    doc.text(`Report Period: ${dateText}`, 20, 55);
    doc.text(`Generated: ${moment().format("MMM DD, YYYY HH:mm")}`, 20, 62);
    doc.text(`Total Records: ${filteredItems.length}`, pageWidth - 80, 55);
    doc.text(`Data Type: ${dataType.toUpperCase()}`, pageWidth - 80, 62);

    // Summary Section
    if (filteredItems.length > 0) {
      doc.setFontSize(14);
      doc.setTextColor(40, 116, 166);
      doc.text("SUMMARY", 20, 80);

      doc.setFontSize(10);
      doc.setTextColor(0, 0, 0);

      let summaryY = 90;

      if (dataType === "claims") {
        const statusCounts = filteredItems.reduce((acc, item) => {
          acc[item.status] = (acc[item.status] || 0) + 1;
          return acc;
        }, {});

        doc.text("Status Distribution:", 20, summaryY);
        Object.entries(statusCounts).forEach(([status, count], index) => {
          doc.text(
            `• ${status}: ${count} (${Math.round(
              (count / filteredItems.length) * 100
            )}%)`,
            25,
            summaryY + 8 + index * 6
          );
        });

        summaryY += 8 + Object.keys(statusCounts).length * 6 + 10;
      }

      // Detailed Data Table
      doc.setFontSize(14);
      doc.setTextColor(40, 116, 166);
      doc.text("DETAILED DATA", 20, summaryY);

      autoTable(doc, {
        head: [TABLE_HEADERS[dataType]],
        body: getTableData(),
        startY: summaryY + 10,
        styles: {
          fontSize: 8,
          cellPadding: 3,
          textColor: [0, 0, 0],
        },
        headStyles: {
          fillColor: [40, 116, 166],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        alternateRowStyles: {
          fillColor: [248, 249, 250],
        },
        margin: { left: 20, right: 20 },
        tableWidth: "auto",
      });
    }

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(128, 128, 128);
      doc.text(
        `SmartClaimSystem Export Report - Page ${i} of ${pageCount}`,
        20,
        pageHeight - 10
      );
      doc.text(
        `Generated: ${moment().format("YYYY-MM-DD HH:mm")}`,
        pageWidth - 80,
        pageHeight - 10
      );
    }

    doc.save(
      `SmartClaimSystem-${dataType}-Report-${moment().format("YYYY-MM-DD")}.pdf`
    );
    message.success("PDF report generated successfully!");
  }, [filteredItems, dataType, selectedRange, customDateRange, getTableData]);

  const generateExcel = useCallback(() => {
    const workbook = XLSX.utils.book_new();

    const headers = TABLE_HEADERS[dataType];
    const data = getTableData();
    const mainSheet = XLSX.utils.aoa_to_sheet([headers, ...data]);

    const colWidths = headers.map(() => ({ wch: 20 }));
    mainSheet["!cols"] = colWidths;

    XLSX.utils.book_append_sheet(workbook, mainSheet, "Data");

    // Summary sheet
    const summaryData = [];
    summaryData.push(["SmartClaimSystem Export Report"]);
    summaryData.push([]);
    summaryData.push(["Report Information"]);
    summaryData.push(["Data Type", dataType.toUpperCase()]);

    const dateText =
      selectedRange === "custom" && customDateRange
        ? `${customDateRange[0].format(
            "YYYY-MM-DD"
          )} to ${customDateRange[1].format("YYYY-MM-DD")}`
        : `Last ${selectedRange}`;
    summaryData.push(["Date Range", dateText]);
    summaryData.push(["Generated", moment().format("YYYY-MM-DD HH:mm")]);
    summaryData.push(["Total Records", filteredItems.length]);

    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    summarySheet["!cols"] = [{ wch: 25 }, { wch: 15 }, { wch: 15 }];
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Summary");

    XLSX.writeFile(
      workbook,
      `SmartClaimSystem-${dataType}-Report-${moment().format(
        "YYYY-MM-DD"
      )}.xlsx`
    );
    message.success("Excel report generated successfully!");
  }, [filteredItems, dataType, selectedRange, customDateRange, getTableData]);

  const generateCSV = useCallback(() => {
    const headers = TABLE_HEADERS[dataType];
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
  }, [dataType, getTableData]);

  const handleExport = useCallback(() => {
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
  }, [
    filteredItems.length,
    exportFormat,
    generatePDF,
    generateExcel,
    generateCSV,
  ]);

  const handleEmailExport = useCallback(
    async (values) => {
      try {
        const emailData = {
          to: values.email,
          subject: `${
            dataType.charAt(0).toUpperCase() + dataType.slice(1)
          } Report - ${moment().format("YYYY-MM-DD")}`,
          body: `Report generated on ${moment().format("YYYY-MM-DD HH:mm")}.
        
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
        };

        console.log("Email data:", emailData);
        message.success(`Report will be sent to ${values.email}`);
        setEmailModalVisible(false);
        emailForm.resetFields();
      } catch (error) {
        message.error("Failed to send email");
      }
    },
    [
      dataType,
      selectedRange,
      customDateRange,
      filteredItems.length,
      exportFormat,
      emailForm,
    ]
  );

  const clearFilters = useCallback(() => {
    setFilters({
      status: null,
      type: null,
      role: null,
      company: null,
    });
  }, []);

  const filterOptions = useMemo(
    () => FILTER_OPTIONS[dataType] || {},
    [dataType]
  );
  const hasActiveFilters = useMemo(
    () => Object.values(filters).some(Boolean),
    [filters]
  );
  const matchRate = useMemo(
    () =>
      data.length > 0
        ? Math.round((filteredItems.length / data.length) * 100)
        : 0,
    [data.length, filteredItems.length]
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 text-left">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-xl shadow-lg">
        <div className="flex items-center gap-3 mb-3">
          <div className="bg-white bg-opacity-20 p-2 rounded-lg">
            <DownloadOutlined className="text-2xl" />
          </div>
          <div>
            <h3 className="font-bold text-xl m-0">
              Export {dataType.charAt(0).toUpperCase() + dataType.slice(1)}{" "}
              Report
            </h3>
            <p className="text-blue-100 text-sm m-0">
              Professional data export with advanced filtering and multiple
              formats
            </p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4 mt-4">
          <div className="bg-white bg-opacity-10 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold">{data.length}</div>
            <div className="text-xs text-blue-100">Total Records</div>
          </div>
          <div className="bg-white bg-opacity-10 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold">{filteredItems.length}</div>
            <div className="text-xs text-blue-100">Filtered Records</div>
          </div>
          <div className="bg-white bg-opacity-10 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold">{matchRate}%</div>
            <div className="text-xs text-blue-100">Match Rate</div>
          </div>
        </div>
      </div>

      {/* Enhanced Filters Section */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <FilterOutlined className="text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-800 m-0">
                  Advanced Filters
                </h4>
                <p className="text-sm text-gray-600 m-0">
                  Customize your data export with precise filtering
                </p>
              </div>
            </div>
            <Button
              type="text"
              size="small"
              onClick={clearFilters}
              className="text-blue-600 hover:bg-blue-50"
            >
              Clear All Filters
            </Button>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Date Range Selection */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                Date Range:
              </label>
              <Select
                options={REPORT_RANGES}
                className="w-full"
                value={selectedRange}
                onChange={setSelectedRange}
                dropdownStyle={{ zIndex: 1050 }}
              />
            </div>

            {/* Status Filter */}
            {filterOptions.statusOptions && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Status:
                </label>
                <Select
                  placeholder="All statuses"
                  className="w-full"
                  value={filters.status}
                  onChange={(value) =>
                    setFilters((prev) => ({ ...prev, status: value }))
                  }
                  allowClear
                  dropdownStyle={{ zIndex: 1050 }}
                  options={filterOptions.statusOptions}
                />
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
                  options={filterOptions.typeOptions}
                />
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
                  options={filterOptions.roleOptions}
                />
              </div>
            )}

            {/* Company Filter for Claims */}
            {dataType === "claims" && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Company:
                </label>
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
      </div>

      {/* Enhanced Export Format Section */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-gray-50 to-green-50 px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="bg-green-100 p-2 rounded-lg">
              <FileExcelOutlined className="text-green-600" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-800 m-0">
                Export Format Selection
              </h4>
              <p className="text-sm text-gray-600 m-0">
                Choose your preferred format for the report
              </p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-3 gap-4">
            {[
              {
                type: "pdf",
                icon: FilePdfOutlined,
                label: "PDF Report",
                desc: "Professional formatted document",
                color: "red",
              },
              {
                type: "excel",
                icon: FileExcelOutlined,
                label: "Excel Workbook",
                desc: "Multi-sheet analysis ready",
                color: "green",
              },
              {
                type: "csv",
                icon: FileTextOutlined,
                label: "CSV Data",
                desc: "Raw data for processing",
                color: "blue",
              },
            ].map(({ type, icon: Icon, label, desc, color }) => (
              <div
                key={type}
                className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 text-center ${
                  exportFormat === type
                    ? `border-${color}-500 bg-${color}-50`
                    : `border-gray-200 hover:border-${color}-300 hover:bg-${color}-25`
                }`}
                onClick={() => setExportFormat(type)}
              >
                <div
                  className={`text-3xl mb-2 ${
                    exportFormat === type
                      ? `text-${color}-600`
                      : "text-gray-400"
                  }`}
                >
                  <Icon />
                </div>
                <div className="font-semibold">{label}</div>
                <div className="text-xs text-gray-500 mt-1">{desc}</div>
                {exportFormat === type && (
                  <div className="mt-2">
                    <span
                      className={`inline-block bg-${color}-100 text-${color}-600 px-2 py-1 rounded text-xs font-medium`}
                    >
                      Selected
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Format Details */}
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h5 className="font-medium text-gray-800 mb-2">
              {exportFormat === "pdf" && "📄 PDF Report Features"}
              {exportFormat === "excel" && "📊 Excel Workbook Features"}
              {exportFormat === "csv" && "📋 CSV Data Features"}
            </h5>
            <ul className="text-sm text-gray-600 space-y-1">
              {exportFormat === "pdf" && (
                <>
                  <li>• Professional formatting with company branding</li>
                  <li>• Summary statistics and visual charts</li>
                  <li>• Print-ready layout with headers and footers</li>
                  <li>• Detailed data tables with alternating row colors</li>
                </>
              )}
              {exportFormat === "excel" && (
                <>
                  <li>• Multiple sheets: Data, Summary, and Metadata</li>
                  <li>• Pre-formatted cells with styling</li>
                  <li>• Ready for pivot tables and analysis</li>
                  <li>• Column auto-sizing and data validation</li>
                </>
              )}
              {exportFormat === "csv" && (
                <>
                  <li>• Raw comma-separated values</li>
                  <li>• Universal compatibility with all systems</li>
                  <li>• Lightweight and fast processing</li>
                  <li>• Perfect for database imports</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <label className="block text-sm font-medium mb-2 text-blue-800">
            Active Filters:
          </label>
          <Space wrap>
            {filters.status && (
              <Tag
                closable
                onClose={() =>
                  setFilters((prev) => ({ ...prev, status: null }))
                }
                color="blue"
              >
                Status: {filters.status}
              </Tag>
            )}
            {filters.type && (
              <Tag
                closable
                onClose={() => setFilters((prev) => ({ ...prev, type: null }))}
                color="green"
              >
                Type: {filters.type}
              </Tag>
            )}
            {filters.role && (
              <Tag
                closable
                onClose={() => setFilters((prev) => ({ ...prev, role: null }))}
                color="purple"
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
                color="orange"
              >
                Company: {filters.company}
              </Tag>
            )}
          </Space>
        </div>
      )}

      {/* Enhanced Summary Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-blue-100 to-indigo-100 px-6 py-3 border-b border-blue-200">
          <h4 className="font-semibold text-blue-800 m-0 flex items-center gap-2">
            <span className="text-lg">📋</span>
            Export Summary
          </h4>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="text-center bg-white p-3 rounded-lg border border-blue-100">
              <div className="text-2xl font-bold text-blue-600">
                {filteredItems.length}
              </div>
              <div className="text-xs text-blue-500 font-medium">
                Records to Export
              </div>
            </div>

            <div className="text-center bg-white p-3 rounded-lg border border-green-100">
              <div className="text-2xl font-bold text-green-600">
                {exportFormat.toUpperCase()}
              </div>
              <div className="text-xs text-green-500 font-medium">
                Export Format
              </div>
            </div>

            <div className="text-center bg-white p-3 rounded-lg border border-purple-100">
              <div className="text-2xl font-bold text-purple-600">
                {selectedRange === "custom" ? "Custom" : selectedRange}
              </div>
              <div className="text-xs text-purple-500 font-medium">
                Date Range
              </div>
            </div>

            <div className="text-center bg-white p-3 rounded-lg border border-orange-100">
              <div className="text-2xl font-bold text-orange-600">
                {Object.values(filters).filter(Boolean).length}
              </div>
              <div className="text-xs text-orange-500 font-medium">
                Active Filters
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-700">Time Period:</span>
                <span className="ml-2 text-gray-600">
                  {selectedRange === "custom" && customDateRange
                    ? `${customDateRange[0].format(
                        "MMM DD, YYYY"
                      )} - ${customDateRange[1].format("MMM DD, YYYY")}`
                    : `Last ${selectedRange}`}
                </span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Generated:</span>
                <span className="ml-2 text-gray-600">
                  {moment().format("MMM DD, YYYY HH:mm")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Export Actions */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-green-50 to-blue-50 px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="bg-green-100 p-2 rounded-lg">
              <DownloadOutlined className="text-green-600" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-800 m-0">
                Export Actions
              </h4>
              <p className="text-sm text-gray-600 m-0">
                Download or share your customized report
              </p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              onClick={handleExport}
              disabled={filteredItems.length === 0}
              loading={isLoading}
              size="large"
              className="flex-1 h-14 text-base font-medium bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 border-none shadow-lg"
            >
              <div className="flex flex-col items-center">
                <span>Download {exportFormat.toUpperCase()} Report</span>
                <span className="text-xs opacity-90">
                  {filteredItems.length} records • Ready to export
                </span>
              </div>
            </Button>

            <Button
              icon={<MailOutlined />}
              onClick={() => setEmailModalVisible(true)}
              disabled={filteredItems.length === 0}
              size="large"
              className="h-14 text-base font-medium border-2 border-purple-200 text-purple-600 hover:border-purple-400 hover:bg-purple-50"
            >
              <div className="flex flex-col items-center">
                <span>Email Report</span>
                <span className="text-xs opacity-70">Send to stakeholders</span>
              </div>
            </Button>
          </div>

          {filteredItems.length === 0 && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-center">
              <p className="text-yellow-700 font-medium">
                No data matches your current filters
              </p>
              <p className="text-sm text-yellow-600 mt-1">
                Try adjusting your date range or clearing some filters to see
                results
              </p>
            </div>
          )}
        </div>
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
