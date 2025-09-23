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
  Spin,
  Alert,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  CheckOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import axios from "axios";
import dayjs from "dayjs";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const { Title, Text } = Typography;
const { TextArea } = Input;

const ROLE_API_URL = "http://localhost:8090/role";

const RoleManagement = () => {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filteredRoles, setFilteredRoles] = useState([]);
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
      headerName: "ROLE ID",
      field: "RolesId",
      width: 100,
      cellClass: ["vertical-middle"],
      headerClass: "header-center",
      sortable: true,
      filter: "agNumberColumnFilter",
      cellStyle: { padding: "0 12px" },
      filterParams: {
        suppressFilterButton: true,
        buttons: [],
        closeOnApply: true,
      },
    },
    {
      headerName: "NAME",
      field: "Name",
      width: 180,
      cellClass: ["vertical-middle"],
      sortable: true,
      filter: "agTextColumnFilter",
    },
        {
      headerName: "CREATED AT",
      field: "CreatedAt",
      width: 180,
      valueFormatter: (params) =>
        dayjs(params.value).format("DD/MM/YYYY, hh:mm A"),
      sortable: true,
      filter: "agDateColumnFilter",
      filterParams: {
        suppressFilterButton: true,
        buttons: [],
        closeOnApply: true,
      },
    },
    {
      headerName: "UPDATED AT",
      field: "UpdatedAt",
      width: 180,
      valueFormatter: (params) =>
        dayjs(params.value).format("DD/MM/YYYY, hh:mm A"),
      sortable: true,
      filter: "agDateColumnFilter",
      filterParams: {
        suppressFilterButton: true,
        buttons: [],
        closeOnApply: true,
      },
    },
    {
      headerName: "ACTIONS",
      width: 120,
      pinned: "right",
      cellRenderer: (params) => (
        <Space size="middle">
          <Tooltip title="Edit role">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(params.data)}
              style={{ backgroundColor: "#1890ff", borderColor: "#1890ff" }}
            />
          </Tooltip>
          <Tooltip title="Delete role">
            <Popconfirm
              title="Are you sure to delete this role?"
              description="This action cannot be undone and may affect users assigned to this role."
              onConfirm={() => handleDelete(params.data.RolesId)}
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

  // Fetch roles from API
  const fetchRoles = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${ROLE_API_URL}/all`);
      const data = response.data.data || response.data || [];
      setRoles(data);
      setFilteredRoles(data);
      console.log("Roles data:", data);
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to fetch roles";
      showToast(errorMsg, "error");
      console.error("Error fetching roles:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle search functionality
  const handleSearch = (value) => {
    setSearchText(value);
    if (!value) {
      setFilteredRoles(roles);
      return;
    }
    const filtered = roles.filter(
      (role) =>
        (role.Name && role.Name.toLowerCase().includes(value.toLowerCase())) ||
        (role.Description &&
          role.Description.toLowerCase().includes(value.toLowerCase()))
    );
    setFilteredRoles(filtered);
  };

  // Handle create or update role
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (editingId) {
        await axios.put(`${ROLE_API_URL}/${editingId}`, values);
        showToast("Role updated successfully");
      } else {
        await axios.post(`${ROLE_API_URL}/add`, values);
        showToast("Role created successfully");
      }

      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);
      fetchRoles();
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Operation failed";
      showToast(errorMsg, "error");
      console.error("Error submitting form:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle edit button click
  const handleEdit = (role) => {
    setEditingId(role.RolesId);
    form.setFieldsValue({
      Name: role.Name,
      Description: role.Description,
    });
    setIsModalVisible(true);
  };

  // Handle add new role button click
  const handleAddNew = () => {
    setEditingId(null);
    setIsModalVisible(true);
  };

  // Handle delete button click
  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`${ROLE_API_URL}/${id}`);
      showToast("Role deleted successfully");
      fetchRoles();
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Failed to delete role";
      showToast(errorMsg, "error");
      console.error("Error deleting role:", error);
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

  // Initial data fetch
  useEffect(() => {
    fetchRoles();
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
                Role Management
              </Title>
              <Text type="secondary">
                Manage all role records in the system
              </Text>
            </Col>
            <Col>
              <Space>
                <Input
                  placeholder="Search roles..."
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
                  Add Role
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
            rowData={filteredRoles}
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
              '<span class="ag-overlay-loading-center">Loading roles...</span>'
            }
            overlayNoRowsTemplate={
              '<span style="ag-overlay-no-rows-center">No roles found</span>'
            }
            getRowHeight={() => 48}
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
                <EditOutlined
                  style={{ color: "#1890ff", fontSize: 20, marginRight: 8 }}
                />
                <span style={{ fontSize: 18, fontWeight: 500 }}>
                  Edit Role
                </span>
              </>
            ) : (
              <>
                <PlusOutlined
                  style={{ color: "#13c2c2", fontSize: 20, marginRight: 8 }}
                />
                <span style={{ fontSize: 18, fontWeight: 500 }}>
                  Create New Role
                </span>
              </>
            )}
          </div>
        }
        open={isModalVisible}
        onOk={handleSubmit}
        onCancel={handleCancel}
        confirmLoading={loading}
        width={600}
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
            {editingId ? "Update Role" : "Create Role"}
          </Button>,
        ]}
        styles={{ body: { padding: "24px 0" } }}
      >
        <Form form={form} layout="vertical" size="large">
          <Row gutter={24}>
            <Col span={24}>
              <Form.Item
                name="Name"
                label={<span style={{ fontWeight: 500 }}>Role Name</span>}
                rules={[
                  { required: true, message: "Please input role name!" },
                  {
                    max: 50,
                    message: "Role name cannot exceed 50 characters!",
                  },
                ]}
              >
                <Input
                  placeholder="e.g. Administrator, Manager, Employee"
                  style={{ borderRadius: 4 }}
                />
              </Form.Item>
            </Col>
          </Row>

          
        </Form>
      </Modal>
    </div>
  );
};

export default RoleManagement;