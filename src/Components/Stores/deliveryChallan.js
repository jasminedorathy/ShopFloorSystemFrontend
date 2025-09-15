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
  DatePicker,
  InputNumber,
  Divider,
  Statistic,
  Tabs,
  Table,
  message
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  EyeOutlined,
  FileTextOutlined,
  UserOutlined,
  ShopOutlined,
  TruckOutlined
} from "@ant-design/icons";
import axios from "axios";
import dayjs from "dayjs";
import DeliveryChallanPdf from "./DeliveryChallanPdf";

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;
const { TabPane } = Tabs;

const API_URL = "http://localhost:8090/deliverychallan";
const EMPLOYEE_API_URL = "http://localhost:8090/employee";
const CUSTOMER_API_URL = "http://localhost:8090/customers";
const SUPPLIER_API_URL = "http://localhost:8090/supplier";

const DeliveryChallanManagement = () => {
  const [deliveryChallans, setDeliveryChallans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isViewModalVisible, setIsViewModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [viewingData, setViewingData] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filteredData, setFilteredData] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [optionsLoading, setOptionsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("list");
  const [parts, setParts] = useState([{ key: 0, Description: "", Uom: "", Quantity: 0, UnitCost: 0, Remarks: "" }]);
  const gridRef = useRef();
  const [isPdfModalVisible, setIsPdfModalVisible] = useState(false);
  const [selectedChallan, setSelectedChallan] = useState(null);

  // Column definitions for AG-Grid
  const columnDefs = [
    {
      headerName: "DC ID",
      field: "DCId",
      width: 120,
      cellClass: "text-bold",
      filter: "agTextColumnFilter",
    },
    {
      headerName: "DOC NO",
      field: "DocNo",
      width: 120,
      filter: "agTextColumnFilter",
    },
    {
      headerName: "REV NO",
      field: "RevNo",
      width: 100,
      filter: "agNumberColumnFilter",
    },
    {
      headerName: "DATE",
      field: "DCDate",
      width: 120,
      valueFormatter: (params) => dayjs(params.value).format("DD/MM/YYYY"),
      filter: "agDateColumnFilter",
    },
    {
      headerName: "TYPE",
      field: "Type",
      width: 130,
      cellRenderer: (params) => {
        const color = params.value === "Returnable" ? "green" : "blue";
        return <Tag color={color}>{params.value}</Tag>;
      },
      filter: "agSetColumnFilter",
      filterParams: {
        values: ["Returnable", "Non-Returnable"],
      },
    },
    {
      headerName: "CONSIGNOR",
      field: "Supplier.SupplierName",
      width: 150,
      cellRenderer: (params) => (
        <div>{params.data.Supplier?.SupplierName || "N/A"}</div>
      ),
      filter: "agTextColumnFilter",
    },
    {
      headerName: "CONSIGNEE",
      field: "Customer.CustomerName",
      width: 150,
      cellRenderer: (params) => (
        <div>{params.data.Customer?.CustomerName || "N/A"}</div>
      ),
      filter: "agTextColumnFilter",
    },
    {
      headerName: "VEHICLE NO",
      field: "VehicleNo",
      width: 120,
      filter: "agTextColumnFilter",
    },
    {
        headerName: "REQUESTED BY",
        field: "Requester",
        width: 150,
        cellRenderer: (params) => (
        <div>{params.data.Requester?.Name || params.data.RequestedByName || "N/A"}</div>
        ),
    },
    {
        headerName: "PREPARED BY",
        field: "Preparer",
        width: 150,
        cellRenderer: (params) => (
        <div>{params.data.Preparer?.Name || params.data.PreparedByName || "N/A"}</div>
        ),
    },
    {
      headerName: "ACTIONS",
      width: 180,
      pinned: "right",
      cellRenderer: (params) => (
        <Space size="middle">
        <Tooltip title="View Delivery Challan PDF">
        <Button
            type="primary"
            shape="circle"
            icon={<FileTextOutlined />}
            size="small"
            onClick={() => {
            setSelectedChallan(params.data);
            setIsPdfModalVisible(true);
            }}
            style={{ backgroundColor: "#722ed1", borderColor: "#722ed1" }}
        />
        </Tooltip>
          <Tooltip title="Edit Delivery Challan">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(params.data)}
            />
          </Tooltip>
          <Tooltip title="Delete Delivery Challan">
            <Popconfirm
              title="Are you sure to delete this Delivery Challan?"
              onConfirm={() => handleDelete(params.data.DCId)}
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

  // Parts table columns
  const partsColumns = [
    {
      title: 'Description',
      dataIndex: 'Description',
      key: 'Description',
    },
    {
      title: 'UOM',
      dataIndex: 'Uom',
      key: 'Uom',
      width: 80,
    },
    {
      title: 'Quantity',
      dataIndex: 'Quantity',
      key: 'Quantity',
      width: 80,
    },
    {
      title: 'Unit Cost',
      dataIndex: 'UnitCost',
      key: 'UnitCost',
      width: 100,
      render: (value) => `₹${value}`
    },
    {
      title: 'Remarks',
      dataIndex: 'Remarks',
      key: 'Remarks',
    },
  ];

  // Fetch Delivery Challans from API
  const fetchDeliveryChallans = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/all`);
      const data = response.data.data || response.data || [];
      setDeliveryChallans(data);
      setFilteredData(data);
    } catch (error) {
      message.error("Failed to fetch Delivery Challans");
      console.error("Error fetching Delivery Challans:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch options (employees, customers, suppliers)
  const fetchOptions = async () => {
    setOptionsLoading(true);
    try {
      const [employeesResponse, customersResponse, suppliersResponse] = await Promise.all([
        axios.get(`${EMPLOYEE_API_URL}/all`),
        axios.get(`${CUSTOMER_API_URL}/all`),
        axios.get(`${SUPPLIER_API_URL}/all`)
      ]);

      setEmployees(employeesResponse.data.data || []);
      setCustomers(customersResponse.data.data || []);
      setSuppliers(suppliersResponse.data.data || []);
    } catch (error) {
      message.error("Failed to load options");
      console.error("Error fetching options:", error);
    } finally {
      setOptionsLoading(false);
    }
  };

  // Handle search
  const handleSearch = (value) => {
    setSearchText(value);
    if (!value) {
      setFilteredData(deliveryChallans);
      return;
    }
    const filtered = deliveryChallans.filter(dc =>
      dc.DCId.toLowerCase().includes(value.toLowerCase()) ||
      dc.DocNo.toLowerCase().includes(value.toLowerCase()) ||
      (dc.Customer?.CustomerName && dc.Customer.CustomerName.toLowerCase().includes(value.toLowerCase())) ||
      (dc.Supplier?.SupplierName && dc.Supplier.SupplierName.toLowerCase().includes(value.toLowerCase())) ||
      (dc.VehicleNo && dc.VehicleNo.toLowerCase().includes(value.toLowerCase()))
    );
    setFilteredData(filtered);
  };

  // Handle form submit
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      // Format dates
      if (values.RevDate) {
        values.RevDate = values.RevDate.format("YYYY-MM-DD");
      }
      if (values.DCDate) {
        values.DCDate = values.DCDate.format("YYYY-MM-DD");
      }
      if (values.EwayDate) {
        values.EwayDate = values.EwayDate.format("YYYY-MM-DD");
      }
      
      // Prepare parts data
      const partsData = parts.map(part => ({
        ...part,
        DCPartId: `${values.DCId}-PART-${part.key}`
      }));
      
      values.Parts = partsData;
      
      setLoading(true);
      let response;
      
      if (editingId) {
        response = await axios.put(`${API_URL}/${editingId}`, values);
        message.success("Delivery Challan updated successfully");
      } else {
        response = await axios.post(`${API_URL}/create`, values);
        message.success("Delivery Challan created successfully");
      }
      
      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);
      setParts([{ key: 0, Description: "", Uom: "", Quantity: 0, UnitCost: 0, Remarks: "" }]);
      fetchDeliveryChallans();
    } catch (error) {
      message.error("Operation failed");
      console.error("Error submitting form:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle edit
  const handleEdit = (dc) => {
    setEditingId(dc.DCId);
    
    // Format dates for form
    const formValues = {
      ...dc,
      RevDate: dc.RevDate ? dayjs(dc.RevDate) : null,
      DCDate: dc.DCDate ? dayjs(dc.DCDate) : null,
      EwayDate: dc.EwayDate ? dayjs(dc.EwayDate) : null
    };
    
    form.setFieldsValue(formValues);
    
    // Set parts if available
    if (dc.Parts && dc.Parts.length > 0) {
      const partsWithKeys = dc.Parts.map((part, index) => ({
        ...part,
        key: index
      }));
      setParts(partsWithKeys);
    } else {
      setParts([{ key: 0, Description: "", Uom: "", Quantity: 0, UnitCost: 0, Remarks: "" }]);
    }
    
    setIsModalVisible(true);
  };

  // Handle view
  const handleView = (dc) => {
    setViewingData(dc);
    setIsViewModalVisible(true);
  };

  // Handle delete
  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/${id}`);
      message.success("Delivery Challan deleted successfully");
      fetchDeliveryChallans();
    } catch (error) {
      message.error("Failed to delete Delivery Challan");
      console.error("Error deleting Delivery Challan:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle add new
  const handleAddNew = () => {
    setEditingId(null);
    form.resetFields();
    
    // Set default values
    form.setFieldsValue({
      RevNo: 1,
      RevDate: dayjs(),
      DCDate: dayjs(),
      Type: "Non-Returnable"
    });
    
    setParts([{ key: 0, Description: "", Uom: "", Quantity: 0, UnitCost: 0, Remarks: "" }]);
    setIsModalVisible(true);
  };

  // Handle modal cancel
  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
    setEditingId(null);
    setParts([{ key: 0, Description: "", Uom: "", Quantity: 0, UnitCost: 0, Remarks: "" }]);
  };

  // Handle view modal cancel
  const handleViewCancel = () => {
    setIsViewModalVisible(false);
    setViewingData(null);
  };

  // Handle parts changes
  const handlePartChange = (index, field, value) => {
    const newParts = [...parts];
    newParts[index][field] = value;
    setParts(newParts);
  };

  const addPart = () => {
    setParts([...parts, { key: parts.length, Description: "", Uom: "", Quantity: 0, UnitCost: 0, Remarks: "" }]);
  };

  const removePart = (index) => {
    if (parts.length > 1) {
      const newParts = [...parts];
      newParts.splice(index, 1);
      setParts(newParts);
    }
  };

  // Initialize
  useEffect(() => {
    fetchDeliveryChallans();
    fetchOptions();
  }, []);

  // Statistics
  const stats = {
    total: deliveryChallans.length,
    returnable: deliveryChallans.filter(dc => dc.Type === "Returnable").length,
    nonReturnable: deliveryChallans.filter(dc => dc.Type === "Non-Returnable").length
  };

  return (
    <div style={{ padding: "24px" }}>
      <Card
        bordered={false}
        title={
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={4} style={{ margin: 0 }}>
                <TruckOutlined style={{ marginRight: 12, color: "#1890ff" }} />
                Delivery Challan Management
              </Title>
              <Text type="secondary">Manage delivery challans for consignments</Text>
            </Col>
            <Col>
              <Space>
                <Input
                  placeholder="Search Delivery Challans..."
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
                  Create Delivery Challan
                </Button>
              </Space>
            </Col>
          </Row>
        }
      >
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="Delivery Challan List" key="list">
            <div
              className="ag-theme-alpine"
              style={{ height: "500px", width: "100%" }}
            >
              <AgGridReact
                ref={gridRef}
                rowData={filteredData}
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
              <Col span={8}>
                <Card>
                  <Statistic
                    title="Total Delivery Challans"
                    value={stats.total}
                    prefix={<FileTextOutlined />}
                  />
                </Card>
              </Col>
              <Col span={8}>
                <Card>
                  <Statistic
                    title="Returnable"
                    value={stats.returnable}
                    valueStyle={{ color: "#52c41a" }}
                    prefix={<FileTextOutlined />}
                  />
                </Card>
              </Col>
              <Col span={8}>
                <Card>
                  <Statistic
                    title="Non-Returnable"
                    value={stats.nonReturnable}
                    valueStyle={{ color: "#1890ff" }}
                    prefix={<FileTextOutlined />}
                  />
                </Card>
              </Col>
            </Row>
          </TabPane>
        </Tabs>
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        title={editingId ? "Edit Delivery Challan" : "Create Delivery Challan"}
        open={isModalVisible}
        onOk={handleSubmit}
        onCancel={handleCancel}
        confirmLoading={loading}
        width={900}
        style={{ top: 20 }}
        okText={editingId ? "Update" : "Create"}
      >
        <Form form={form} layout="vertical" size="large">
          <Row gutter={24}>
            <Col span={8}>
              <Form.Item
                name="DCId"
                label="DC ID"
                rules={[{ required: true, message: "Please enter DC ID!" }]}
              >
                <Input placeholder="DC-001" disabled={!!editingId} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="DocNo"
                label="Document No"
                rules={[{ required: true, message: "Please enter document number!" }]}
              >
                <Input placeholder="DOC-001" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="RevNo"
                label="Revision No"
                rules={[{ required: true, message: "Please enter revision number!" }]}
              >
                <InputNumber min={1} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={8}>
              <Form.Item
                name="RevDate"
                label="Revision Date"
                rules={[{ required: true, message: "Please select revision date!" }]}
              >
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="DCDate"
                label="DC Date"
                rules={[{ required: true, message: "Please select DC date!" }]}
              >
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="Type"
                label="Type"
                rules={[{ required: true, message: "Please select type!" }]}
              >
                <Select>
                  <Option value="Returnable">Returnable</Option>
                  <Option value="Non-Returnable">Non-Returnable</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="Consignor"
                label="Consignor (Supplier)"
                rules={[{ required: true, message: "Please select consignor!" }]}
              >
                <Select placeholder="Select supplier" loading={optionsLoading}>
                  {suppliers.map(supplier => (
                    <Option key={supplier.SupplierId} value={supplier.SupplierId}>
                      {supplier.SupplierName} ({supplier.SupplierId})
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="Consignee"
                label="Consignee (Customer)"
                rules={[{ required: true, message: "Please select consignee!" }]}
              >
                <Select placeholder="Select customer" loading={optionsLoading}>
                  {customers.map(customer => (
                    <Option key={customer.CustomerId} value={customer.CustomerId}>
                      {customer.CustomerName} ({customer.CustomerId})
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={8}>
              <Form.Item name="GstNo" label="GST No">
                <Input placeholder="GSTIN-001" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="CustomerRefNo" label="Customer Ref No">
                <Input placeholder="CUST-REF-001" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="NoOfBoxes" label="No. of Boxes">
                <InputNumber min={0} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={8}>
              <Form.Item name="NetWeight" label="Net Weight (kg)">
                <InputNumber min={0} step={0.1} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="GrossWeight" label="Gross Weight (kg)">
                <InputNumber min={0} step={0.1} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="VehicleNo" label="Vehicle No">
                <Input placeholder="KA-01-AB-1234" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item name="EwayBillNo" label="E-way Bill No">
                <Input placeholder="EWB-001" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="EwayDate" label="E-way Bill Date">
                <DatePicker style={{ width: "100%" }} />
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
              <Form.Item
                name="PreparedBy"
                label="Prepared By"
                rules={[{ required: true, message: "Please select preparer!" }]}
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
          </Row>

          <Form.Item name="Remarks" label="Remarks">
            <TextArea rows={2} placeholder="Additional remarks..." />
          </Form.Item>

          <Divider orientation="left">Parts Details</Divider>
          
          {parts.map((part, index) => (
            <div key={part.key} style={{ marginBottom: 16, padding: 16, border: "1px solid #d9d9d9", borderRadius: 6 }}>
              <Row gutter={16} align="middle">
                <Col span={8}>
                  <Input
                    placeholder="Description"
                    value={part.Description}
                    onChange={(e) => handlePartChange(index, 'Description', e.target.value)}
                  />
                </Col>
                <Col span={3}>
                  <Input
                    placeholder="UOM"
                    value={part.Uom}
                    onChange={(e) => handlePartChange(index, 'Uom', e.target.value)}
                  />
                </Col>
                <Col span={3}>
                  <InputNumber
                    placeholder="Qty"
                    min={0}
                    value={part.Quantity}
                    onChange={(value) => handlePartChange(index, 'Quantity', value)}
                    style={{ width: '100%' }}
                  />
                </Col>
                <Col span={4}>
                  <InputNumber
                    placeholder="Unit Cost"
                    min={0}
                    step={0.01}
                    value={part.UnitCost}
                    onChange={(value) => handlePartChange(index, 'UnitCost', value)}
                    style={{ width: '100%' }}
                  />
                </Col>
                <Col span={4}>
                  <Input
                    placeholder="Remarks"
                    value={part.Remarks}
                    onChange={(e) => handlePartChange(index, 'Remarks', e.target.value)}
                  />
                </Col>
                <Col span={2}>
                  <Button
                    type="link"
                    danger
                    onClick={() => removePart(index)}
                    disabled={parts.length === 1}
                  >
                    Remove
                  </Button>
                </Col>
              </Row>
            </div>
          ))}
          
          <Button type="dashed" onClick={addPart} block icon={<PlusOutlined />}>
            Add Part
          </Button>
        </Form>
      </Modal>

      {/* View Modal */}
      <DeliveryChallanPdf
        visible={isPdfModalVisible}
        onCancel={() => setIsPdfModalVisible(false)}
        data={selectedChallan}
        />
    </div>
  );
};

export default DeliveryChallanManagement;