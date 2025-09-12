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

const API_URL = "http://localhost:8090/mrf";
const EMPLOYEE_API_URL = "http://localhost:8090/employee";
const WORK_ORDER_API_URL = "http://localhost:8090/workordersfromcustomer";
const ITEMS_API_URL = "http://localhost:8090/items";

const MRFManagement = () => {
  const [mrfs, setMrfs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isViewModalVisible, setIsViewModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [viewingData, setViewingData] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filteredMrfs, setFilteredMrfs] = useState([]);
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
      headerName: "MRF ID",
      field: "MRFId",
      width: 120,
      cellClass: "text-bold",
      filter: "agTextColumnFilter",
    },
    {
      headerName: "DATE",
      field: "Date",
      width: 120,
      valueFormatter: (params) => dayjs(params.value).format("DD/MM/YYYY"),
      filter: "agDateColumnFilter",
    },
    {
      headerName: "PROJECT",
      field: "ProjectName",
      width: 150,
      filter: "agTextColumnFilter",
    },
    {
      headerName: "WORK ORDER",
      field: "WorkOrderNo",
      width: 140,
      cellRenderer: (params) => (
        <Tag color="blue">{params.value}</Tag>
      ),
    },
    {
      headerName: "PART NAME",
      field: "PartName",
      width: 180,
      filter: "agTextColumnFilter",
    },
    {
      headerName: "PART NO",
      field: "PartNo",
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
        if (params.value === "Approved") color = "green";
        if (params.value === "Pending") color = "orange";
        if (params.value === "Rejected") color = "red";
        
        return (
          <Tag color={color}>
            {params.value || "Pending"}
          </Tag>
        );
      },
      filter: "agSetColumnFilter",
      filterParams: {
        values: ["Pending", "Approved", "Rejected"],
      },
    },
    {
      headerName: "REQUESTED BY",
      field: "Requester.Name",
      width: 150,
      cellRenderer: (params) => (
        <div>
          {params.data.Requester ? 
            `${params.data.Requester.Name}` : 
            "N/A"
          }
        </div>
      ),
    },
    {
      headerName: "APPROVED BY",
      field: "Approver.Name",
      width: 150,
      cellRenderer: (params) => (
        <div>
          {params.data.Approver ? 
            `${params.data.Approver.Name}` : 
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
          <Tooltip title="View MRF details">
            <Button
              type="primary"
              shape="circle"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => handleView(params.data)}
              style={{ backgroundColor: "#52c41a", borderColor: "#52c41a" }}
            />
          </Tooltip>
          <Tooltip title="Edit MRF">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(params.data)}
              style={{ backgroundColor: "#1890ff", borderColor: "#1890ff" }}
            />
          </Tooltip>
          <Tooltip title="Delete MRF">
            <Popconfirm
              title="Are you sure to delete this MRF?"
              onConfirm={() => handleDelete(params.data.MRFId)}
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

  // Fetch MRFs from API
  const fetchMRFs = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/all`);
      const data = response.data.data || response.data || [];
      setMrfs(data);
      setFilteredMrfs(data);
    } catch (error) {
      showToast("Failed to fetch MRFs", "error");
      console.error("Error fetching MRFs:", error);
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
      setFilteredMrfs(mrfs);
      return;
    }
    const filtered = mrfs.filter(mrf =>
      mrf.MRFId.toLowerCase().includes(value.toLowerCase()) ||
      mrf.ProjectName.toLowerCase().includes(value.toLowerCase()) ||
      mrf.WorkOrderNo.toLowerCase().includes(value.toLowerCase()) ||
      mrf.PartName.toLowerCase().includes(value.toLowerCase()) ||
      mrf.PartNo.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredMrfs(filtered);
  };

  // Handle form submit
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      setLoading(true);
      
      // Format date
      if (values.Date) {
        values.Date = values.Date.format("YYYY-MM-DD");
      }

      let response;
      if (editingId) {
        // For update, remove MRFId from values since it shouldn't be changed
        const { MRFId, ...updateValues } = values;
        response = await axios.put(`${API_URL}/${editingId}`, updateValues);
        showToast("MRF updated successfully");
      } else {
        // For create, don't send MRFId - it will be auto-generated by backend
        const { MRFId, ...createValues } = values;
        response = await axios.post(`${API_URL}/create`, createValues);
        showToast("MRF created successfully");
      }
      
      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);
      fetchMRFs();
    } catch (error) {
      showToast("Operation failed", "error");
      console.error("Error submitting form:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle edit
  const handleEdit = (mrf) => {
    setEditingId(mrf.MRFId);
    form.setFieldsValue({
      ...mrf,
      Date: dayjs(mrf.Date)
    });
    setIsModalVisible(true);
  };

  // Handle view
  const handleView = (mrf) => {
    setViewingData(mrf);
    setIsViewModalVisible(true);
  };

  // Handle delete
  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/${id}`);
      showToast("MRF deleted successfully");
      fetchMRFs();
    } catch (error) {
      showToast("Failed to delete MRF", "error");
      console.error("Error deleting MRF:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle add new
  const handleAddNew = () => {
    setEditingId(null);
    form.resetFields();
    form.setFieldsValue({
      Date: dayjs(),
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
    fetchMRFs();
    fetchOptions();
  }, []);

  // Statistics
  const stats = {
    total: mrfs.length,
    pending: mrfs.filter(m => m.Status === "Pending").length,
    approved: mrfs.filter(m => m.Status === "Approved").length,
    rejected: mrfs.filter(m => m.Status === "Rejected").length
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
                <FileTextOutlined style={{ marginRight: 12, color: "#1890ff" }} />
                Material Request Forms
              </Title>
              <Text type="secondary">Manage material requests for projects</Text>
            </Col>
            <Col>
              <Space>
                <Input
                  placeholder="Search MRFs..."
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
                  Create MRF
                </Button>
              </Space>
            </Col>
          </Row>
        }
      >
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="MRF List" key="list">
            <div
              className="ag-theme-alpine"
              style={{ height: "500px", width: "100%" }}
            >
              <AgGridReact
                ref={gridRef}
                rowData={filteredMrfs}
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
                    title="Total MRFs"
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
                    title="Approved"
                    value={stats.approved}
                    valueStyle={{ color: "#52c41a" }}
                    prefix={<CheckOutlined />}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Rejected"
                    value={stats.rejected}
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
        title={editingId ? "Edit Material Request Form" : "Create Material Request Form"}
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
                  name="MRFId"
                  label="MRF ID"
                >
                  <Input placeholder="MRF-001" disabled={true} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="Date"
                  label="Date"
                  rules={[{ required: true, message: "Please select date!" }]}
                >
                  <DatePicker style={{ width: "100%" }} />
                </Form.Item>
              </Col>
            </Row>
          )}

          {!editingId && (
            <Row gutter={24}>
              <Col span={24}>
                <Form.Item
                  name="Date"
                  label="Date"
                  rules={[{ required: true, message: "Please select date!" }]}
                >
                  <DatePicker style={{ width: "100%" }} />
                </Form.Item>
              </Col>
            </Row>
          )}

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="ProjectName"
                label="Project Name"
                rules={[{ required: true, message: "Please enter project name!" }]}
              >
                <Input placeholder="Project Alpha" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="WorkOrderNo"
                label="Work Order No"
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
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="PartName"
                label="Part Name"
                rules={[{ required: true, message: "Please enter part name!" }]}
              >
                <Input placeholder="Bolt M10" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="PartNo"
                label="Part Number"
                rules={[{ required: true, message: "Please enter part number!" }]}
              >
                <Input placeholder="BLT-M10-001" />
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
              <Form.Item name="LotNo" label="Lot Number">
                <Input placeholder="LOT-001" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="Status" label="Status">
                <Select>
                  <Option value="Pending">Pending</Option>
                  <Option value="Approved">Approved</Option>
                  <Option value="Rejected">Rejected</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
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
            <Col span={12}>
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

          <Form.Item name="Remarks" label="Remarks">
            <TextArea rows={3} placeholder="Additional remarks..." />
          </Form.Item>
        </Form>
      </Modal>

      {/* View Modal */}
      <Modal
        title={`MRF Details - ${viewingData?.MRFId}`}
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
                <Text strong>MRF ID:</Text>
                <br />
                <Text>{viewingData.MRFId}</Text>
              </Col>
              <Col span={12}>
                <Text strong>Date:</Text>
                <br />
                <Text>{dayjs(viewingData.Date).format("DD/MM/YYYY")}</Text>
              </Col>
            </Row>

            <Row gutter={24} style={{ marginBottom: 16 }}>
              <Col span={12}>
                <Text strong>Project:</Text>
                <br />
                <Text>{viewingData.ProjectName}</Text>
              </Col>
              <Col span={12}>
                <Text strong>Work Order:</Text>
                <br />
                <Text>{viewingData.WorkOrderNo}</Text>
              </Col>
            </Row>

            <Row gutter={24} style={{ marginBottom: 16 }}>
              <Col span={12}>
                <Text strong>Part Name:</Text>
                <br />
                <Text>{viewingData.PartName}</Text>
              </Col>
              <Col span={12}>
                <Text strong>Part Number:</Text>
                <br />
                <Text>{viewingData.PartNo}</Text>
              </Col>
            </Row>

            <Row gutter={24} style={{ marginBottom: 16 }}>
              <Col span={8}>
                <Text strong>Quantity:</Text>
                <br />
                <Text>{viewingData.Quantity}</Text>
              </Col>
              <Col span={8}>
                <Text strong>Lot Number:</Text>
                <br />
                <Text>{viewingData.LotNo || "N/A"}</Text>
              </Col>
              <Col span={8}>
                <Text strong>Status:</Text>
                <br />
                <Tag color={
                  viewingData.Status === "Approved" ? "green" :
                  viewingData.Status === "Rejected" ? "red" : "orange"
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
                  {viewingData.Requester ? 
                    `${viewingData.Requester.Name}` : 
                    "N/A"
                  }
                </Text>
              </Col>
              <Col span={12}>
                <Text strong>Approved By:</Text>
                <br />
                <Text>
                  {viewingData.Approver ? 
                    `${viewingData.Approver.Name}` : 
                    "Pending"
                  }
                </Text>
              </Col>
            </Row>

            {viewingData.Remarks && (
              <>
                <Divider />
                <Text strong>Remarks:</Text>
                <br />
                <Text>{viewingData.Remarks}</Text>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MRFManagement;