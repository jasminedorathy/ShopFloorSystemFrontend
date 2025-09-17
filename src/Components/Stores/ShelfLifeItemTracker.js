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
  Spin,
  Alert,
  DatePicker,
  InputNumber,
  Divider,
  Statistic,
  Tabs
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  CheckOutlined,
  CloseOutlined,
  EyeOutlined,
  FileTextOutlined,
  UserOutlined,
  ClockCircleOutlined,
  SafetyOutlined
} from "@ant-design/icons";
import axios from "axios";
import dayjs from "dayjs";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;
const { TabPane } = Tabs;

const TRACKER_API_URL = "http://localhost:8090/shelf-life-tracker";
const ITEMS_API_URL = "http://localhost:8090/items";
const SUPPLIER_API_URL = "http://localhost:8090/supplier";
const EMPLOYEE_API_URL = "http://localhost:8090/employee";

const ShelfLifeItemTracker = () => {
  const [trackers, setTrackers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isViewModalVisible, setIsViewModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [viewingData, setViewingData] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filteredTrackers, setFilteredTrackers] = useState([]);
  const [items, setItems] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [optionsLoading, setOptionsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("list");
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

  // Calculate aging and status
  const calculateAgingAndStatus = (expiryDate) => {
    const today = dayjs();
    const expiry = dayjs(expiryDate);
    const aging = expiry.diff(today, 'day');
    
    let status = "Active";
    if (aging <= 0) status = "Expired";
    if (aging <= 30 && aging > 0) status = "Near Expiry";
    
    return { aging, status };
  };

  // Column definitions for AG-Grid
  const columnDefs = [
    {
      headerName: "TRACKER ID",
      field: "TrackerId",
      width: 120,
      cellClass: "text-bold",
      filter: "agTextColumnFilter",
    },
    {
      headerName: "ITEM ID",
      field: "ItemId",
      width: 120,
      filter: "agTextColumnFilter",
    },
    {
      headerName: "ITEM NAME",
      field: "item.Name",
      width: 150,
      cellRenderer: (params) => (
        <div>
          {params.data.item ? params.data.item.Name : "N/A"}
        </div>
      ),
      filter: "agTextColumnFilter",
    },
    {
      headerName: "MFG DATE",
      field: "MfgDate",
      width: 120,
      valueFormatter: (params) => dayjs(params.value).format("DD/MM/YYYY"),
      filter: "agDateColumnFilter",
    },
    {
      headerName: "EXPIRY DATE",
      field: "ExpiryDate",
      width: 120,
      valueFormatter: (params) => dayjs(params.value).format("DD/MM/YYYY"),
      filter: "agDateColumnFilter",
    },
    {
      headerName: "DOCK DATE",
      field: "DockDate",
      width: 120,
      valueFormatter: (params) => dayjs(params.value).format("DD/MM/YYYY"),
      filter: "agDateColumnFilter",
    },
    {
      headerName: "QUANTITY",
      field: "Quantity",
      width: 100,
      filter: "agNumberColumnFilter",
    },
    {
      headerName: "AGING (DAYS)",
      field: "Aging",
      width: 120,
      cellRenderer: (params) => {
        const aging = params.value;
        let color = "green";
        if (aging <= 0) color = "red";
        else if (aging <= 30) color = "orange";
        
        return (
          <Tag color={color}>
            {aging}
          </Tag>
        );
      },
      filter: "agNumberColumnFilter",
    },
    {
      headerName: "STATUS",
      field: "Status",
      width: 120,
      cellRenderer: (params) => {
        let color = "default";
        if (params.value === "Active") color = "green";
        if (params.value === "Near Expiry") color = "orange";
        if (params.value === "Expired") color = "red";
        if (params.value === "Consumed") color = "blue";
        
        return (
          <Tag color={color}>
            {params.value}
          </Tag>
        );
      },
      filter: "agSetColumnFilter",
      filterParams: {
        values: ["Active", "Near Expiry", "Expired", "Consumed"],
      },
    },
    {
      headerName: "SUPPLIER",
      field: "supplier.Name",
      width: 150,
      cellRenderer: (params) => (
        <div>
          {params.data.supplier ? params.data.supplier.SupplierName : "N/A"}
        </div>
      ),
    },
    {
      headerName: "ACTIONS",
      width: 150,
      pinned: "right",
      cellRenderer: (params) => (
        <Space size="middle">
          <Tooltip title="View details">
            <Button
              type="primary"
              shape="circle"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => handleView(params.data)}
              style={{ backgroundColor: "#52c41a", borderColor: "#52c41a" }}
            />
          </Tooltip>
          <Tooltip title="Edit tracker">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(params.data)}
              style={{ backgroundColor: "#1890ff", borderColor: "#1890ff" }}
            />
          </Tooltip>
          <Tooltip title="Delete tracker">
            <Popconfirm
              title="Are you sure to delete this tracker?"
              onConfirm={() => handleDelete(params.data.TrackerId)}
              okText="Yes"
              cancelText="No"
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

  // Fetch trackers from API
  const fetchTrackers = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${TRACKER_API_URL}/all`);
      const data = response.data.data || response.data || [];
      
      // Calculate aging and update status for each tracker
      const updatedData = data.map(tracker => {
        const { aging, status } = calculateAgingAndStatus(tracker.ExpiryDate);
        return {
          ...tracker,
          Aging: aging,
          Status: tracker.Status === "Consumed" ? "Consumed" : status
        };
      });
      
      setTrackers(updatedData);
      setFilteredTrackers(updatedData);
    } catch (error) {
      showToast("Failed to fetch shelf life trackers", "error");
      console.error("Error fetching trackers:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch options
  const fetchOptions = async () => {
    setOptionsLoading(true);
    try {
      const [itemsResponse, suppliersResponse, employeesResponse] = await Promise.all([
        axios.get(`${ITEMS_API_URL}/all`),
        axios.get(`${SUPPLIER_API_URL}/all`),
        axios.get(`${EMPLOYEE_API_URL}/all`)
      ]);

      setItems(itemsResponse.data.data || []);
      setSuppliers(suppliersResponse.data.data || []);
      setEmployees(employeesResponse.data.data || []);
    } catch (error) {
      showToast("Failed to load options", "error");
      console.error("Error fetching options:", error);
    } finally {
      setOptionsLoading(false);
    }
  };

  // Handle search
  const handleSearch = (value) => {
    setSearchText(value);
    if (!value) {
      setFilteredTrackers(trackers);
      return;
    }
    const filtered = trackers.filter(tracker =>
      tracker.TrackerId.toString().includes(value.toLowerCase()) ||
      tracker.ItemId.toLowerCase().includes(value.toLowerCase()) ||
      (tracker.item && tracker.item.Name.toLowerCase().includes(value.toLowerCase())) ||
      (tracker.supplier && tracker.supplier.Name.toLowerCase().includes(value.toLowerCase())) ||
      tracker.MfgPartNo?.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredTrackers(filtered);
  };

  // Handle form submit
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      setLoading(true);
      
      // Format dates
      if (values.DockDate) values.DockDate = values.DockDate.format("YYYY-MM-DD");
      if (values.MfgDate) values.MfgDate = values.MfgDate.format("YYYY-MM-DD");
      if (values.ExpiryDate) values.ExpiryDate = values.ExpiryDate.format("YYYY-MM-DD");

      let response;
      if (editingId) {
        response = await axios.put(`${TRACKER_API_URL}/${editingId}`, values);
        showToast("Tracker updated successfully");
      } else {
        response = await axios.post(`${TRACKER_API_URL}/create`, values);
        showToast("Tracker created successfully");
      }
      
      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);
      fetchTrackers();
    } catch (error) {
      showToast("Operation failed", "error");
      console.error("Error submitting form:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle edit
  const handleEdit = (tracker) => {
    setEditingId(tracker.TrackerId);
    form.setFieldsValue({
      ...tracker,
      DockDate: dayjs(tracker.DockDate),
      MfgDate: dayjs(tracker.MfgDate),
      ExpiryDate: dayjs(tracker.ExpiryDate)
    });
    setIsModalVisible(true);
  };

  // Handle view
  const handleView = (tracker) => {
    setViewingData(tracker);
    setIsViewModalVisible(true);
  };

  // Handle delete
  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`${TRACKER_API_URL}/${id}`);
      showToast("Tracker deleted successfully");
      fetchTrackers();
    } catch (error) {
      showToast("Failed to delete tracker", "error");
      console.error("Error deleting tracker:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle add new
  const handleAddNew = () => {
    setEditingId(null);
    form.resetFields();
    form.setFieldsValue({
      Status: "Active",
      Quantity: 1,
      Aging: 0,
      DockDate: dayjs(),
      MfgDate: dayjs(),
      ExpiryDate: dayjs().add(365, 'day') // Default 1 year expiry
    });
    setIsModalVisible(true);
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

  // Initialize
  useEffect(() => {
    fetchTrackers();
    fetchOptions();
  }, []);

  // Statistics
  const stats = {
    total: trackers.length,
    active: trackers.filter(t => t.Status === "Active").length,
    nearExpiry: trackers.filter(t => t.Status === "Near Expiry").length,
    expired: trackers.filter(t => t.Status === "Expired").length,
    consumed: trackers.filter(t => t.Status === "Consumed").length
  };

  return (
    <div style={{ padding: "24px" }}>
      <ToastContainer />

      <Card
        bordered={false}
        title={
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={4} style={{ margin: 0 }}>
                <ClockCircleOutlined style={{ marginRight: 12, color: "#1890ff" }} />
                Shelf Life Item Tracker
              </Title>
              <Text type="secondary">Track item expiration and shelf life</Text>
            </Col>
            <Col>
              <Space>
                <Input
                  placeholder="Search trackers..."
                  prefix={<SearchOutlined />}
                  allowClear
                  onChange={(e) => handleSearch(e.target.value)}
                  style={{ width: 280 }}
                />
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={handleAddNew}
                >
                  New Tracker
                </Button>
              </Space>
            </Col>
          </Row>
        }
      >
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="Tracker List" key="list">
            <div
              className="ag-theme-alpine"
              style={{ height: "500px", width: "100%" }}
            >
              <AgGridReact
                ref={gridRef}
                rowData={filteredTrackers}
                columnDefs={columnDefs}
                pagination={true}
                paginationPageSize={10}
                loading={loading}
                animateRows={true}
                defaultColDef={{
                  resizable: true,
                  sortable: true,
                  filter: true,
                }}
              />
            </div>
          </TabPane>
          
          <TabPane tab="Dashboard" key="dashboard">
            <Row gutter={24} style={{ marginBottom: 24 }}>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Total Items"
                    value={stats.total}
                    prefix={<FileTextOutlined />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Active"
                    value={stats.active}
                    valueStyle={{ color: "#52c41a" }}
                    prefix={<CheckOutlined />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Near Expiry"
                    value={stats.nearExpiry}
                    valueStyle={{ color: "#faad14" }}
                    prefix={<SafetyOutlined />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Expired"
                    value={stats.expired}
                    valueStyle={{ color: "#ff4d4f" }}
                    prefix={<CloseOutlined />}
                  />
                </Card>
              </Col>
            </Row>
            
            <Row gutter={24}>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Consumed"
                    value={stats.consumed}
                    valueStyle={{ color: "#1890ff" }}
                    prefix={<CheckOutlined />}
                  />
                </Card>
              </Col>
            </Row>
          </TabPane>
        </Tabs>
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        title={editingId ? "Edit Shelf Life Tracker" : "Create Shelf Life Tracker"}
        open={isModalVisible}
        onOk={handleSubmit}
        onCancel={handleCancel}
        confirmLoading={loading}
        width={800}
        okText={editingId ? "Update" : "Create"}
      >
        <Form form={form} layout="vertical" size="large">
          {editingId && (
            <Row gutter={24}>
              <Col span={12}>
                <Form.Item
                  name="TrackerId"
                  label="Tracker ID"
                >
                  <Input disabled={true} />
                </Form.Item>
              </Col>
            </Row>
          )}

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="ItemId"
                label="Item ID"
                rules={[{ required: true, message: "Please select item!" }]}
              >
                <Select placeholder="Select item" loading={optionsLoading}>
                  {items.map(item => (
                    <Option key={item.ItemId} value={item.ItemId}>
                      {item.ItemId} - {item.Name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="SupplierId"
                label="Supplier"
                rules={[{ required: true, message: "Please select supplier!" }]}
              >
                <Select placeholder="Select supplier" loading={optionsLoading}>
                  {suppliers.map(supplier => (
                    <Option key={supplier.SupplierId} value={supplier.SupplierId}>
                      {supplier.SupplierName}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={8}>
              <Form.Item
                name="DockDate"
                label="Dock Date"
                rules={[{ required: true, message: "Please select dock date!" }]}
              >
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="MfgDate"
                label="Manufacturing Date"
                rules={[{ required: true, message: "Please select manufacturing date!" }]}
              >
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="ExpiryDate"
                label="Expiry Date"
                rules={[{ required: true, message: "Please select expiry date!" }]}
              >
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={8}>
              <Form.Item
                name="Quantity"
                label="Quantity"
                rules={[{ required: true, message: "Please enter quantity!" }]}
              >
                <InputNumber min={1} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="MfgPartNo" label="Manufacturer Part No">
                <Input placeholder="MPN-001" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="Status" label="Status">
                <Select>
                  <Option value="Active">Active</Option>
                  <Option value="Consumed">Consumed</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="CreatedBy"
            label="Created By"
            rules={[{ required: true, message: "Please select creator!" }]}
          >
            <Select placeholder="Select employee" loading={optionsLoading}>
              {employees.map(emp => (
                <Option key={emp.EmployeesId} value={emp.EmployeesId}>
                  {emp.Name} ({emp.EmployeesId})
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Modal */}
      <Modal
        title={`Tracker Details - ${viewingData?.TrackerId}`}
        open={isViewModalVisible}
        onCancel={handleViewCancel}
        width={700}
        footer={[
          <Button key="close" onClick={handleViewCancel}>
            Close
          </Button>,
        ]}
      >
        {viewingData && (
          <div>
            <Row gutter={24} style={{ marginBottom: 16 }}>
              <Col span={12}>
                <Text strong>Tracker ID:</Text>
                <br />
                <Text>{viewingData.TrackerId}</Text>
              </Col>
              <Col span={12}>
                <Text strong>Item:</Text>
                <br />
                <Text>
                  {viewingData.ItemId} 
                  {viewingData.item && ` - ${viewingData.item.Name}`}
                </Text>
              </Col>
            </Row>

            <Row gutter={24} style={{ marginBottom: 16 }}>
              <Col span={8}>
                <Text strong>Dock Date:</Text>
                <br />
                <Text>{dayjs(viewingData.DockDate).format("DD/MM/YYYY")}</Text>
              </Col>
              <Col span={8}>
                <Text strong>Manufacturing Date:</Text>
                <br />
                <Text>{dayjs(viewingData.MfgDate).format("DD/MM/YYYY")}</Text>
              </Col>
              <Col span={8}>
                <Text strong>Expiry Date:</Text>
                <br />
                <Text>{dayjs(viewingData.ExpiryDate).format("DD/MM/YYYY")}</Text>
              </Col>
            </Row>

            <Row gutter={24} style={{ marginBottom: 16 }}>
              <Col span={8}>
                <Text strong>Quantity:</Text>
                <br />
                <Text>{viewingData.Quantity}</Text>
              </Col>
              <Col span={8}>
                <Text strong>Aging (Days):</Text>
                <br />
                <Tag color={
                  viewingData.Aging <= 0 ? "red" :
                  viewingData.Aging <= 30 ? "orange" : "green"
                }>
                  {viewingData.Aging}
                </Tag>
              </Col>
              <Col span={8}>
                <Text strong>Status:</Text>
                <br />
                <Tag color={
                  viewingData.Status === "Active" ? "green" :
                  viewingData.Status === "Near Expiry" ? "orange" :
                  viewingData.Status === "Expired" ? "red" : "blue"
                }>
                  {viewingData.Status}
                </Tag>
              </Col>
            </Row>

            <Row gutter={24} style={{ marginBottom: 16 }}>
              <Col span={12}>
                <Text strong>Supplier:</Text>
                <br />
                <Text>
                  {viewingData.supplier ? 
                    `${viewingData.supplier.SupplierName}` : 
                    "N/A"
                  }
                </Text>
              </Col>
              <Col span={12}>
                <Text strong>Manufacturer Part No:</Text>
                <br />
                <Text>{viewingData.MfgPartNo || "N/A"}</Text>
              </Col>
            </Row>

            <Row gutter={24} style={{ marginBottom: 16 }}>
              <Col span={12}>
                <Text strong>Created By:</Text>
                <br />
                <Text>
                  {viewingData.creator ? 
                    `${viewingData.creator.Name}` : 
                    "N/A"
                  }
                </Text>
              </Col>
            </Row>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ShelfLifeItemTracker;