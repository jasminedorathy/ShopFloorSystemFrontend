import React, { useState, useEffect, useRef, useCallback } from "react";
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
  Select,
  Tag,
  AutoComplete,
  Spin,
  message,
  List,
  Descriptions,
  InputNumber,
  Divider,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  CheckOutlined,
  CloseOutlined,
  EyeOutlined,
  PercentageOutlined,
} from "@ant-design/icons";
import axios from "axios";
import dayjs from "dayjs";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const API_URL = "http://localhost:8090/customers";
const PINCODE_API_URL = "http://localhost:8090/customers/pincodes";

const CustomerManagement = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isViewModalVisible, setIsViewModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [pincodeOptions, setPincodeOptions] = useState([]);
  const [stateOptions, setStateOptions] = useState([]);
  const [pincodeData, setPincodeData] = useState({});
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [contactNumbers, setContactNumbers] = useState([""]);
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

  // Fetch pincodes from API
  const fetchPincodes = useCallback(async (searchText = "") => {
    setPincodeLoading(true);
    try {
      const response = await axios.get(
        `${PINCODE_API_URL}${searchText ? `?search=${searchText}` : ""}`
      );
      const options = response.data.data.map((pincode) => ({
        value: pincode.Pincode,
        label: `${pincode.Pincode} - ${pincode.Location}`,
        pincode: pincode.Pincode,
        location: pincode.Location,
        state: pincode.State,
      }));
      setPincodeOptions(options);
      
      // Create a mapping of pincodes to their data for validation
      const pincodeMap = {};
      response.data.data.forEach(pincode => {
        pincodeMap[pincode.Pincode] = {
          location: pincode.Location,
          state: pincode.State
        };
      });
      setPincodeData(pincodeMap);
      
      // Extract unique states for the dropdown
      const uniqueStates = [...new Set(response.data.data.map(item => item.State))];
      setStateOptions(uniqueStates.map(state => ({
        value: state,
        label: state
      })));
    } catch (error) {
      console.error("Error fetching pincodes:", error);
    } finally {
      setPincodeLoading(false);
    }
  }, []);

  // Handle pincode search
  const handlePincodeSearch = (value) => {
    if (value) {
      fetchPincodes(value);
    } else {
      fetchPincodes();
    }
  };

  // Handle pincode selection
  const handlePincodeSelect = (value, option) => {
    // Extract location and state from the selected pincode option
    if (option) {
      form.setFieldsValue({
        CustomerLocation: option.location,
        State: option.state,
        Pincode: option.pincode,
      });
    }
  };

  // Custom validator for pincode
  const validatePincode = (_, value) => {
    if (!value) {
      return Promise.reject(new Error('Please select a pincode!'));
    }
    
    // Check if the pincode exists in our pincode data
    if (!pincodeData[value]) {
      return Promise.reject(new Error('Please select a valid pincode from the list!'));
    }
    
    return Promise.resolve();
  };

  // Enhanced column definitions for AG-Grid
  const columnDefs = [
    {
      headerName: "CUSTOMER ID",
      field: "CustomerId",
      width: 120,
      cellClass: "vertical-middle",
      sortable: true,
      filter: "agNumberColumnFilter",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center'
      },
    },
    {
      headerName: "CUSTOMER NAME",
      field: "CustomerName",
      flex: 1.2,
      minWidth: 180,
      cellClass: "vertical-middle",
      sortable: true,
      filter: "agTextColumnFilter",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center'
      },
    },
    {
      headerName: "LOCATION",
      field: "CustomerLocation",
      flex: 1,
      minWidth: 150,
      cellClass: "vertical-middle",
      sortable: true,
      filter: "agTextColumnFilter",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center',
        fontWeight: 500 
      },
    },
    {
      headerName: "WINDOW",
      field: "CustomerWindow",
      flex: 1,
      minWidth: 140,
      cellClass: "vertical-middle",
      filter: "agTextColumnFilter",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center'
      },
      cellRenderer: (params) =>
        params.value || <Tag color="default">Not specified</Tag>,
    },
    {
      headerName: "CONTACT",
      field: "ContactNumber",
      flex: 1,
      minWidth: 140,
      cellClass: "vertical-middle",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center',
      },
      valueFormatter: (params) => {
        if (!params.value) return "";
        const contacts = params.value.split(",");
        return contacts.length > 1 
          ? `${contacts[0]} +${contacts.length - 1} more` 
          : contacts[0];
      },
    },
    {
      headerName: "STATE",
      field: "State",
      flex: 1,
      minWidth: 140,
      cellClass: "vertical-middle",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center',
      },
    },
    {
      headerName: "PINCODE",
      field: "Pincode",
      flex: 1,
      minWidth: 140,
      cellClass: "vertical-middle",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center',
      },
    },
    {
      headerName: "CGST %",
      field: "CGST",
      width: 100,
      cellClass: "vertical-middle",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center',
      },
      valueFormatter: (params) => params.value ? `${params.value}%` : '0%',
    },
    {
      headerName: "SGST %",
      field: "SGST",
      width: 100,
      cellClass: "vertical-middle",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center',
      },
      valueFormatter: (params) => params.value ? `${params.value}%` : '0%',
    },
    {
      headerName: "BILLING ADDRESS",
      field: "BillingAddress",
      flex: 1,
      minWidth: 140,
      cellClass: "vertical-middle",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center',
      },
      valueFormatter: (params) => {
        if (!params.value) return "";
        return params.value.length > 20 
          ? `${params.value.substring(0, 20)}...` 
          : params.value;
      },
    },
    {
      headerName: "EMAIL",
      field: "Email",
      flex: 1.3,
      minWidth: 200,
      cellClass: "vertical-middle",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center'
      },
      cellRenderer: (params) =>
        params.value || <Tag color="default">Not specified</Tag>,
    },
    {
      headerName: "CREATED AT",
      field: "CreatedAt",
      flex: 1,
      minWidth: 160,
      cellClass: "vertical-middle",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center'
      },
      valueFormatter: (params) =>
        dayjs(params.value).format("DD/MM/YYYY, hh:mm A"),
      sortable: true,
      filter: "agDateColumnFilter",
    },
    {
      headerName: "UPDATED AT",
      field: "UpdatedAt",
      flex: 1,
      minWidth: 160,
      cellClass: "vertical-middle",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center'
      },
      valueFormatter: (params) =>
        dayjs(params.value).format("DD/MM/YYYY, hh:mm A"),
      sortable: true,
      filter: "agDateColumnFilter",
    },
    {
      headerName: "ACTIONS",
      width: 180,
      pinned: "right",
      cellClass: "actions-cell",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      },
      cellRenderer: (params) => (
        <Space size="small">
          <Tooltip title="View customer details">
            <Button
              type="default"
              shape="circle"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => handleView(params.data)}
              style={{ color: "#52c41a", borderColor: "#52c41a" }}
            />
          </Tooltip>
          <Tooltip title="Edit customer">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(params.data)}
              style={{ backgroundColor: "#1890ff", borderColor: "#1890ff" }}
            />
          </Tooltip>
          <Tooltip title="Delete customer">
            <Popconfirm
              title="Are you sure to delete this customer?"
              onConfirm={() => handleDelete(params.data.CustomerId)}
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
      suppressMenu: true,
      sortable: false,
      filter: false,
      resizable: false,
    },
  ];

  // Fetch customers from API
  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/all`);
      setCustomers(response.data.data);
      setFilteredCustomers(response.data.data);
    } catch (error) {
      showToast("Failed to fetch customers", "error");
      console.error("Error fetching customers:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Handle search functionality
  const handleSearch = (value) => {
    if (!value) {
      setFilteredCustomers(customers);
      return;
    }
    const filtered = customers.filter(
      (customer) =>
        (customer.CustomerName || "")
          .toLowerCase()
          .includes(value.toLowerCase()) ||
        (customer.CustomerLocation || "")
          .toLowerCase()
          .includes(value.toLowerCase()) ||
        (customer.ContactNumber || "").includes(value) ||
        (customer.State || "").toLowerCase().includes(value.toLowerCase()) ||
        (customer.Pincode || "").includes(value) ||
        (customer.CustomerId || "").toString().includes(value)
    );
    setFilteredCustomers(filtered);
  };

  // Handle create or update customer
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      // Additional validation to ensure pincode is from the list
      if (!pincodeData[values.Pincode]) {
        message.error('Please select a valid pincode from the list!');
        return;
      }

      // Combine contact numbers into a comma-separated string
      const contactNumbersValue = contactNumbers
        .filter(num => num.trim() !== "")
        .join(",");

      setLoading(true);
      if (editingId) {
        // Update existing customer
        await axios.put(`${API_URL}/${editingId}`, {
          ...values,
          ContactNumber: contactNumbersValue
        });
        showToast("Customer updated successfully");
      } else {
        // Create new customer
        await axios.post(`${API_URL}/add`, {
          ...values,
          ContactNumber: contactNumbersValue
        });
        showToast("Customer created successfully");
      }

      setIsModalVisible(false);
      form.resetFields();
      setContactNumbers([""]);
      setEditingId(null);
      fetchCustomers();
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Operation failed";
      showToast(errorMsg, "error");
      console.error("Error submitting form:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle view button click
  const handleView = (customer) => {
    setSelectedCustomer(customer);
    setIsViewModalVisible(true);
  };

  // Handle edit button click
  const handleEdit = (customer) => {
    setEditingId(customer.CustomerId);
    
    // Split contact numbers if they exist
    const contactNumbersArray = customer.ContactNumber 
      ? customer.ContactNumber.split(",") 
      : [""];
    
    setContactNumbers(contactNumbersArray);
    
    form.setFieldsValue({
      CustomerName: customer.CustomerName,
      CustomerLocation: customer.CustomerLocation,
      CustomerWindow: customer.CustomerWindow,
      Email: customer.Email,
      Remarks: customer.Remarks,
      BillingAddress: customer.BillingAddress,
      State: customer.State,
      Pincode: customer.Pincode,
      CGST: customer.CGST || 0,
      SGST: customer.SGST || 0,
    });
    
    setIsModalVisible(true);
  };

  // Handle delete button click
  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/${id}`);
      showToast("Customer deleted successfully");
      fetchCustomers();
    } catch (error) {
      showToast("Failed to delete customer", "error");
      console.error("Error deleting customer:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle modal cancel
  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
    setContactNumbers([""]);
    setEditingId(null);
  };

  // Handle view modal cancel
  const handleViewCancel = () => {
    setIsViewModalVisible(false);
    setSelectedCustomer(null);
  };

  // Handle modal open
  const handleModalOpen = () => {
    setIsModalVisible(true);
    setContactNumbers([""]);
    fetchPincodes(); // Fetch pincodes when modal opens
  };

  // Handle adding a new contact number field
  const addContactField = () => {
    setContactNumbers([...contactNumbers, ""]);
  };

  // Handle removing a contact number field
  const removeContactField = (index) => {
    if (contactNumbers.length > 1) {
      const newContactNumbers = [...contactNumbers];
      newContactNumbers.splice(index, 1);
      setContactNumbers(newContactNumbers);
    }
  };

  // Handle contact number input change
  const handleContactChange = (index, value) => {
    const newContactNumbers = [...contactNumbers];
    newContactNumbers[index] = value;
    setContactNumbers(newContactNumbers);
  };

  // Initial data fetch
  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  return (
    <div style={{ padding: "24px", backgroundColor: "#f5f5f5", minHeight: "100vh" }}>
      <ToastContainer />

      {/* ======= Styles to fix filter popup overlap & alignment ======= */}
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

        /* Operator select (Equals / Contains) styling */
        .custom-ag-theme .ag-filter .ag-filter-type,
        .custom-ag-theme .ag-filter .ag-filter-params {
          display:flex;
          align-items:center;
          gap:8px;
        }
        
        .custom-ag-theme .ag-filter select.ag-select {
          height: 36px !important;
          padding: 6px 10px !important;
          border-radius: 6px;
          border: 1px solid #e6eaf0;
          background: #fff;
          box-sizing: border-box;
        }

        /* Place the small icon to the left inside popup header (if present) */
        .custom-ag-theme .ag-filter .ag-filter-header {
          position: relative;
          padding-left: 36px;
        }
        
        .custom-ag-theme .ag-filter .ag-filter-header .ag-icon {
          position: absolute;
          left: 10px;
          top: 50%;
          transform: translateY(-50%);
          opacity: 0.55;
          pointer-events: none;
        }

        /* Header cell icons spacing (so header icons don't overlap text) */
        .custom-ag-theme .ag-header-cell .ag-header-cell-label .ag-icon {
          margin-left: 6px;
          opacity: 0.85;
        }

        /* row appearance similar to your design */
        .custom-ag-theme .ag-header {
          background: #ffffff;
          border-bottom: 1px solid #f0f0f0;
        }

        /* Ensure vertical alignment for all cells */
        .vertical-middle {
          display: flex !important;
          align-items: center !important;
        }

        /* Actions column specific styling */
        .actions-cell {
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
        }

        /* Actions header alignment */
        .custom-ag-theme .ag-header-cell:last-child .ag-header-cell-label {
          justify-content: center !important;
        }

        /* Pinned column styling */
        .custom-ag-theme .ag-pinned-right-header,
        .custom-ag-theme .ag-pinned-right-cols-container {
          border-left: 1px solid #e6eaf0;
        }

        /* small responsive tweak: ensure tooltip/popups not clipped */
        .custom-ag-theme .ag-root-wrapper {
          overflow: visible !important;
        }

        /* Row height consistency */
        .custom-ag-theme .ag-row {
          border-bottom: 1px solid #f5f5f5;
        }

        .custom-ag-theme .ag-cell {
          border-right: none;
        }

        /* Monospace styling for contact numbers */
        .text-monospace {
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace !important;
        }

        /* Custom styling for the grid */
        .ag-theme-alpine {
          --ag-header-background-color: #fafafa;
          --ag-odd-row-background-color: #fcfcfc;
          --ag-header-foreground-color: #595959;
          --ag-border-color: #f0f0f0;
          --ag-row-border-width: 1px;
          --ag-row-border-color: #f0f0f0;
        }

        .ag-theme-alpine .ag-header-cell {
          font-weight: 600;
        }

        .ag-theme-alpine .ag-cell {
          padding: 12px;
        }
      `}</style>

      <Card
        bordered={false}
        title={
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={3} style={{ margin: 0, color: "#1d1d1d" }}>
                Customer Management
              </Title>
              <Text type="secondary">Manage all customer records in the system</Text>
            </Col>
            <Col>
              <Space>
                <Input
                  placeholder="Search customers..."
                  prefix={<SearchOutlined />}
                  allowClear
                  onChange={(e) => handleSearch(e.target.value)}
                  style={{ width: 300 }}
                  size="large"
                />
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={handleModalOpen}
                  size="large"
                  style={{
                    backgroundColor: "#1890ff",
                    borderColor: "#1890ff",
                    fontWeight: 500,
                    borderRadius: 6,
                    boxShadow: "0 2px 8px rgba(24, 144, 255, 0.3)",
                  }}
                >
                  Add Customer
                </Button>
              </Space>
            </Col>
          </Row>
        }
        headStyle={{
          borderBottom: "1px solid #f0f0f0",
          backgroundColor: "#ffffff",
          padding: "20px 24px",
        }}
        bodyStyle={{ padding: 0, backgroundColor: "#ffffff" }}
        style={{
          borderRadius: 12,
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          overflow: "hidden",
        }}
      >
        <div
          className="ag-theme-alpine custom-ag-theme"
          style={{
            height: "calc(100vh - 220px)",
            width: "100%",
          }}
        >
          <AgGridReact
            ref={gridRef}
            rowData={filteredCustomers}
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
              cellStyle: {
                lineHeight: "1.5",
                padding: "12px",
              },
              filterParams: {
                suppressAndOrCondition: true,
                buttons: [],
                closeOnApply: true,
                debounceMs: 200,
              },
            }}
            overlayLoadingTemplate={
              '<span class="ag-overlay-loading-center">Loading customers...</span>'
            }
            overlayNoRowsTemplate={
              '<span class="ag-overlay-no-rows-center">No customers found</span>'
            }
            getRowHeight={() => 52}
            suppressRowHoverHighlight={false}
            suppressCellSelection={true}
          />
        </div>
      </Card>

      <Modal
        title={
          <div style={{ display: "flex", alignItems: "center" }}>
            {editingId ? (
              <>
                <EditOutlined style={{ color: "#1890ff", fontSize: 20, marginRight: 10 }} />
                <span style={{ fontSize: 18, fontWeight: 600 }}>Edit Customer</span>
              </>
            ) : (
              <>
                <PlusOutlined style={{ color: "#1890ff", fontSize: 20, marginRight: 10 }} />
                <span style={{ fontSize: 18, fontWeight: 600 }}>Create New Customer</span>
              </>
            )}
          </div>
        }
        open={isModalVisible}
        onOk={handleSubmit}
        onCancel={handleCancel}
        confirmLoading={loading}
        width={750}
        footer={[
          <Button key="back" onClick={handleCancel} size="large" style={{ padding: "0 24px" }}>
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
              backgroundColor: "#1890ff",
              borderColor: "#1890ff",
            }}
          >
            {editingId ? "Update Customer" : "Create Customer"}
          </Button>,
        ]}
        bodyStyle={{ padding: "24px 0" }}
      >
        <Form form={form} layout="vertical" size="large">
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="CustomerName"
                label={<span style={{ fontWeight: 500 }}>Customer Name</span>}
                rules={[{ required: true, message: "Please input customer name!" }]}
              >
                <Input placeholder="e.g. ABC Corporation" style={{ borderRadius: 6 }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="CustomerLocation"
                label={<span style={{ fontWeight: 500 }}>Location</span>}
                rules={[{ required: true, message: "Please input location!" }]}
              >
                <Input placeholder="e.g. Bangalore, India" style={{ borderRadius: 6 }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item name="CustomerWindow" label={<span style={{ fontWeight: 500 }}>Window (Optional)</span>}>
                <Input placeholder="e.g. 9AM-5PM, Mon-Fri" style={{ borderRadius: 6 }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="State"
                label={<span style={{ fontWeight: 500 }}>State</span>}
                rules={[{ required: true, message: "Please select state!" }]}
              >
                <Select
                  placeholder="Select state"
                  style={{ width: "100%", borderRadius: 6 }}
                  allowClear
                  options={stateOptions}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="Pincode"
                label={<span style={{ fontWeight: 500 }}>Pincode</span>}
                rules={[
                  { required: true, message: "Please select a valid pincode!" },
                  { validator: validatePincode }
                ]}
              >
                <AutoComplete
                  options={pincodeOptions}
                  placeholder="Search and select pincode"
                  onSearch={handlePincodeSearch}
                  onSelect={handlePincodeSelect}
                  filterOption={(inputValue, option) =>
                    option.label.toLowerCase().includes(inputValue.toLowerCase())
                  }
                  notFoundContent={pincodeLoading ? <Spin size="small" /> : "No pincodes found"}
                  style={{ width: "100%", borderRadius: 6 }}
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="Email"
                label={<span style={{ fontWeight: 500 }}>Email (Optional)</span>}
                rules={[{ type: "email", message: "Please enter a valid email!" }]}
              >
                <Input placeholder="e.g. contact@abccorp.com" style={{ borderRadius: 6 }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="CGST"
                label={<span style={{ fontWeight: 500 }}>CGST % (Optional)</span>}
                rules={[
                  { type: 'number', min: 0, max: 100, message: 'CGST must be between 0 and 100' }
                ]}
              >
                <InputNumber
                  min={0}
                  max={100}
                  placeholder="0"
                  style={{ width: "100%", borderRadius: 6 }}
                  addonAfter={<PercentageOutlined />}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="SGST"
                label={<span style={{ fontWeight: 500 }}>SGST % (Optional)</span>}
                rules={[
                  { type: 'number', min: 0, max: 100, message: 'SGST must be between 0 and 100' }
                ]}
              >
                <InputNumber
                  min={0}
                  max={100}
                  placeholder="0"
                  style={{ width: "100%", borderRadius: 6 }}
                  addonAfter={<PercentageOutlined />}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label={<span style={{ fontWeight: 500 }}>Contact Numbers</span>}
            required
            tooltip="At least one contact number is required"
          >
            {contactNumbers.map((number, index) => (
              <Space key={index} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                <Input
                  placeholder="e.g. 9876543210"
                  value={number}
                  onChange={(e) => handleContactChange(index, e.target.value)}
                  style={{ width: '90%', borderRadius: 6 }}
                />
                {contactNumbers.length > 1 && (
                  <Button
                    type="text"
                    danger
                    onClick={() => removeContactField(index)}
                    style={{ width: '10%' }}
                  >
                    Remove
                  </Button>
                )}
              </Space>
            ))}
            <Button type="dashed" onClick={addContactField} block icon={<PlusOutlined />} style={{ borderRadius: 6 }}>
              Add Contact Number
            </Button>
          </Form.Item>

          <Form.Item
            name="BillingAddress"
            label={<span style={{ fontWeight: 500 }}>Billing Address</span>}
            rules={[{ required: true, message: "Please input billing address!" }]}
          >
            <TextArea rows={3} placeholder="Complete billing address" style={{ borderRadius: 6 }} />
          </Form.Item>

          <Form.Item name="Remarks" label={<span style={{ fontWeight: 500 }}>Remarks (Optional)</span>}>
            <TextArea rows={2} placeholder="Any additional notes about this customer" style={{ borderRadius: 6 }} />
          </Form.Item>
        </Form>
      </Modal>

      {/* View Customer Details Modal */}
      <Modal
        title={
          <div style={{ display: "flex", alignItems: "center" }}>
            <EyeOutlined style={{ color: "#52c41a", fontSize: 20, marginRight: 10 }} />
            <span style={{ fontSize: 18, fontWeight: 600 }}>Customer Details</span>
          </div>
        }
        open={isViewModalVisible}
        onCancel={handleViewCancel}
        footer={[
          <Button key="close" onClick={handleViewCancel} size="large" style={{ borderRadius: 6 }}>
            Close
          </Button>,
        ]}
        width={700}
      >
        {selectedCustomer && (
          <div>
            <Descriptions bordered column={1} size="middle">
              <Descriptions.Item label="Customer ID">{selectedCustomer.CustomerId}</Descriptions.Item>
              <Descriptions.Item label="Customer Name">{selectedCustomer.CustomerName}</Descriptions.Item>
              <Descriptions.Item label="Location">{selectedCustomer.CustomerLocation}</Descriptions.Item>
              <Descriptions.Item label="Window">
                {selectedCustomer.CustomerWindow || "Not specified"}
              </Descriptions.Item>
              <Descriptions.Item label="Contact Numbers">
                {selectedCustomer.ContactNumber ? (
                  <List
                    size="small"
                    dataSource={selectedCustomer.ContactNumber.split(",")}
                    renderItem={item => <List.Item>{item}</List.Item>}
                  />
                ) : (
                  "Not specified"
                )}
              </Descriptions.Item>
              <Descriptions.Item label="State">{selectedCustomer.State}</Descriptions.Item>
              <Descriptions.Item label="Pincode">{selectedCustomer.Pincode}</Descriptions.Item>
              <Descriptions.Item label="CGST">{selectedCustomer.CGST || 0}%</Descriptions.Item>
              <Descriptions.Item label="SGST">{selectedCustomer.SGST || 0}%</Descriptions.Item>
              <Descriptions.Item label="Email">
                {selectedCustomer.Email || "Not specified"}
              </Descriptions.Item>
              <Descriptions.Item label="Billing Address">
                {selectedCustomer.BillingAddress}
              </Descriptions.Item>
              <Descriptions.Item label="Remarks">
                {selectedCustomer.Remarks || "No remarks"}
              </Descriptions.Item>
              <Descriptions.Item label="Created At">
                {dayjs(selectedCustomer.CreatedAt).format("DD/MM/YYYY, hh:mm A")}
              </Descriptions.Item>
              <Descriptions.Item label="Updated At">
                {dayjs(selectedCustomer.UpdatedAt).format("DD/MM/YYYY, hh:mm A")}
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CustomerManagement;