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
  CheckCircleOutlined,
  FileAddOutlined,
} from "@ant-design/icons";
import axios from "axios";
import dayjs from "dayjs";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAuth } from "../../Auth/AuthforJWT";
import { Navigate, useNavigate } from "react-router-dom";

import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
import SupplierManagement from "../../Components/Supplier";

ModuleRegistry.registerModules([AllCommunityModule]);

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

// const API_URL = "http://localhost:8090/enquiries";
// // const CUSTOMERS_API_URL = "http://localhost:8090/customers";
// const SUPPLIERS_API_URL = "http://localhost:8090/suppliers";

const API_BASE_URL = "http://localhost:8090"; // Define a single base URL
const API_URL = `${API_BASE_URL}/enquiries`;
const SUPPLIERS_API_URL = `${API_BASE_URL}/supplier`;


const RegisterEnquiry = () => {
  const { user } = useAuth();
  const [enquiries, setEnquiries] = useState([]);
  // const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([])
  // const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isReviewModalVisible, setIsReviewModalVisible] = useState(false);
  const [currentEnquiry, setCurrentEnquiry] = useState(null);
  const [form] = Form.useForm();
  const [reviewForm] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filteredEnquiries, setFilteredEnquiries] = useState([]);
  const gridRef = useRef();
  const navigate = useNavigate();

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

  // Enhanced column definitions for AG-Grid with proper alignment and widths
  const columnDefs = [
    {
      headerName: "ENQUIRY NUMBER",
      field: "EnquiryNumber",
      width: 150,
      flex: 0,
      cellClass: ["vertical-middle"],
      headerClass: "header-center",
      sortable: true,
      filter: "agNumberColumnFilter",
      cellStyle: { 
        padding: "0 12px",
        display: "flex",
        alignItems: "center"
      },
    },
    {
      headerName: "DATE",
      field: "Date",
      width: 120,
      flex: 0,
      valueFormatter: (params) => dayjs(params.value).format("DD/MM/YYYY"),
      sortable: true,
      filter: "agDateColumnFilter",
      cellStyle: { 
        display: "flex",
        alignItems: "center",
        padding: "0 12px"
      },
    },
    {
      headerName: "SUPPLIER NAME",
      field: "Supplier.SupplierName",
      width: 200,
      flex: 1,
      sortable: true,
      filter: "agTextColumnFilter",
      cellStyle: { 
        display: "flex",
        alignItems: "center",
        padding: "0 12px"
      },
      cellRenderer: (params) => {
        const SupplierName = params.data?.Supplier?.SupplierName;
        const SupplierId = params.data?.SupplierId;
        return SupplierName ? (
          <div>
            <div style={{ fontWeight: 500 }}>{SupplierName}</div>
            <div style={{ fontSize: "12px", color: "#666" }}>
              ID: {SupplierId}
            </div>
          </div>
        ) : (
          <Tag color="orange">Supplier ID: {SupplierId}</Tag>
        );
      },
    },
    {
      headerName: "PRODUCT DESCRIPTION",
      field: "ProductDescription",
      width: 250,
      flex: 1,
      sortable: true,
      filter: "agTextColumnFilter",
      cellStyle: { 
        display: "flex",
        alignItems: "center",
        padding: "0 12px"
      },
      cellRenderer: (params) => {
        const value = params.value;
        if (!value) return <Tag color="default">Not specified</Tag>;
        return value.length > 50 ? (
          <Tooltip title={value}>
            <span>{value.substring(0, 47)}...</span>
          </Tooltip>
        ) : (
          value
        );
      },
    },
    {
      headerName: "ENQUIRY REFERENCE",
      field: "EnquiryReference",
      width: 160,
      flex: 0,
      sortable: true,
      filter: "agTextColumnFilter",
      cellStyle: { 
        display: "flex",
        alignItems: "center",
        padding: "0 12px"
      },
      cellRenderer: (params) =>
        params.value || <Tag color="default">Not specified</Tag>,
    },
    {
      headerName: "REVIEW STATUS",
      field: "ReviewId",
      width: 130,
      flex: 0,
      cellStyle: { 
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 12px"
      },
      cellRenderer: (params) => {
        const status = params.value;
        const color =
          status === "Pass" ? "green" : status === "Fail" ? "red" : "default";
        return <Tag color={color}>{status}</Tag>;
      },
      sortable: true,
      filter: "agTextColumnFilter",
    },
    {
      headerName: "QUOTATION REF",
      field: "QuatationReference",
      width: 140,
      flex: 0,
      cellStyle: { 
        display: "flex",
        alignItems: "center",
        padding: "0 12px"
      },
      cellRenderer: (params) =>
        params.value || <Tag color="default">Not assigned</Tag>,
    },
    {
      headerName: "CREATED AT",
      field: "CreatedAt",
      width: 180,
      flex: 0,
      valueFormatter: (params) =>
        dayjs(params.value).format("DD/MM/YYYY, hh:mm A"),
      sortable: true,
      filter: "agDateColumnFilter",
      cellStyle: { 
        display: "flex",
        alignItems: "center",
        padding: "0 12px"
      },
    },
    {
      headerName: "ACTIONS",
      width: 140,
      flex: 0,
      pinned: "right",
      lockPosition: true,
      suppressMovable: true,
      sortable: false,
      filter: false,
      suppressHeaderMenuButton: true,
      cellStyle: { 
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-start",
        padding: "0 12px",
        backgroundColor: "#fafafa"
      },
      headerClass: "actions-header",
      cellRenderer: (params) => {
        const isPass = params.data.ReviewId === "Pass";
        const hasWorkOrder = params.data.HasWorkOrder;
        
        return (
          <div style={{ 
            display: 'flex', 
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '8px',
            width: '100%',
            height: '100%'
          }}>
            
           

            {/* Edit Button */}
            <Tooltip title="Edit enquiry">
              <Button
                type="primary"
                shape="circle"
                icon={<EditOutlined />}
                size="small"
                onClick={() => handleEdit(params.data)}
                style={{ 
                  backgroundColor: "#1890ff", 
                  borderColor: "#1890ff",
                  width: 28,
                  height: 28,
                  minWidth: 28,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              />
            </Tooltip>

            {/* Delete Button */}
            <Tooltip title="Delete enquiry">
              <Popconfirm
                title="Are you sure to delete this enquiry?"
                onConfirm={() => handleDelete(params.data.EnquiryNumber)}
                okText={<><CheckOutlined /> Yes</>}
                cancelText={<><CloseOutlined /> No</>}
                placement="left"
                icon={<DeleteOutlined style={{ color: "#ff4d4f" }} />}
              >
                <Button
                  type="primary"
                  shape="circle"
                  icon={<DeleteOutlined />}
                  size="small"
                  danger
                  style={{ 
                    width: 28,
                    height: 28,
                    minWidth: 28,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                />
              </Popconfirm>
            </Tooltip>
          </div>
        );
      }
    }
  ];

  const fetchEnquiries = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/all`);
      setEnquiries(response.data.data);
      setFilteredEnquiries(response.data.data);
    } catch (error) {
      showToast("Failed to fetch enquiries", "error");
      console.error("Error fetching enquiries:", error);
    } finally {
      setLoading(false);
    }
  };

const fetchSuppliers = async () => {
  try {
    const response = await axios.get(`${SUPPLIERS_API_URL}/all`);
    
    // Check if the nested 'data' array exists before setting state
    if (response.data && Array.isArray(response.data.data)) {
      setSuppliers(response.data.data);
    } else {
      console.error("Unexpected data format received from suppliers API:", response.data);
      showToast("Could not read supplier data from server.", "error");
    }
  } catch (error) {
    showToast("Failed to fetch Suppliers", "error");
    console.error("Error fetching Suppliers:", error);
  }
};


  const handleSearch = (value) => {
    setSearchText(value);
    if (!value) {
      setFilteredEnquiries(enquiries);
      return;
    }
    const filtered = enquiries.filter(
      (enquiry) =>
        enquiry.EnquiryNumber.toString().includes(value) ||
        enquiry.SupplierId.toString().includes(value) ||
        (enquiry.Supplier?.SupplierName &&
          enquiry.Supplier.SupplierName.toLowerCase().includes(
            value.toLowerCase()
          )) ||
        (enquiry.ProductDescription &&
          enquiry.ProductDescription.toLowerCase().includes(
            value.toLowerCase()
          )) ||
        (enquiry.EnquiryReference &&
          enquiry.EnquiryReference.toLowerCase().includes(
            value.toLowerCase()
          )) ||
        enquiry.ReviewId.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredEnquiries(filtered);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      // if (values.Date) {
      //   values.Date = values.Date.toISOString();
      // }

      const userId =
        user?.EmployeesId ||
        user?.id ||
        user?.userId ||
        user?.employeeId ||
        user?.EmployeeId;

      if (!userId) {
        console.error("No valid user ID found in user object:", user);
        showToast(
          "User information not available. Please login again.",
          "error"
        );
        return;
      }

      if (editingId) {
        values.UpdatedBy = userId;
      } else {
        values.CreatedBy = userId;
        values.UpdatedBy = userId;
      }

      setLoading(true);
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, values);
        showToast("Enquiry updated successfully");
      } else {
        const { EnquiryNumber, ...submitData } = values;
        await axios.post(`${API_URL}/create`, submitData);
        showToast("Enquiry created successfully");
      }

      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);
      fetchEnquiries();
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Operation failed";
      showToast(errorMsg, "error");
      console.error("Error submitting form:", error);
    } finally {
      setLoading(false);
    }
  };



  
  const handleCreateWorkOrder = (enquiry) => {
    showToast(`Creating work order for enquiry ${enquiry.EnquiryNumber}`);
    console.log("Creating work order for:", enquiry);
    navigate("/work-order");
  };

  const handleEdit = (enquiry) => {
    setEditingId(enquiry.EnquiryNumber);
    form.setFieldsValue({
      EnquiryNumber: enquiry.EnquiryNumber,
      Date: enquiry.Date ? dayjs(enquiry.Date) : null,
      SupplierId: enquiry.SupplierId,
      ProductDescription: enquiry.ProductDescription,
      EnquiryReference: enquiry.EnquiryReference,
      ReviewId: enquiry.ReviewId,
      QuatationReference: enquiry.QuatationReference,
      Remarks: enquiry.Remarks,
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/${id}`);
      showToast("Enquiry deleted successfully");
      fetchEnquiries();
    } catch (error) {
      showToast("Failed to delete enquiry", "error");
      console.error("Error deleting enquiry:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
    setEditingId(null);
  };

 

  useEffect(() => {
    fetchEnquiries();
    fetchSuppliers();
  }, []);

  return (
    <div style={{ padding: "24px" }}>
      <ToastContainer />
      
      {/* Enhanced Styles for better alignment and appearance */}
      <style>{`
        /* Ensure popup sits above everything */
        .custom-ag-theme .ag-popup {
          z-index: 9999;
        }

        /* Filter popup container styling */
        .custom-ag-theme .ag-filter {
          min-width: 260px;
          max-width: 380px;
          background: #ffffff;
          border-radius: 8px;
          box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12);
          padding: 10px;
          box-sizing: border-box;
        }

        /* Layout inside filter: stack the operator select and input nicely */
        .custom-ag-theme .ag-filter .ag-filter-body {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        /* The text input inside AG filter */
        .custom-ag-theme .ag-filter input.ag-input-field-input {
          height: 36px !important;
          line-height: 1;
          padding: 6px 10px 6px 36px !important;
          font-size: 14px;
          border-radius: 6px;
          border: 1px solid #e6eaf0;
          box-sizing: border-box;
        }

        /* Operator select styling */
        .custom-ag-theme .ag-filter .ag-filter-type,
        .custom-ag-theme .ag-filter .ag-filter-params {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .custom-ag-theme .ag-filter select.ag-select {
          height: 36px !important;
          padding: 6px 10px !important;
          border-radius: 6px;
          border: 1px solid #e6eaf0;
          background: #fff;
          box-sizing: border-box;
        }

        /* Header styling */
        .custom-ag-theme .ag-header {
          background: #fafafa;
          border-bottom: 2px solid #e8e8e8;
          font-weight: 600;
        }
        
        .custom-ag-theme .ag-header-cell {
          border-right: 1px solid #e8e8e8;
        }
        
        .custom-ag-theme .actions-header {
          background: #f0f0f0 !important;
          text-align: center;
        }

        /* Row styling */
        .custom-ag-theme .ag-row {
          border-bottom: 1px solid #f0f0f0;
        }
        
        .custom-ag-theme .ag-row:hover {
          background-color: #f8f9fa !important;
        }

        /* Cell alignment */
        .vertical-middle {
          display: flex;
          align-items: center;
        }

        /* Actions column specific styling */
        .custom-ag-theme .ag-pinned-right-cols-container {
          border-left: 2px solid #e8e8e8;
          background: #fafafa;
        }

        /* Ensure proper scrolling and overflow handling */
        .custom-ag-theme .ag-root-wrapper {
          overflow: visible !important;
        }
        
        /* Fix for button alignment in actions */
        .custom-ag-theme .ag-cell {
          border-right: 1px solid #f0f0f0;
        }
      `}</style>
      
      <Card
        bordered={false}
        title={
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={4} style={{ margin: 0, color: "#1d1d1d" }}>
                Enquiry Management
              </Title>
              <Text type="secondary">
                Manage all enquiry records in the system
              </Text>
            </Col>
            <Col>
              <Space>
                <Input
                  placeholder="Search enquiries..."
                  prefix={<SearchOutlined />}
                  allowClear
                  onChange={(e) => handleSearch(e.target.value)}
                  style={{ width: 280 }}
                  size="large"
                />
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => setIsModalVisible(true)}
                  size="large"
                  style={{
                    backgroundColor: "#13c2c2",
                    borderColor: "#13c2c2",
                    fontWeight: 500,
                  }}
                >
                  Register Enquiry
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
        bodyStyle={{ 
          padding: "16px 0 0 0",
          backgroundColor: "#ffffff" 
        }}
        style={{
          borderRadius: 8,
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          overflow: "hidden",
        }}
      >
        <div
          className="ag-theme-alpine custom-ag-theme"
          style={{
            height: "calc(100vh - 220px)",
            width: "100%",
            borderRadius: 8,
            boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.03)",
          }}
        >
          <AgGridReact
            ref={gridRef}
            rowData={filteredEnquiries}
            columnDefs={columnDefs}
            pagination={true}
            paginationPageSize={20}
            loading={loading}
            animateRows={true}
            suppressCellFocus={true}
            popupParent={typeof document !== "undefined" ? document.body : undefined}
            defaultColDef={{
              resizable: true,
              sortable: true,
              filter: true,
              minWidth: 100,
              cellStyle: {
                lineHeight: "1.5",
                padding: "8px 12px",
                display: "flex",
                alignItems: "center"
              },
            }}
            overlayLoadingTemplate={
              '<span class="ag-overlay-loading-center">Loading enquiries...</span>'
            }
            overlayNoRowsTemplate={
              '<span style="ag-overlay-no-rows-center">No enquiries found</span>'
            }
            getRowHeight={() => 52}
            suppressRowHoverHighlight={false}
            suppressCellSelection={true}
            suppressColumnMoveAnimation={true}
            suppressMovableColumns={false}
          />
        </div>
      </Card>

      {/* Main Enquiry Modal */}
      <Modal
        title={
          <div style={{ display: "flex", alignItems: "center" }}>
            {editingId ? (
              <>
                <EditOutlined
                  style={{ color: "#1890ff", fontSize: 20, marginRight: 8 }}
                />
                <span style={{ fontSize: 18, fontWeight: 500 }}>
                  Edit Enquiry
                </span>
              </>
            ) : (
              <>
                <PlusOutlined
                  style={{ color: "#13c2c2", fontSize: 20, marginRight: 8 }}
                />
                <span style={{ fontSize: 18, fontWeight: 500 }}>
                  Register New Enquiry
                </span>
              </>
            )}
          </div>
        }
        visible={isModalVisible}
        onOk={handleSubmit}
        onCancel={handleCancel}
        confirmLoading={loading}
        width={800}
        footer={[
          <Button
            key="back"
            onClick={handleCancel}
            size="large"
            style={{ padding: "0 24px" }}
          >
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={loading}
            onClick={handleSubmit}
            size="large"
            style={{
              padding: "0 24px",
              backgroundColor: editingId ? "#1890ff" : "#13c2c2",
              borderColor: editingId ? "#1890ff" : "#13c2c2",
            }}
          >
            {editingId ? "Update Enquiry" : "Register Enquiry"}
          </Button>,
        ]}
        bodyStyle={{ padding: "24px 0" }}
      >
        <Form form={form} layout="vertical" size="large">
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="EnquiryNumber"
                label={<span style={{ fontWeight: 500 }}>Enquiry Number</span>}
              >
                <Input
                  placeholder="Auto-generated"
                  disabled
                  style={{ borderRadius: 4, backgroundColor: "#f5f5f5" }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="Date"
                label={<span style={{ fontWeight: 500 }}>Date</span>}
                rules={[
                  { required: true, message: "Please select enquiry date!" },
                ]}
              >
                <DatePicker
                  style={{ width: "100%", borderRadius: 4 }}
                  format="DD/MM/YYYY"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="SupplierId"
                label={<span style={{ fontWeight: 500 }}>Supplier</span>}
                rules={[
                  { required: true, message: "Please select a supplier!" },
                ]}
              >
                <Select
                  showSearch
                  placeholder="Select a Supplier"
                  optionFilterProp="children"
                  optionLabelProp="label"
                  style={{ borderRadius: 4 }}
                  filterOption={(input, option) =>
                    option.children.toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {suppliers.map((supplier) => (
                    <Option
                      key={supplier.SupplierId}
                      value={supplier.SupplierId}
                      label={`${supplier.SupplierName} - ${supplier.SupplierLocation}`}
                    >
                      <div>
                        <div style={{ fontWeight: 500 }}>
                          {supplier.SupplierName} - {supplier.SupplierLocation}
                        </div>
                        <div style={{ fontSize: "12px", color: "#666" }}>
                          ID: {supplier.SupplierId} | Phone:{" "}
                          {supplier.ContactNumber}
                        </div>
                      </div>
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="EnquiryReference"
                label={
                  <span style={{ fontWeight: 500 }}>Enquiry Reference</span>
                }
              >
                <Input
                  placeholder="e.g. REF-2025-001"
                  style={{ borderRadius: 4 }}
                />
              </Form.Item>
              
            </Col>
          </Row>

          <Form.Item
            name="ProductDescription"
            label={<span style={{ fontWeight: 500 }}>Product Description</span>}
          >
            <TextArea
              rows={3}
              placeholder="Detailed description of the product or service"
              style={{ borderRadius: 4 }}
            />
          </Form.Item>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="ReviewId"
                label={<span style={{ fontWeight: 500 }}>Review Status</span>}
                rules={[
                  { required: true, message: "Please select review status!" },
                ]}
              >
                <Select
                  placeholder="Select review status"
                  style={{ borderRadius: 4 }}
                >
                  <Option value="Pass">Pass</Option>
                  <Option value="Fail">Fail</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="QuatationReference"
                label={
                  <span style={{ fontWeight: 500 }}>Quotation Reference</span>
                }
              >
                <Input
                  placeholder="e.g. 2001"
                  type="number"
                  style={{ borderRadius: 4 }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="Remarks"
            label={<span style={{ fontWeight: 500 }}>Remarks</span>}
          >
            <TextArea
              rows={2}
              placeholder="Any additional notes about this enquiry"
              style={{ borderRadius: 4 }}
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* Review Modal */}
      
    </div>
  );
};

export default RegisterEnquiry;