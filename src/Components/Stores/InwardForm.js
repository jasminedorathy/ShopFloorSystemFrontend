import React, { useState, useEffect, useRef } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import { ModuleRegistry } from 'ag-grid-community'; 
import { SetFilterModule } from 'ag-grid-enterprise'; 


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
  Spin,
  Alert,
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
  EyeOutlined,
} from "@ant-design/icons";
import axios from "axios";
import dayjs from "dayjs";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

ModuleRegistry.registerModules([ SetFilterModule ]); 

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const API_URL = "http://localhost:8090/grn";
const SUPPLIER_API_URL = "http://localhost:8090/supplier";
const PURCHASE_ORDER_API_URL = "http://localhost:8090/purchaseorders";
const ITEM_API_URL = "http://localhost:8090/items";
const EMPLOYEE_API_URL = "http://localhost:8090/employee";

const GRNManagement = () => {
  const [grns, setGrns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isViewModalVisible, setIsViewModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [viewingData, setViewingData] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filteredGrns, setFilteredGrns] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [items, setItems] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [optionsLoading, setOptionsLoading] = useState(false);
  const [optionsError, setOptionsError] = useState(null);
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

  // Column definitions for AG-Grid
  const columnDefs = [
    {
      headerName: "GRN ID",
      field: "GRNId",
      width: 120,
      cellClass: ["vertical-middle"],
      headerClass: "header-center",
      sortable: true,
      filter: "agTextColumnFilter",
      cellStyle: { padding: "0 12px" },
      filterParams: {
        suppressFilterButton: true,
        buttons: [],
        closeOnApply: true,
      },
    },
    {
      headerName: "DATE",
      field: "GRNDate",
      width: 120,
      valueFormatter: (params) => dayjs(params.value).format("DD/MM/YYYY"),
      sortable: true,
      filter: "agDateColumnFilter",
    },
    {
      headerName: "SUPPLIER",
      field: "Supplier.SupplierName",
      width: 180,
      cellRenderer: (params) => {
        return params.data.Supplier ? (
          <Tag color="blue">{params.data.Supplier.SupplierName}</Tag>
        ) : (
          <Tag color="default">Not assigned</Tag>
        );
      },
      filter: "agSetColumnFilter",
      filterParams: {
        values: suppliers.map((supplier) => supplier.SupplierName),
        suppressFilterButton: true,
        buttons: [],
        closeOnApply: true,
      },
    },
    {
      headerName: "PURCHASE ORDER",
      field: "PurchaseOrder.PoId",
      width: 150,
      cellRenderer: (params) => {
        return params.data.PurchaseOrder ? (
          <Tag color="green">{params.data.PurchaseOrder.PoId}</Tag>
        ) : (
          <Tag color="default">Not assigned</Tag>
        );
      },
      filter: "agSetColumnFilter",
      filterParams: {
        values: purchaseOrders.map((po) => po.PoId),
        suppressFilterButton: true,
        buttons: [],
        closeOnApply: true,
      },
    },
    {
      headerName: "ITEM",
      field: "Item.ItemDescription",
      width: 200,
      cellRenderer: (params) => {
        return params.data.Item ? (
          <div>
            <div><strong>{params.data.Item.ItemId}</strong></div>
            <div>{params.data.Item.ItemDescription}</div>
          </div>
        ) : (
          <Tag color="default">Not assigned</Tag>
        );
      },
      filter: "agSetColumnFilter",
      filterParams: {
        values: items.map((item) => item.ItemDescription),
        suppressFilterButton: true,
        buttons: [],
        closeOnApply: true,
      },
    },
    {
      headerName: "QTY RECEIVED",
      field: "QuantityReceived",
      width: 120,
      filter: "agNumberColumnFilter",
    },
    {
      headerName: "UNIT RATE",
      field: "UnitRate",
      width: 120,
      valueFormatter: (params) => `₹${params.value}`,
      filter: "agNumberColumnFilter",
    },
    {
      headerName: "TOTAL AMOUNT",
      field: "TotalAmount",
      width: 140,
      valueFormatter: (params) => `₹${params.value}`,
      filter: "agNumberColumnFilter",
    },
    {
      headerName: "STATUS",
      field: "Status",
      width: 120,
      cellRenderer: (params) => {
        let color = "default";
        if (params.value === "Verified") color = "green";
        if (params.value === "Pending") color = "orange";
        if (params.value === "Rejected") color = "red";
        
        return (
          <Tag color={color}>
            {params.value ? params.value.charAt(0).toUpperCase() + params.value.slice(1) : "Pending"}
          </Tag>
        );
      },
      filter: "agSetColumnFilter",
      filterParams: {
        values: ["Pending", "Verified", "Rejected"],
        suppressFilterButton: true,
        buttons: [],
        closeOnApply: true,
      },
    },
    {
      headerName: "RECEIVED BY",
      field: "Receiver.Name",
      width: 150,
      cellRenderer: (params) => {
        return params.data.Receiver ? (
          <div>
            {params.data.Receiver.Name}
          </div>
        ) : (
          <Tag color="default">Not assigned</Tag>
        );
      },
      filter: "agSetColumnFilter",
      filterParams: {
        values: employees.map((emp) => `${emp.FirstName} ${emp.LastName}`),
        suppressFilterButton: true,
        buttons: [],
        closeOnApply: true,
      },
    },
    {
      headerName: "CREATED AT",
      field: "CreatedAt",
      width: 180,
      valueFormatter: (params) =>
        dayjs(params.value).format("DD/MM/YYYY, hh:mm A"),
      sortable: true,
      filter: "agDateColumnFilter",
    },
    {
      headerName: "ACTIONS",
      width: 180,
      pinned: "right",
      cellRenderer: (params) => (
        <Space size="middle">
          <Tooltip title="View GRN details">
            <Button
              type="primary"
              shape="circle"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => handleView(params.data)}
              style={{ backgroundColor: "#52c41a", borderColor: "#52c41a" }}
            />
          </Tooltip>
          <Tooltip title="Edit GRN">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(params.data)}
              style={{ backgroundColor: "#1890ff", borderColor: "#1890ff" }}
            />
          </Tooltip>
          <Tooltip title="Delete GRN">
            <Popconfirm
              title="Are you sure to delete this GRN?"
              onConfirm={() => handleDelete(params.data.GRNId)}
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

  // Fetch GRNs from API
  const fetchGRNs = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/all`);
      const data = response.data.data || response.data || [];
      setGrns(data);
      setFilteredGrns(data);
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Failed to fetch GRNs";
      showToast(errorMsg, "error");
      console.error("Error fetching GRNs:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch options (suppliers, purchase orders, items, employees)
  const fetchOptions = async () => {
    setOptionsLoading(true);
    setOptionsError(null);
    try {
      const [suppliersResponse, posResponse, itemsResponse, employeesResponse] = await Promise.all([
        axios.get(`${SUPPLIER_API_URL}/all`),
        axios.get(`${PURCHASE_ORDER_API_URL}/`),
        axios.get(`${ITEM_API_URL}/all`),
        axios.get(`${EMPLOYEE_API_URL}/all`),
      ]);

      setSuppliers(suppliersResponse.data.data || []);
      setPurchaseOrders(posResponse.data.data || []);
      setItems(itemsResponse.data.data || []);
      setEmployees(employeesResponse.data.data || []);

    } catch (error) {
      console.error("Error fetching options:", error);
      setOptionsError(error.message);
      showToast("Failed to load options", "error");
    } finally {
      setOptionsLoading(false);
    }
  };

  // Fetch purchase orders by supplier
  const fetchPOsBySupplier = async (supplierId) => {
    try {
      const response = await axios.get(`${API_URL}/supplier/${supplierId}/pos`);
      if (response.data.success) {
        setPurchaseOrders(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching POs:", error);
      showToast("Failed to fetch purchase orders", "error");
    }
  };

  // Fetch items by purchase order
  const fetchItemsByPO = async (poNo) => {
    try {
      const response = await axios.get(`${API_URL}/po/${poNo}/items`);
      if (response.data.success) {
        setItems(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching items:", error);
      showToast("Failed to fetch items", "error");
    }
  };

  // Handle search functionality
  const handleSearch = (value) => {
    setSearchText(value);
    if (!value) {
      setFilteredGrns(grns);
      return;
    }
    const filtered = grns.filter(
      (grn) =>
        (grn.GRNId && grn.GRNId.toLowerCase().includes(value.toLowerCase())) ||
        (grn.Supplier?.SupplierName && 
          grn.Supplier.SupplierName.toLowerCase().includes(value.toLowerCase())) ||
        (grn.PurchaseOrder?.PoId && 
          grn.PurchaseOrder.PoId.includes(value)) ||
        (grn.Item?.ItemDescription && 
          grn.Item.ItemDescription.toLowerCase().includes(value.toLowerCase()))
    );
    setFilteredGrns(filtered);
  };

  // Handle create or update GRN
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      setLoading(true);
      
      // Calculate total amount if not provided
      if (!values.TotalAmount && values.QuantityReceived && values.UnitRate) {
        values.TotalAmount = values.QuantityReceived * values.UnitRate;
      }
      
      // Format date
      if (values.GRNDate) {
        values.GRNDate = values.GRNDate.format("YYYY-MM-DD");
      }
      
      let response;
      if (editingId) {
        response = await axios.put(`${API_URL}/${editingId}`, values);
        showToast("GRN updated successfully");
      } else {
        response = await axios.post(`${API_URL}/create`, values);
        showToast("GRN created successfully");
      }
      
      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);
      fetchGRNs();
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Operation failed";
      showToast(errorMsg, "error");
      console.error("Error submitting form:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle edit button click
  const handleEdit = (grn) => {
    setEditingId(grn.GRNId);
    form.setFieldsValue({
      GRNDate: dayjs(grn.GRNDate),
      SupplierId: grn.SupplierId,
      PoId: grn.PoId,
      ItemId: grn.ItemId,
      QuantityReceived: grn.QuantityReceived,
      UnitRate: grn.UnitRate,
      TotalAmount: grn.TotalAmount,
      ReceivedBy: grn.ReceivedBy,
      Status: grn.Status,
      Remarks: grn.Remarks,
    });
    
    // Fetch related POs and items
    if (grn.SupplierId) {
      fetchPOsBySupplier(grn.SupplierId);
    }
    if (grn.PoId) {
      fetchItemsByPO(grn.PoId);
    }
    
    setIsModalVisible(true);
  };

  // Handle view button click
  const handleView = (grn) => {
    setViewingData(grn);
    setIsViewModalVisible(true);
  };

  // Handle add new GRN button click
  const handleAddNew = () => {
    setEditingId(null);
    form.resetFields();
    form.setFieldsValue({
      GRNDate: dayjs(),
      Status: "Pending",
    });
    setIsModalVisible(true);
  };

  // Handle delete button click
  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/${id}`);
      showToast("GRN deleted successfully");
      fetchGRNs();
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Failed to delete GRN";
      showToast(errorMsg, "error");
      console.error("Error deleting GRN:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle modal cancel
  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
    setEditingId(null);
  };

  // Handle view modal cancel
  const handleViewCancel = () => {
    setIsViewModalVisible(false);
    setViewingData(null);
  };

  // Handle supplier change
  const handleSupplierChange = (supplierId) => {
    form.setFieldsValue({
      PoId: undefined,
      ItemId: undefined,
      UnitRate: undefined,
      TotalAmount: undefined,
    });
    setPurchaseOrders([]);
    setItems([]);
    
    if (supplierId) {
      fetchPOsBySupplier(supplierId);
    }
  };

  // Handle purchase order change
  const handlePOChange = (poNo) => {
    form.setFieldsValue({
      ItemId: undefined,
      UnitRate: undefined,
      TotalAmount: undefined,
    });
    setItems([]);
    
    if (poNo) {
      fetchItemsByPO(poNo);
    }
  };

  // Handle item change
  const handleItemChange = (itemId) => {
    const selectedItem = items.find(item => item.ItemId === itemId);
    
    if (selectedItem) {
      form.setFieldsValue({
        UnitRate: selectedItem.UnitRate,
      });
      
      // Calculate total amount if quantity is set
      const quantity = form.getFieldValue("QuantityReceived");
      if (quantity) {
        form.setFieldsValue({
          TotalAmount: quantity * selectedItem.UnitRate,
        });
      }
    }
  };

  // Handle quantity change
  const handleQuantityChange = (quantity) => {
    const unitRate = form.getFieldValue("UnitRate");
    
    if (unitRate && quantity) {
      form.setFieldsValue({
        TotalAmount: quantity * unitRate,
      });
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchGRNs();
    fetchOptions();
  }, []);

  return (
    <div style={{ padding: "24px" }}>
      <ToastContainer />

      <style>{`
        .ag-theme-alpine {
          --ag-font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          --ag-font-size: 14px;
          --ag-grid-size: 8px;
          --ag-border-radius: 6px;
          --ag-cell-horizontal-padding: 12px;
        }

        .ag-theme-alpine .ag-header {
          background: white;
          border-bottom: 1px solid #f0f0f0;
        }

        .ag-theme-alpine .ag-header-cell {
          padding: 0 8px;
        }

        .ag-theme-alpine .ag-filter {
          min-width: 260px;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          padding: 12px;
          border: none;
        }

        .ag-theme-alpine .ag-filter-header {
          padding: 0 0 8px 0;
          margin-bottom: 8px;
          border-bottom: 1px solid #f0f0f0;
          font-weight: 500;
          color: #333;
        }

        .ag-theme-alpine .ag-filter-body {
          padding: 8px 0;
        }

        .ag-theme-alpine .ag-input-field-input {
          height: 32px;
          padding: 6px 12px;
          border-radius: 4px;
          border: 1px solid #d9d9d9;
          width: 100%;
          box-sizing: border-box;
        }

        .ag-theme-alpine .ag-filter-select {
          height: 32px;
          width: 100%;
          margin-bottom: 8px;
        }

        .ag-theme-alpine .ag-floating-filter-input {
          height: 28px;
          padding-left: 6px !important;
        }

        .ag-theme-alpine .ag-header-cell-label {
          padding: 0;
        }

        .ag-theme-alpine .ag-cell {
          display: flex;
          align-items: center;
        }

        .ag-theme-alpine .ag-row {
          border-color: #f0f0f0;
        }

        .ag-theme-alpine .ag-row-odd {
          background-color: #fafafa;
        }

        .ag-theme-alpine .ag-header-cell-menu-button {
          display: none;
        }

        .ag-theme-alpine .ag-header-cell-filtered::after {
          content: '↓';
          margin-left: 4px;
          color: #1890ff;
        }

        .vertical-middle {
          display: flex;
          align-items: center;
        }

        .header-center {
          display: flex;
          justify-content: center;
        }
      `}</style>

      <Card
        bordered={false}
        title={
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={4} style={{ margin: 0, color: "#1d1d1d" }}>
                GRN Management
              </Title>
              <Text type="secondary">
                Manage all Goods Receipt Notes in the system
              </Text>
            </Col>
            <Col>
              <Space>
                <Input
                  placeholder="Search GRNs..."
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
                  Create GRN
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
            rowData={filteredGrns}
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
              '<span class="ag-overlay-loading-center">Loading GRNs...</span>'
            }
            overlayNoRowsTemplate={
              '<span style="ag-overlay-no-rows-center">No GRNs found</span>'
            }
            getRowHeight={() => 48}
            suppressRowHoverHighlight={false}
            suppressCellSelection={true}
          />
        </div>
      </Card>

      {/* Create/Edit GRN Modal */}
      <Modal
        title={
          <div style={{ display: "flex", alignItems: "center" }}>
            {editingId ? (
              <>
                <EditOutlined
                  style={{ color: "#1890ff", fontSize: 20, marginRight: 8 }}
                />
                <span style={{ fontSize: 18, fontWeight: 500 }}>
                  Edit GRN
                </span>
              </>
            ) : (
              <>
                <PlusOutlined
                  style={{ color: "#13c2c2", fontSize: 20, marginRight: 8 }}
                />
                <span style={{ fontSize: 18, fontWeight: 500 }}>
                  Create New GRN
                </span>
              </>
            )}
          </div>
        }
        open={isModalVisible}
        onOk={handleSubmit}
        onCancel={handleCancel}
        confirmLoading={loading}
        width={700}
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
            {editingId ? "Update GRN" : "Create GRN"}
          </Button>,
        ]}
        styles={{ body: { padding: "24px 0" } }}
      >
        <Form form={form} layout="vertical" size="large">
          {optionsError && (
            <Alert
              message="Error loading options"
              description={optionsError}
              type="error"
              showIcon
              style={{ marginBottom: 24 }}
            />
          )}

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="GRNDate"
                label={<span style={{ fontWeight: 500 }}>GRN Date</span>}
                rules={[{ required: true, message: "Please select GRN date!" }]}
              >
                <DatePicker
                  style={{ width: "100%", borderRadius: 4 }}
                  format="DD/MM/YYYY"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="SupplierId"
                label={<span style={{ fontWeight: 500 }}>Supplier</span>}
                rules={[{ required: true, message: "Please select supplier!" }]}
              >
                <Select
                  placeholder={
                    optionsLoading ? "Loading suppliers..." : "Select supplier"
                  }
                  style={{ borderRadius: 4 }}
                  loading={optionsLoading}
                  disabled={optionsLoading || optionsError}
                  onChange={handleSupplierChange}
                >
                  {suppliers.map((supplier) => (
                    <Option key={supplier.SupplierId} value={supplier.SupplierId}>
                      {supplier.SupplierName}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="PoId"
                label={<span style={{ fontWeight: 500 }}>Purchase Order</span>}
                rules={[{ required: true, message: "Please select purchase order!" }]}
              >
                <Select
                  placeholder={
                    optionsLoading ? "Loading purchase orders..." : "Select purchase order"
                  }
                  style={{ borderRadius: 4 }}
                  loading={optionsLoading}
                  disabled={optionsLoading || optionsError || !form.getFieldValue("SupplierId")}
                  onChange={handlePOChange}
                >
                  {purchaseOrders.map((po) => (
                    <Option key={po.PoId} value={po.PoId}>
                      {po.PoId}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="ItemId"
                label={<span style={{ fontWeight: 500 }}>Item</span>}
                rules={[{ required: true, message: "Please select item!" }]}
              >
                <Select
                  placeholder={
                    optionsLoading ? "Loading items..." : "Select item"
                  }
                  style={{ borderRadius: 4 }}
                  loading={optionsLoading}
                  disabled={optionsLoading || optionsError || !form.getFieldValue("PoId")}
                  onChange={handleItemChange}
                >
                  {items.map((item) => (
                    <Option key={item.ItemId} value={item.ItemId}>
                      {item.ItemId} - {item.ItemDescription}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={8}>
              <Form.Item
                name="QuantityReceived"
                label={<span style={{ fontWeight: 500 }}>Quantity Received</span>}
                rules={[{ required: true, message: "Please input quantity!" }]}
              >
                <InputNumber
                  min={1}
                  style={{ width: "100%", borderRadius: 4 }}
                  onChange={handleQuantityChange}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="UnitRate"
                label={<span style={{ fontWeight: 500 }}>Unit Rate (₹)</span>}
                rules={[{ required: true, message: "Please input unit rate!" }]}
              >
                <InputNumber
                  min={0}
                  style={{ width: "100%", borderRadius: 4 }}
                  disabled={!form.getFieldValue("ItemId")}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="TotalAmount"
                label={<span style={{ fontWeight: 500 }}>Total Amount (₹)</span>}
              >
                <InputNumber
                  min={0}
                  style={{ width: "100%", borderRadius: 4 }}
                  disabled
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="ReceivedBy"
                label={<span style={{ fontWeight: 500 }}>Received By</span>}
                rules={[{ required: true, message: "Please select receiver!" }]}
              >
                <Select
                  placeholder={
                    optionsLoading ? "Loading employees..." : "Select employee"
                  }
                  style={{ borderRadius: 4 }}
                  loading={optionsLoading}
                  disabled={optionsLoading || optionsError}
                >
                  {employees.map((employee) => (
                    <Option key={employee.EmployeesId} value={employee.EmployeesId}>
                     {employee.EmployeesId}-{employee.Name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="Status"
                label={<span style={{ fontWeight: 500 }}>Status</span>}
              >
                <Select placeholder="Select status" style={{ borderRadius: 4 }}>
                  <Option value="Pending">Pending</Option>
                  <Option value="Verified">Verified</Option>
                  <Option value="Rejected">Rejected</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="Remarks"
            label={<span style={{ fontWeight: 500 }}>Remarks</span>}
          >
            <TextArea
              rows={3}
              placeholder="Enter any remarks or notes"
              style={{ borderRadius: 4 }}
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* View GRN Details Modal */}
      {/* View GRN Details Modal */}
<Modal
  title={
    <div style={{ display: "flex", alignItems: "center" }}>
      <EyeOutlined
        style={{ color: "#52c41a", fontSize: 20, marginRight: 8 }}
      />
      <span style={{ fontSize: 18, fontWeight: 500 }}>
        GRN Details - {viewingData?.GRNId}
      </span>
    </div>
  }
  open={isViewModalVisible}
  onCancel={handleViewCancel}
  width={700}
  footer={[
    <Button
      key="close"
      onClick={handleViewCancel}
      size="large"
      style={{ padding: "0 24px" }}
    >
      Close
    </Button>,
  ]}
  styles={{ body: { padding: "24px 0" } }}
>
  {viewingData && (
    <div>
      <Row gutter={24} style={{ marginBottom: 16 }}>
        <Col span={12}>
          <Text strong>GRN ID:</Text>
          <br />
          <Text>{viewingData.GRNId}</Text>
        </Col>
        <Col span={12}>
          <Text strong>Date:</Text>
          <br />
          <Text>{dayjs(viewingData.GRNDate).format("DD/MM/YYYY")}</Text>
        </Col>
      </Row>
      
      <Row gutter={24} style={{ marginBottom: 16 }}>
        <Col span={12}>
          <Text strong>Supplier:</Text>
          <br />
          <Text>{viewingData.Supplier?.SupplierName || "N/A"}</Text>
        </Col>
        <Col span={12}>
          <Text strong>Purchase Order:</Text>
          <br />
          <Text>{viewingData.PurchaseOrder?.PoId || "N/A"}</Text>
        </Col>
      </Row>
      
      <Row gutter={24} style={{ marginBottom: 16 }}>
        <Col span={12}>
          <Text strong>Item:</Text>
          <br />
          <Text>
            {viewingData.Item ? (
              <>
                {viewingData.Item.ItemId} - {viewingData.Item.ItemDescription}
              </>
            ) : (
              "N/A"
            )}
          </Text>
        </Col>
        <Col span={12}>
          <Text strong>Quantity Received:</Text>
          <br />
          <Text>{viewingData.QuantityReceived}</Text>
        </Col>
      </Row>
      
      <Row gutter={24} style={{ marginBottom: 16 }}>
        <Col span={12}>
          <Text strong>Unit Rate:</Text>
          <br />
          <Text>₹{viewingData.UnitRate}</Text>
        </Col>
        <Col span={12}>
          <Text strong>Total Amount:</Text>
          <br />
          <Text>₹{viewingData.TotalAmount}</Text>
        </Col>
      </Row>
      
      <Row gutter={24} style={{ marginBottom: 16 }}>
        <Col span={12}>
          <Text strong>Status:</Text>
          <br />
          <Tag 
            color={
              viewingData.Status === "Verified" ? "green" : 
              viewingData.Status === "Rejected" ? "red" : "orange"
            }
          >
            {viewingData.Status || "Pending"}
          </Tag>
        </Col>
        <Col span={12}>
          <Text strong>Received By:</Text>
          <br />
          <Text>
            {viewingData.Receiver ? 
              `${viewingData.Receiver.Name}` : 
              "N/A"
            }
          </Text>
        </Col>
      </Row>
      
      {viewingData.Remarks && (
        <div style={{ marginBottom: 16 }}>
          <Text strong>Remarks:</Text>
          <br />
          <Text>{viewingData.Remarks}</Text>
        </div>
      )}
      
      <Row gutter={24}>
        <Col span={12}>
          <Text strong>Created At:</Text>
          <br />
          <Text>{dayjs(viewingData.CreatedAt).format("DD/MM/YYYY, hh:mm A")}</Text>
        </Col>
        {viewingData.UpdatedAt && (
          <Col span={12}>
            <Text strong>Updated At:</Text>
            <br />
            <Text>{dayjs(viewingData.UpdatedAt).format("DD/MM/YYYY, hh:mm A")}</Text>
          </Col>
        )}
      </Row>
    </div>
  )}
</Modal>
    </div>
  );
};

export default GRNManagement;