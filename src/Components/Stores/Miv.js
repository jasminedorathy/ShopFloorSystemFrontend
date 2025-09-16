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
  ProjectOutlined,
  ShoppingCartOutlined
} from "@ant-design/icons";
import axios from "axios";
import dayjs from "dayjs";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;
const { TabPane } = Tabs;

const MIV_API_URL = "http://localhost:8090/miv";
const EMPLOYEE_API_URL = "http://localhost:8090/employee";
const WORK_ORDER_API_URL = "http://localhost:8090/workordersfromcustomer";
const ITEMS_API_URL = "http://localhost:8090/items";

const MIVManagement = () => {
  const [mivs, setMivs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isViewModalVisible, setIsViewModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [viewingData, setViewingData] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filteredMivs, setFilteredMivs] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [workOrders, setWorkOrders] = useState([]);
  const [items, setItems] = useState([]);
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

  // Column definitions for AG-Grid
  const columnDefs = [
    {
      headerName: "MIV ID",
      field: "MivId",
      width: 120,
      cellClass: "text-bold",
      filter: "agTextColumnFilter",
    },
    {
      headerName: "WORK ORDER",
      field: "WorkOrderId",
      width: 140,
      cellRenderer: (params) => (
        <Tag color="blue">{params.value}</Tag>
      ),
    },
    {
      headerName: "PROJECT",
      field: "ProjectName",
      width: 150,
      filter: "agTextColumnFilter",
    },
    {
      headerName: "ITEM ID",
      field: "ItemId",
      width: 120,
      filter: "agTextColumnFilter",
    },
    {
      headerName: "QUANTITY",
      field: "Quantity",
      width: 100,
      filter: "agNumberColumnFilter",
    },
    {
      headerName: "STATUS",
      field: "Status",
      width: 120,
      cellRenderer: (params) => {
        let color = "default";
        if (params.value === "Issued") color = "green";
        if (params.value === "Pending") color = "orange";
        if (params.value === "Cancelled") color = "red";
        
        return (
          <Tag color={color}>
            {params.value || "Pending"}
          </Tag>
        );
      },
      filter: "agSetColumnFilter",
      filterParams: {
        values: ["Pending", "Issued", "Cancelled"],
      },
    },
    {
      headerName: "REQUESTED BY",
      field: "requester.Name",
      width: 150,
      cellRenderer: (params) => (
        <div>
          {params.data.requester ? 
            `${params.data.requester.Name}` : 
            "N/A"
          }
        </div>
      ),
    },
    {
      headerName: "APPROVED BY",
      field: "approver.Name",
      width: 150,
      cellRenderer: (params) => (
        <div>
          {params.data.approver ? 
            `${params.data.approver.Name}` : 
            "Pending"
          }
        </div>
      ),
    },
    {
      headerName: "ISSUED BY",
      field: "issuer.Name",
      width: 150,
      cellRenderer: (params) => (
        <div>
          {params.data.issuer ? 
            `${params.data.issuer.Name}` : 
            "Pending"
          }
        </div>
      ),
    },
    {
      headerName: "ACTIONS",
      width: 180,
      pinned: "right",
      cellRenderer: (params) => (
        <Space size="middle">
          <Tooltip title="View MIV details">
            <Button
              type="primary"
              shape="circle"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => handleView(params.data)}
              style={{ backgroundColor: "#52c41a", borderColor: "#52c41a" }}
            />
          </Tooltip>
          <Tooltip title="Edit MIV">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(params.data)}
              style={{ backgroundColor: "#1890ff", borderColor: "#1890ff" }}
            />
          </Tooltip>
          <Tooltip title="Delete MIV">
            <Popconfirm
              title="Are you sure to delete this MIV?"
              onConfirm={() => handleDelete(params.data.MivId)}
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

  // Fetch MIVs from API
  const fetchMIVs = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${MIV_API_URL}/all`);
      const data = response.data.data || response.data || [];
      setMivs(data);
      setFilteredMivs(data);
    } catch (error) {
      showToast("Failed to fetch MIVs", "error");
      console.error("Error fetching MIVs:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch options
  const fetchOptions = async () => {
    setOptionsLoading(true);
    try {
      const [employeesResponse, workOrdersResponse, itemsResponse] = await Promise.all([
        axios.get(`${EMPLOYEE_API_URL}/all`),
        axios.get(`${WORK_ORDER_API_URL}/all`),
        axios.get(`${ITEMS_API_URL}/all`)
      ]);

      setEmployees(employeesResponse.data.data || []);
      setWorkOrders(workOrdersResponse.data.data || []);
      setItems(itemsResponse.data.data || []);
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
      setFilteredMivs(mivs);
      return;
    }
    const filtered = mivs.filter(miv =>
      miv.MivId.toString().includes(value.toLowerCase()) ||
      miv.ProjectName.toLowerCase().includes(value.toLowerCase()) ||
      miv.WorkOrderId.toLowerCase().includes(value.toLowerCase()) ||
      miv.ItemId.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredMivs(filtered);
  };

  // Handle form submit
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      setLoading(true);
      
      let response;
      if (editingId) {
        response = await axios.put(`${MIV_API_URL}/${editingId}`, values);
        showToast("MIV updated successfully");
      } else {
        response = await axios.post(`${MIV_API_URL}/create`, values);
        showToast("MIV created successfully");
      }
      
      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);
      fetchMIVs();
    } catch (error) {
      showToast("Operation failed", "error");
      console.error("Error submitting form:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle edit
  const handleEdit = (miv) => {
    setEditingId(miv.MivId);
    form.setFieldsValue(miv);
    setIsModalVisible(true);
  };

  // Handle view
  const handleView = (miv) => {
    setViewingData(miv);
    setIsViewModalVisible(true);
  };

  // Handle delete
  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`${MIV_API_URL}/${id}`);
      showToast("MIV deleted successfully");
      fetchMIVs();
    } catch (error) {
      showToast("Failed to delete MIV", "error");
      console.error("Error deleting MIV:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle add new
  const handleAddNew = () => {
    setEditingId(null);
    form.resetFields();
    form.setFieldsValue({
      Status: "Pending",
      Quantity: 1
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
    fetchMIVs();
    fetchOptions();
  }, []);

  // Statistics
  const stats = {
    total: mivs.length,
    pending: mivs.filter(m => m.Status === "Pending").length,
    issued: mivs.filter(m => m.Status === "Issued").length,
    cancelled: mivs.filter(m => m.Status === "Cancelled").length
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
                <ShoppingCartOutlined style={{ marginRight: 12, color: "#1890ff" }} />
                Material Issue Vouchers
              </Title>
              <Text type="secondary">Manage material issue vouchers</Text>
            </Col>
            <Col>
              <Space>
                <Input
                  placeholder="Search MIVs..."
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
                  Create MIV
                </Button>
              </Space>
            </Col>
          </Row>
        }
      >
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="MIV List" key="list">
            <div
              className="ag-theme-alpine"
              style={{ height: "500px", width: "100%" }}
            >
              <AgGridReact
                ref={gridRef}
                rowData={filteredMivs}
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
                    title="Total MIVs"
                    value={stats.total}
                    prefix={<FileTextOutlined />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Pending"
                    value={stats.pending}
                    valueStyle={{ color: "#faad14" }}
                    prefix={<FileTextOutlined />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Issued"
                    value={stats.issued}
                    valueStyle={{ color: "#52c41a" }}
                    prefix={<CheckOutlined />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Cancelled"
                    value={stats.cancelled}
                    valueStyle={{ color: "#ff4d4f" }}
                    prefix={<CloseOutlined />}
                  />
                </Card>
              </Col>
            </Row>
          </TabPane>
        </Tabs>
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        title={editingId ? "Edit Material Issue Voucher" : "Create Material Issue Voucher"}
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
                  name="MivId"
                  label="MIV ID"
                >
                  <Input placeholder="MIV-001" disabled={true} />
                </Form.Item>
              </Col>
            </Row>
          )}

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="WorkOrderId"
                label="Work Order ID"
                rules={[{ required: true, message: "Please select work order!" }]}
              >
                <Select placeholder="Select work order" loading={optionsLoading}>
                  {workOrders.map(wo => (
                    <Option key={wo.WorkOrderId} value={wo.WorkOrderId}>
                      {wo.WorkOrderId} - {wo.ProjectName}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="ProjectName"
                label="Project Name"
                rules={[{ required: true, message: "Please enter project name!" }]}
              >
                <Input placeholder="Project Alpha" />
              </Form.Item>
            </Col>
          </Row>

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
                name="Quantity"
                label="Quantity"
                rules={[{ required: true, message: "Please enter quantity!" }]}
              >
                <InputNumber min={1} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={8}>
              <Form.Item name="Status" label="Status">
                <Select>
                  <Option value="Pending">Pending</Option>
                  <Option value="Issued">Issued</Option>
                  <Option value="Cancelled">Cancelled</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="RequestedBy"
                label="Requested By"
                rules={[{ required: true, message: "Please select requester!" }]}
              >
                <Select placeholder="Select employee" loading={optionsLoading}>
                  {employees.map(emp => (
                    <Option key={emp.EmployeesId} value={emp.EmployeesId}>
                      {emp.Name} ({emp.EmployeesId})
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="ApprovedBy" label="Approved By">
                <Select placeholder="Select approver" loading={optionsLoading}>
                  {employees.map(emp => (
                    <Option key={emp.EmployeesId} value={emp.EmployeesId}>
                      {emp.Name} ({emp.EmployeesId})
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item name="IssuedBy" label="Issued By">
                <Select placeholder="Select issuer" loading={optionsLoading}>
                  {employees.map(emp => (
                    <Option key={emp.EmployeesId} value={emp.EmployeesId}>
                      {emp.Name} ({emp.EmployeesId})
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="CreatedBy" label="Created By">
                <Select placeholder="Select creator" loading={optionsLoading}>
                  {employees.map(emp => (
                    <Option key={emp.EmployeesId} value={emp.EmployeesId}>
                      {emp.Name} ({emp.EmployeesId})
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* View Modal */}
      <Modal
        title={`MIV Details - ${viewingData?.MivId}`}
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
                <Text strong>MIV ID:</Text>
                <br />
                <Text>{viewingData.MivId}</Text>
              </Col>
            </Row>

            <Row gutter={24} style={{ marginBottom: 16 }}>
              <Col span={12}>
                <Text strong>Work Order:</Text>
                <br />
                <Text>{viewingData.WorkOrderId}</Text>
              </Col>
              <Col span={12}>
                <Text strong>Project:</Text>
                <br />
                <Text>{viewingData.ProjectName}</Text>
              </Col>
            </Row>

            <Row gutter={24} style={{ marginBottom: 16 }}>
              <Col span={12}>
                <Text strong>Item ID:</Text>
                <br />
                <Text>{viewingData.ItemId}</Text>
              </Col>
              <Col span={12}>
                <Text strong>Quantity:</Text>
                <br />
                <Text>{viewingData.Quantity}</Text>
              </Col>
            </Row>

            <Row gutter={24} style={{ marginBottom: 16 }}>
              <Col span={8}>
                <Text strong>Status:</Text>
                <br />
                <Tag color={
                  viewingData.Status === "Issued" ? "green" :
                  viewingData.Status === "Cancelled" ? "red" : "orange"
                }>
                  {viewingData.Status}
                </Tag>
              </Col>
            </Row>

            <Row gutter={24} style={{ marginBottom: 16 }}>
              <Col span={12}>
                <Text strong>Requested By:</Text>
                <br />
                <Text>
                  {viewingData.requester ? 
                    `${viewingData.requester.Name}` : 
                    "N/A"
                  }
                </Text>
              </Col>
              <Col span={12}>
                <Text strong>Approved By:</Text>
                <br />
                <Text>
                  {viewingData.approver ? 
                    `${viewingData.approver.Name}` : 
                    "Pending"
                  }
                </Text>
              </Col>
            </Row>

            <Row gutter={24} style={{ marginBottom: 16 }}>
              <Col span={12}>
                <Text strong>Issued By:</Text>
                <br />
                <Text>
                  {viewingData.issuer ? 
                    `${viewingData.issuer.Name}` : 
                    "Pending"
                  }
                </Text>
              </Col>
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

export default MIVManagement;