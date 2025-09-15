import React, { useEffect, useState, useRef } from "react";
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
  Divider,
  Statistic,
  Progress,
  Avatar,
  Badge
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  CheckOutlined,
  CloseOutlined,
  FileTextOutlined,
  MinusCircleOutlined,
  AppstoreOutlined,
  BarcodeOutlined,
  ApartmentOutlined,
  NumberOutlined,
  SyncOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined
} from "@ant-design/icons";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const { Title, Text } = Typography;

const API_URL = "http://localhost:8090/products";

const ProductOverview = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filteredProducts, setFilteredProducts] = useState([]);
  const gridRef = useRef();
  const [availableProcesses, setAvailableProcesses] = useState([]);
  const [stats, setStats] = useState({
    totalProducts: 0,
    productsWithProcesses: 0,
    averageProcesses: 0
  });

  const showToast = (message, type = "success") => {
    toast[type](message, {
      position: "bottom-right",
      autoClose: 3000,
    });
  };

  const processColors = {
    "CNC Milling": "blue",
    "Convetional": "green",
    "Press Shop": "orange",
    "Molding": "purple",
    "CNC Turning": "cyan"
  };

  const columnDefs = [
    {
      headerName: "PRODUCT ID",
      field: "ProductId",
      width: 120,
      sortable: true,
      filter: "agNumberColumnFilter",
      cellStyle: { padding: "0 12px", display: "flex", alignItems: "center" },
    },
    {
      headerName: "NAME",
      field: "Name",
      width: 160,
      sortable: true,
      filter: "agTextColumnFilter",
      cellStyle: {
        padding: "0 12px",
        display: "flex",
        alignItems: "center",
        fontWeight: 500,
      },
    },
    {
      headerName: "CODE",
      field: "Code",
      width: 120,
      sortable: true,
      filter: "agTextColumnFilter",
      cellStyle: { padding: "0 12px", display: "flex", alignItems: "center" },
    },
    {
      headerName: "MODEL",
      field: "Model",
      width: 140,
      sortable: true,
      filter: "agTextColumnFilter",
      cellStyle: { padding: "0 12px", display: "flex", alignItems: "center" },
    },
    {
      headerName: "REVISION NO",
      field: "RevNo",
      width: 140,
      sortable: true,
      filter: "agNumberColumnFilter",
      cellStyle: { padding: "0 12px", display: "flex", alignItems: "center" },
    },
    {
      headerName: "PROCESSES",
      field: "Processes",
      flex: 2,
      minWidth: 250,
      cellRenderer: (params) => {
        if (!params.data.Processes || !params.data.Processes.length)
          return <Text type="secondary">No processes assigned</Text>;
        
        return (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
            {params.data.Processes.map((p, i) => {
              const processInfo = availableProcesses.find(proc => proc.Name === p);
              const color = processInfo ? processColors[processInfo.Department] : "default";
              
              return (
                <Tag 
                  key={i} 
                  color={color}
                  style={{ 
                    margin: 0, 
                    borderRadius: "12px",
                    padding: "2px 8px",
                    fontSize: "12px"
                  }}
                >
                  {p}
                </Tag>
              );
            })}
          </div>
        );
      },
    },
    {
      headerName: "ACTIONS",
      width: 120,
      pinned: "right",
      cellStyle: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 12px",
      },
      cellRenderer: (params) => (
        <div style={{ display: "flex", gap: "8px" }}>
          <Tooltip title="Edit Product">
            <Button
              type="text"
              shape="circle"
              icon={<EditOutlined style={{ color: "#1890ff" }} />}
              size="small"
              onClick={() => handleEdit(params.data)}
            />
          </Tooltip>
          <Tooltip title="Delete Product">
            <Popconfirm
              title="Delete this product?"
              description="This action cannot be undone."
              onConfirm={() => handleDelete(params.data.ProductId)}
              okText="Yes"
              cancelText="No"
              placement="left"
              okButtonProps={{ danger: true }}
            >
              <Button
                type="text"
                shape="circle"
                icon={<DeleteOutlined style={{ color: "#ff4d4f" }} />}
                size="small"
                danger
              />
            </Popconfirm>
          </Tooltip>
        </div>
      ),
    },
  ];

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/all`);
      setProducts(response.data.data);
      setFilteredProducts(response.data.data);
      
      // Calculate statistics
      const totalProducts = response.data.data.length;
      const productsWithProcesses = response.data.data.filter(p => p.Processes && p.Processes.length > 0).length;
      const totalProcesses = response.data.data.reduce((acc, product) => acc + (product.Processes ? product.Processes.length : 0), 0);
      const averageProcesses = totalProducts > 0 ? (totalProcesses / totalProducts).toFixed(1) : 0;
      
      setStats({
        totalProducts,
        productsWithProcesses,
        averageProcesses
      });
    } catch (error) {
      showToast("Failed to fetch products", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchProcesses = async () => {
    try {
      const response = await axios.get("http://localhost:8090/processes/all");
      setAvailableProcesses(response.data.data || []);
    } catch (error) {
      showToast("Failed to fetch processes", "error");
    }
  };

  const handleSearch = (value) => {
    setSearchText(value);
    if (!value) {
      setFilteredProducts(products);
      return;
    }
    const filtered = products.filter(
      (product) =>
        product.ProductId.toString().includes(value) ||
        (product.Name &&
          product.Name.toLowerCase().includes(value.toLowerCase())) ||
        (product.Code && product.Code.toString().includes(value)) ||
        (product.Model &&
          product.Model.toLowerCase().includes(value.toLowerCase()))
    );
    setFilteredProducts(filtered);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const payload = {
        ...values,
        Processes: values.Processes || [],
      };

      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, payload);
        showToast("Product updated successfully");
      } else {
        await axios.post(`${API_URL}/create`, payload);
        showToast("Product created successfully");
      }
      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);
      fetchProducts();
    } catch (error) {
      showToast("Operation failed", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.ProductId);
    form.setFieldsValue({
      ProductId: product.ProductId,
      Name: product.Name,
      Code: product.Code,
      Model: product.Model,
      RevNo: product.RevNo,
      Processes: product.Processes || [],
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/${id}`);
      showToast("Product deleted successfully");
      fetchProducts();
    } catch (error) {
      showToast("Failed to delete product", "error");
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
    fetchProducts();
    fetchProcesses();
  }, []);

  return (
    <div style={{ padding: "24px", background: "#f5f7fa", minHeight: "100vh" }}>
      <ToastContainer />

      <Row gutter={[24, 24]}>
        <Col span={24}>
          <Card
            bordered={false}
            style={{
              borderRadius: "12px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
            }}
            bodyStyle={{ padding: "24px" }}
          >
            <Row justify="space-between" align="middle">
              <Col>
                <div style={{ display: "flex", alignItems: "center" }}>
                  <div style={{
                    background: "linear-gradient(135deg, #1890ff 0%, #096dd9 100%)",
                    borderRadius: "12px",
                    width: "48px",
                    height: "48px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: "16px"
                  }}>
                    <FileTextOutlined style={{ color: "white", fontSize: "24px" }} />
                  </div>
                  <div>
                    <Title level={3} style={{ margin: 0, color: "#1d1d1d" }}>
                      Product Management
                    </Title>
                    <Text type="secondary">
                      Manage all product records and their manufacturing processes
                    </Text>
                  </div>
                </div>
              </Col>
              <Col>
                <Space>
                  <Input
                    placeholder="Search products..."
                    prefix={<SearchOutlined />}
                    allowClear
                    onChange={(e) => handleSearch(e.target.value)}
                    style={{
                      width: 280,
                      background: "#ffffff",
                      borderColor: "#e6eaf1",
                      borderRadius: "8px"
                    }}
                    size="large"
                  />
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    size="large"
                    style={{
                      background: "linear-gradient(135deg, #13c2c2 0%, #08979c 100%)",
                      border: "none",
                      fontWeight: 500,
                      borderRadius: "8px",
                      boxShadow: "0 2px 8px rgba(19, 194, 194, 0.3)"
                    }}
                    onClick={() => {
                      setIsModalVisible(true);
                      setEditingId(null);
                      form.resetFields();
                    }}
                  >
                    Add Product
                  </Button>
                </Space>
              </Col>
            </Row>
          </Card>
        </Col>

        {/* Statistics Row */}
        <Col span={24}>
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={8}>
              <Card bordered={false} style={{ borderRadius: "12px", background: "linear-gradient(135deg, #f6ffed 0%, #d9f7be 100%)" }}>
                <Statistic
                  title="Total Products"
                  value={stats.totalProducts}
                  prefix={<AppstoreOutlined style={{ color: "#52c41a" }} />}
                  valueStyle={{ color: "#52c41a" }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card bordered={false} style={{ borderRadius: "12px", background: "linear-gradient(135deg, #e6f7ff 0%, #bae7ff 100%)" }}>
                <Statistic
                  title="With Processes"
                  value={stats.productsWithProcesses}
                  suffix={`/ ${stats.totalProducts}`}
                  prefix={<ApartmentOutlined style={{ color: "#1890ff" }} />}
                  valueStyle={{ color: "#1890ff" }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card bordered={false} style={{ borderRadius: "12px", background: "linear-gradient(135deg, #fff2e8 0%, #ffd8bf 100%)" }}>
                <Statistic
                  title="Avg. Processes"
                  value={stats.averageProcesses}
                  prefix={<BarcodeOutlined style={{ color: "#fa8c16" }} />}
                  valueStyle={{ color: "#fa8c16" }}
                />
              </Card>
            </Col>
          </Row>
        </Col>

        <Col span={24}>
          <Card
            bordered={false}
            style={{
              borderRadius: "12px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
            }}
            bodyStyle={{ padding: "16px 0 0 0" }}
          >
            <div
              className="ag-theme-alpine"
              style={{
                height: "calc(100vh - 320px)",
                width: "100%",
                borderRadius: "0 0 12px 12px",
                overflow: "hidden"
              }}
            >
              <AgGridReact
                ref={gridRef}
                rowData={filteredProducts}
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
                  flex: 1,
                  minWidth: 120,
                }}
                overlayLoadingTemplate={
                  '<span class="ag-overlay-loading-center">Loading Products...</span>'
                }
                overlayNoRowsTemplate={
                  '<span class="ag-overlay-no-rows-center">No Products found</span>'
                }
                getRowHeight={() => 60}
              />
            </div>
          </Card>
        </Col>
      </Row>

      <Modal
        title={
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{
              background: editingId ? "#1890ff" : "#13c2c2",
              borderRadius: "8px",
              width: "32px",
              height: "32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginRight: "12px"
            }}>
              {editingId ? (
                <EditOutlined style={{ color: "white", fontSize: "16px" }} />
              ) : (
                <PlusOutlined style={{ color: "white", fontSize: "16px" }} />
              )}
            </div>
            <span style={{ fontSize: "18px", fontWeight: 500 }}>
              {editingId ? "Edit Product" : "Add New Product"}
            </span>
          </div>
        }
        open={isModalVisible}
        onOk={handleSubmit}
        onCancel={handleCancel}
        confirmLoading={loading}
        width={700}
        footer={[
          <Button key="cancel" onClick={handleCancel} size="large">
            Cancel
          </Button>,
          <Button 
            key="submit" 
            type="primary" 
            loading={loading} 
            onClick={handleSubmit}
            size="large"
            style={{
              background: "linear-gradient(135deg, #13c2c2 0%, #08979c 100%)",
              border: "none",
              fontWeight: 500,
              borderRadius: "6px"
            }}
          >
            {editingId ? "Update Product" : "Create Product"}
          </Button>,
        ]}
      >
        <Divider style={{ margin: "16px 0" }} />
        
        <Form form={form} layout="vertical" size="large" style={{ marginTop: "16px" }}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Product ID"
                name="ProductId"
              >
                <Input 
                  placeholder="Auto-generated" 
                  disabled 
                  prefix={<NumberOutlined />}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Revision No"
                name="RevNo"
                rules={[{ required: true, message: "Please enter revision number!" }]}
              >
                <Input 
                  type="number" 
                  placeholder="Enter revision number" 
                  prefix={<CheckCircleOutlined />}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Name"
            name="Name"
            rules={[{ required: true, message: "Please enter product name!" }]}
          >
            <Input 
              placeholder="Enter product name" 
              prefix={<FileTextOutlined />}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Code"
                name="Code"
                rules={[{ required: true, message: "Please enter product code!" }]}
              >
                <Input 
                  placeholder="Enter product code" 
                  prefix={<BarcodeOutlined />}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Model"
                name="Model"
                rules={[{ required: true, message: "Please enter product model!" }]}
              >
                <Input 
                  placeholder="Enter product model" 
                  prefix={<AppstoreOutlined />}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Processes"
            name="Processes"
            rules={[{ required: true, message: "Please select at least one process!" }]}
          >
            <Select
              mode="multiple"
              placeholder="Select processes for this product"
              allowClear
              showSearch
              optionFilterProp="children"
              style={{ width: "100%" }}
              suffixIcon={<ApartmentOutlined />}
            >
              {availableProcesses.map((proc) => (
                <Select.Option key={proc.OpNo} value={proc.Name}>
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <Tag 
                      color={processColors[proc.Department]} 
                      style={{ marginRight: "8px", borderRadius: "10px" }}
                    >
                      {proc.Department}
                    </Tag>
                    {proc.Name}
                  </div>
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ProductOverview;