// QuotationOverview.jsx (Rewritten to match backend model, removed DealStatus since not in model, adjusted associations and fields)
import React, { useState, useEffect, useRef } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import {
  Button,
  Modal,
  Form,
  Input,
  Space,
  Typography,
  Card,
  Row,
  Col,
  Popconfirm,
  Tooltip,
  Tag,
  Select,
  DatePicker,
  InputNumber,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  CheckOutlined,
  CloseOutlined,
  FileTextOutlined,
  DollarOutlined,
  CalendarOutlined,
  UserOutlined,
  EyeOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import axios from "axios";
import dayjs from "dayjs";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAuth } from "../../Auth/AuthforJWT";
import { useNavigate } from "react-router-dom";
import PDFTemplate from "../../Components/Quotations/PdfTemplate";

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const API_URL = "http://localhost:8090/quotations";

const QuotationOverview = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quotations, setQuotations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filteredQuotations, setFilteredQuotations] = useState([]);
  const [isPDFModalVisible, setIsPDFModalVisible] = useState(false);
  const [selectedQuotationForPreview, setSelectedQuotationForPreview] =
    useState(null);
  const [quotationItems, setQuotationItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const gridRef = useRef();

  // Toast configuration
  const showToast = (message, type = "success") => {
    toast[type](message, {
      position: "bottom-right",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
    });
  };

  // Enhanced column definitions for AG-Grid (Removed DealStatus column since not in backend model)
  const columnDefs = [
    {
      headerName: "QUOTATION ID",
      field: "QId",
      width: 140,
      cellClass: "text-bold",
      sortable: true,
      filter: "agNumberColumnFilter",
      cellRenderer: (params) => (
        <div style={{ display: "flex", alignItems: "center" }}>
          <FileTextOutlined style={{ marginRight: 8, color: "#1890ff" }} />
          <span style={{ fontWeight: 600 }}>{params.value}</span>
        </div>
      ),
    },
    {
      headerName: "CUSTOMER",
      field: "customer.CustomerName",
      width: 180,
      sortable: true,
      filter: "agTextColumnFilter",
      cellRenderer: (params) => {
        const customerName = params.data?.customer?.CustomerName;
        const customerId = params.data?.CustomerId;
        return customerName ? (
          <div>
            <div style={{ fontWeight: 500 }}>{customerName}</div>
            <div style={{ fontSize: "12px", color: "#666" }}>
              ID: {customerId}
            </div>
          </div>
        ) : (
          <Tag color="orange">Customer ID: {customerId}</Tag>
        );
      },
    },
    {
      headerName: "SUPPLIER",
      field: "supplier.SupplierName",
      width: 180,
      sortable: true,
      filter: "agTextColumnFilter",
      cellRenderer: (params) => {
        const supplierName = params.data?.supplier?.SupplierName;
        const supplierId = params.data?.SupplierId;
        return supplierName ? (
          <div>
            <div style={{ fontWeight: 500 }}>{supplierName}</div>
            <div style={{ fontSize: "12px", color: "#666" }}>
              ID: {supplierId}
            </div>
          </div>
        ) : (
          <Tag color="orange">Supplier ID: {supplierId}</Tag>
        );
      },
    },
    {
      headerName: "ENQUIRY",
      field: "enquiry.EnquiryNumber",
      width: 150,
      sortable: true,
      filter: "agTextColumnFilter",
      cellRenderer: (params) => {
        const enquiryNo = params.data?.enquiry?.EnquiryNumber;
        const enquiryId = params.data?.EnquiryId;
        return enquiryNo ? (
          <div>
            <div style={{ fontWeight: 500 }}>{enquiryNo}</div>
            <div style={{ fontSize: "12px", color: "#666" }}>
              ID: {enquiryId}
            </div>
          </div>
        ) : (
          <Tag color="orange">{enquiryId}</Tag>
        );
      },
    },
    {
      headerName: "TOTAL AMOUNT",
      field: "GrandTotal",
      width: 140,
      sortable: true,
      filter: "agNumberColumnFilter",
      cellRenderer: (params) => (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            color: "#000000ff",
            fontWeight: 600,
          }}
        >
          <DollarOutlined style={{ marginRight: 4 }} />₹
          {params.value?.toLocaleString()}
        </div>
      ),
    },
    {
      headerName: "ORDER STATUS",
      field: "OrderConfirmation",
      width: 130,
      sortable: true,
      filter: "agSetColumnFilter",
      cellRenderer: (params) => (
        <Tag color={params.value === "Confirmed" ? "success" : "warning"}>
          {params.value?.toUpperCase() || "PENDING"}
        </Tag>
      ),
    },
    {
      headerName: "DEAL OWNER",
      field: "dealOwner.EmployeeName",
      width: 140,
      sortable: true,
      filter: "agTextColumnFilter",
      cellRenderer: (params) => {
        const employeeName = params.data?.dealOwner?.Name;
        const dealOwner = params.data?.DealOwner;
        return employeeName ? (
          <div style={{ display: "flex", alignItems: "center" }}>
            <UserOutlined style={{ marginRight: 4, color: "#666" }} />
            <div>
              <div style={{ fontWeight: 500 }}>{employeeName}</div>
              <div style={{ fontSize: "12px", color: "#666" }}>
                ID: {dealOwner}
              </div>
            </div>
          </div>
        ) : (
          <Tag color="default">{dealOwner}</Tag>
        );
      },
    },
    {
      headerName: "CREATED BY",
      field: "creator.EmployeeName",
      width: 140,
      sortable: true,
      filter: "agTextColumnFilter",
      cellRenderer: (params) => {
        const employeeName = params.data?.creator?.Name;
        const createdBy = params.data?.CreatedBy;
        return employeeName ? (
          <div style={{ display: "flex", alignItems: "center" }}>
            <UserOutlined style={{ marginRight: 4, color: "#666" }} />
            <div>
              <div style={{ fontWeight: 500 }}>{employeeName}</div>
              <div style={{ fontSize: "12px", color: "#666" }}>
                ID: {createdBy}
              </div>
            </div>
          </div>
        ) : (
          <Tag color="default">{createdBy}</Tag>
        );
      },
    },
    {
      headerName: "CREATED AT",
      field: "createdAt",
      width: 180,
      valueFormatter: (params) =>
        dayjs(params.value).format("DD MMM YYYY, hh:mm A"),
      sortable: true,
      filter: "agDateColumnFilter",
    },
    {
      headerName: "ACTIONS",
      width: 220,
      pinned: "right",
      cellRenderer: (params) => (
        <Space size="middle">
          <Tooltip title="Preview Quotation">
            <Button
              type="default"
              shape="circle"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => handlePreview(params.data)}
              style={{
                backgroundColor: "white",
                borderColor: "white",
                color: "black",
              }}
            />
          </Tooltip>
          <Tooltip title="Edit Quotation">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(params.data)}
              style={{ backgroundColor: "#1890ff", borderColor: "#1890ff" }}
            />
          </Tooltip>
          <Tooltip title="Delete Quotation">
            <Popconfirm
              title="Are you sure to delete this quotation?"
              onConfirm={() => handleDelete(params.data.QId)}
              okText={
                <>
                  <CheckOutlined /> Yes
                </>
              }
              cancelText={
                <>
                  <CloseOutlined /> No
                </>
              }
              placement="left"
              icon={<DeleteOutlined style={{ color: "#ff4d4f" }} />}
            >
              <Button
                type="primary"
                shape="circle"
                icon={<DeleteOutlined />}
                size="small"
                danger
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
      suppressHeaderMenuButton: true,
      sortable: false,
      filter: false,
    },
  ];

  // Fetch quotations from API
  const fetchQuotations = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/all`);
      const quotationsData = response.data.data || response.data || [];
      setQuotations(quotationsData);
      setFilteredQuotations(quotationsData);
    } catch (error) {
      console.error("Error fetching quotations:", error);
      showToast("Failed to fetch quotations", "error");
      setQuotations([]);
      setFilteredQuotations([]);
    }
    setLoading(false);
  };

  // Fetch customers
  const fetchCustomers = async () => {
    try {
      const response = await axios.get("http://localhost:8090/customers/all");
      const customersData = response.data?.data || response.data || [];
      setCustomers(customersData);
    } catch (error) {
      console.error("Error fetching customers:", error);
    }
  };

  // Fetch quotation items for preview
  const fetchQuotationItems = async (quotationId) => {
    setLoadingItems(true);
    try {
      const response = await axios.get(
        `http://localhost:8090/quotations/${quotationId}`
      );
      const quotationData = response.data?.data || {};
    
    // If backend returns only single product, wrap it as an array
    const items = quotationData.items || 
                  (quotationData.product ? [quotationData.product] : []);
      console.log("Fetched quotation items:", response.data["items"]);
      setQuotationItems(items);
    } catch (error) {
      console.error("Error fetching quotation items:", error);
      showToast("Failed to fetch quotation items", "error");
      setQuotationItems([]);
    }
    setLoadingItems(false);
  };

  // Search functionality
  const handleSearch = (value) => {
    setSearchText(value);
    if (!value) {
      setFilteredQuotations(quotations);
    } else {
      const filtered = quotations.filter(
        (quotation) =>
          Object.values(quotation).some((field) =>
            String(field).toLowerCase().includes(value.toLowerCase())
          ) ||
          quotation.customer?.CustomerName?.toLowerCase().includes(
            value.toLowerCase()
          ) ||
          quotation.supplier?.SupplierName?.toLowerCase().includes(
            value.toLowerCase()
          ) ||
          quotation.enquiry?.EnquiryNumber?.toLowerCase().includes(
            value.toLowerCase()
          ) ||
          quotation.dealOwner?.EmployeeName?.toLowerCase().includes(
            value.toLowerCase()
          ) ||
          quotation.creator?.EmployeeName?.toLowerCase().includes(
            value.toLowerCase()
          )
      );
      setFilteredQuotations(filtered);
    }
  };

  // Handle edit - Navigate to EditQuotation page
  const handleEdit = (quotation) => {
    console.log("Navigating to edit page with quotation:", quotation);
    navigate("/quotation/edit", {
      state: {
        quotationData: quotation,
        editMode: true,
      },
    });
  };

  // Handle PDF preview
  const handlePreview = async (quotation) => {
    console.log("Opening PDF preview for quotation:", quotation);
    setSelectedQuotationForPreview(quotation);
    setIsPDFModalVisible(true);
    // Fetch items for this quotation
    await fetchQuotationItems(quotation.QId);
  };

  // Helper functions for PDF template calculations
  const calculateTotalBeforeTax = () => {
    return quotationItems
      .reduce((total, item) => {
        const qty = parseFloat(item.RequiredQty) || 0;
        const price = parseFloat(item.UnitPrice) || 0;
        return total + qty * price;
      }, 0)
      .toFixed(2);
  };

  const calculateTotalTax = () => {
    return quotationItems
      .reduce((totalTax, item) => {
        const qty = parseFloat(item.RequiredQty) || 0;
        const price = parseFloat(item.UnitPrice) || 0;
        const cgst = parseFloat(item.Cgst) || 0;
        const sgst = parseFloat(item.Sgst) || 0;
        const rowTotal = qty * price;
        const rowTax = (rowTotal * (cgst + sgst)) / 100;
        return totalTax + rowTax;
      }, 0)
      .toFixed(2);
  };

  const calculateTotalAfterTax = () => {
    const beforeTax = parseFloat(calculateTotalBeforeTax());
    const tax = parseFloat(calculateTotalTax());
    return (beforeTax + tax).toFixed(2);
  };

  // Transform items for PDF template
  const getTableDataForPDF = () => {
    return quotationItems.map((item) => ({
      itemName: item.ItemName || "",
      itemDescription: item.ItemDescription || "",
      code: item.HsnSacCode || item.ItemCode || "",
      qty: item.RequiredQty || 0,
      units: item.Uom || "pcs",
      price: item.UnitPrice || 0,
      cgst: item.Cgst + "%" || "0%",
      sgst: item.Sgst + "%" || "0%",
    }));
  };

  // Handle PDF download
  const handleDownloadPDF = () => {
    try {
      // Create a temporary div to hold the PDF content
      const printContent = document.querySelector(".pdf-template-content");

      if (!printContent) {
        showToast("PDF content not ready for download", "error");
        return;
      }

      // Open print dialog which allows saving as PDF
      const printWindow = window.open("", "_blank");
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Quotation QT-${selectedQuotationForPreview?.QId}</title>
            <style>
              @media print {
                body { margin: 0; }
                .no-print { display: none !important; }
              }
              body {
                font-family: Arial, sans-serif;
                line-height: 1.4;
                color: #333;
              }
              .pdf-container {
                max-width: 210mm;
                margin: 0 auto;
                padding: 20px;
                background: white;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 20px;
              }
              th, td {
                border: 1px solid #ddd;
                padding: 8px;
                text-align: left;
              }
              th {
                background-color: #f5f5f5;
                font-weight: bold;
              }
              .header-section {
                margin-bottom: 20px;
                padding: 15px;
                border: 1px solid #ddd;
              }
              .totals-section {
                margin-top: 20px;
                text-align: right;
              }
              .company-header {
                text-align: center;
                margin-bottom: 30px;
                border-bottom: 2px solid #1890ff;
                padding-bottom: 15px;
              }
            </style>
          </head>
          <body>
            <div class="pdf-container">
              ${printContent.innerHTML}
            </div>
          </body>
        </html>
      `);

      printWindow.document.close();
      printWindow.focus();

      // Wait for content to load then trigger print
      setTimeout(() => {
        printWindow.print();
      }, 250);

      showToast("PDF download initiated", "success");
    } catch (error) {
      console.error("Error downloading PDF:", error);
      showToast("Failed to download PDF", "error");
    }
  };

  // Handle delete
  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      showToast("Quotation deleted successfully");
      fetchQuotations();
    } catch (error) {
      console.error("Error deleting quotation:", error);
      showToast("Failed to delete quotation", "error");
    }
  };

  // Handle modal OK
  const handleOk = async () => {
    try {
      console.log("Form validation starting..."); // Debug log
      const values = await form.validateFields();
      console.log("Form values after validation:", values); // Debug log

      // Get the selected customer data
      const selectedCustomer = customers.find(
        (customer) => (customer.CustomerId || customer.id) === values.CustomerId
      );

      console.log("Selected customer data:", selectedCustomer); // Debug log

      // Navigate to new quotation page with customer data
      navigate("/quotation/create", {
        state: {
          customerId: values.CustomerId,
          customerName:
            selectedCustomer?.CustomerName || selectedCustomer?.name,
          customerData: selectedCustomer,
        },
      });

      // Close modal and reset form
      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);
    } catch (error) {
      console.error("Error in handleOk:", error);

      if (error.errorFields && error.errorFields.length > 0) {
        // Validation error - show which fields failed
        const failedFields = error.errorFields
          .map((f) => (Array.isArray(f.name) ? f.name.join(".") : f.name))
          .join(", ");
        showToast(
          `Please fill in all required fields. Failed fields: ${failedFields}`,
          "error"
        );
      } else {
        showToast("Please select a customer", "error");
      }
    }
  };

  // Handle modal cancel
  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
    setEditingId(null);
  };

  // Handle add new
  const handleAddNew = () => {
    form.resetFields();
    setEditingId(null);
    setIsModalVisible(true);
  };

  useEffect(() => {
    fetchQuotations();
    fetchCustomers();
  }, []);

  return (
    <div style={{ padding: "24px" }}>
      <ToastContainer />
      <Card
        bordered={false}
        title={
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={4} style={{ margin: 0, color: "#1d1d1d" }}>
                Quotation Management
              </Title>
              <Text type="secondary">
                Manage all quotations and pricing information in the system
              </Text>
            </Col>
            <Col>
              <Space>
                <Input
                  placeholder="Search quotations..."
                  prefix={<SearchOutlined />}
                  allowClear
                  onChange={(e) => handleSearch(e.target.value)}
                  style={{ width: 280 }}
                  size="large"
                />
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={handleAddNew}
                  size="large"
                  style={{
                    backgroundColor: "#13c2c2",
                    borderColor: "#13c2c2",
                    fontWeight: 500,
                  }}
                >
                  Add New Quotation
                </Button>
              </Space>
            </Col>
          </Row>
        }
        headStyle={{
          borderBottom: "1px solid #f0f0f0",
          backgroundColor: "#ffffff",
          padding: "16px 24px",
        }}
        bodyStyle={{ padding: "16px 0 0 0", backgroundColor: "#ffffff" }}
        styles={{
          borderRadius: 8,
          header: { borderBottom: "1px solid #f0f0f0" },
          body: { padding: "16px 0 0 0" },
        }}
      >
        <div
          className="ag-theme-alpine"
          style={{
            height: "calc(100vh - 220px)",
            width: "100%",
            borderRadius: 8,
            boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.03)",
          }}
        >
          <AgGridReact
            ref={gridRef}
            rowData={filteredQuotations}
            columnDefs={columnDefs}
            pagination={true}
            paginationPageSize={20}
            loading={loading}
            animateRows={true}
            suppressCellFocus={true}
            popupParent={
              typeof document !== "undefined" ? document.body : undefined
            }
            defaultColDef={{
              resizable: true,
              sortable: true,
              filter: true,
              flex: 1,
              minWidth: 150,
              cellStyle: {
                lineHeight: "1.5",
                padding: "8px 12px",
              },
              filterParams: {
                suppressAndOrCondition: true,
                buttons: [],
                closeOnApply: true,
                debounceMs: 200,
              },
            }}
            overlayLoadingTemplate={
              '<span class="ag-overlay-loading-center">Loading Quotations...</span>'
            }
            overlayNoRowsTemplate={
              '<span style="ag-overlay-no-rows-center">No Quotations found</span>'
            }
            getRowHeight={() => 48}
            suppressRowHoverHighlight={false}
            suppressCellSelection={true}
          />
        </div>
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        title={
          <div style={{ display: "flex", alignItems: "center" }}>
            <FileTextOutlined style={{ marginRight: 8, color: "#1890ff" }} />
            <span>{editingId ? "Edit Quotation" : "Add New Quotation"}</span>
          </div>
        }
        open={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        width={500}
        okText={editingId ? "Update Quotation" : "Create Quotation"}
        cancelText="Cancel"
        okButtonProps={{
          style: { backgroundColor: "#1890ff", borderColor: "#1890ff" },
        }}
      >
        <Form
          form={form}
          layout="vertical"
          style={{ marginTop: 16 }}
          requiredMark={false}
        >
          <Form.Item
            name="CustomerId"
            label={<span style={{ fontWeight: 500 }}>Customer</span>}
            rules={[{ required: true, message: "Please select a customer!" }]}
          >
            <Select
              showSearch
              placeholder="Select a customer"
              optionFilterProp="children"
              style={{ borderRadius: 4 }}
              filterOption={(input, option) =>
                option.children.toLowerCase().includes(input.toLowerCase())
              }
            >
              {customers.map((customer) => (
                <Option
                  key={customer.CustomerId || customer.id}
                  value={customer.CustomerId || customer.id}
                >
                  {customer.CustomerName || customer.name}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* PDF Preview Modal */}
      <Modal
        title={
          <div style={{ display: "flex", alignItems: "center" }}>
            <EyeOutlined style={{ marginRight: 8, color: "#1890ff" }} />
            <span>Quotation Preview - {selectedQuotationForPreview?.QId}</span>
          </div>
        }
        open={isPDFModalVisible}
        onCancel={() => {
          setIsPDFModalVisible(false);
          setSelectedQuotationForPreview(null);
          setQuotationItems([]);
        }}
        width="90vw"
        style={{ top: 20 }}
        footer={[
          <Button
            key="download"
            type="primary"
            icon={<DownloadOutlined />}
            onClick={handleDownloadPDF}
            disabled={loadingItems || !selectedQuotationForPreview}
            style={{
              backgroundColor: "#162c53ff",
              borderColor: "#162c53ff",
              marginRight: 8,
            }}
          >
            Download PDF
          </Button>,
          <Button
            key="close"
            onClick={() => {
              setIsPDFModalVisible(false);
              setSelectedQuotationForPreview(null);
              setQuotationItems([]);
            }}
          >
            Close
          </Button>,
        ]}
      >
        {loadingItems ? (
          <div style={{ textAlign: "center", padding: "40px" }}>
            <div>Loading quotation details...</div>
          </div>
        ) : selectedQuotationForPreview ? (
          <div style={{ maxHeight: "80vh", overflow: "auto" }}>
            <div className="pdf-template-content">
              <PDFTemplate
                selectedCustomer={selectedQuotationForPreview.customer}
                selectedSupplier={selectedQuotationForPreview.supplier}
                selectedEnquiry={selectedQuotationForPreview.enquiry}
                quotationId={selectedQuotationForPreview.QId}
                quotationDate={
                  selectedQuotationForPreview.createdAt
                    ? new Date(selectedQuotationForPreview.createdAt)
                        .toISOString()
                        .split("T")[0]
                    : ""
                }
                tableData={getTableDataForPDF()}
                calculateTotalBeforeTax={calculateTotalBeforeTax}
                calculateTotalTax={calculateTotalTax}
                calculateTotalAfterTax={calculateTotalAfterTax}
                comments={selectedQuotationForPreview.Comments || ""}
                emailRecipients={
                  selectedQuotationForPreview.EmailRecipient || ""
                }
                attachments={selectedQuotationForPreview.Attachments || ""}
                signature={selectedQuotationForPreview.Signature || ""}
                shippingAddress={selectedQuotationForPreview.ShippingAddress || ""}
              />
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
};

export default QuotationOverview;