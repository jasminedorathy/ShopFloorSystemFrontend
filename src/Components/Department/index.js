import React, { useState, useEffect, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { useTheme } from '../../Contexts/ThemeContext';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import '../../Styles/Ag-grid-theme.css';
import * as XLSX from "xlsx";
import { Upload } from "antd";
import { UploadOutlined } from "@ant-design/icons";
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
  Avatar
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  SearchOutlined,
  CheckOutlined,
  CloseOutlined,
  UserOutlined
} from '@ant-design/icons';
import axios from 'axios';
import dayjs from 'dayjs';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const { Title, Text } = Typography;

const API_URL = 'http://localhost:8090/department';

const DepartmentManagement = () => {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [filteredDepartments, setFilteredDepartments] = useState([]);
  const gridRef = useRef();

  // Get theme from context
  const { theme } = useTheme();

  // Default column configuration
  const defaultColDef = {
    resizable: true,
    sortable: true,
    filter: true,
    cellStyle: {
      lineHeight: "1.5",
      padding: "0 12px",
      display: 'flex',
      alignItems: 'center',
    },
    filterParams: {
      suppressAndOrCondition: true,
      buttons: [],
      closeOnApply: true,
      debounceMs: 200,
    },
  };

  const handleExcelImport = async (file) => {
  try {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: "array" });

      let departments = new Set();

      workbook.SheetNames.forEach((sheetName) => {
        const sheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(sheet);

        json.forEach((row) => {
          if (row["Department"]) {
            departments.add(row["Department"].trim());
          }
        });
      });

      const deptArray = [...departments];

      if (deptArray.length === 0) {
        showToast("No departments found in Excel", "error");
        return;
      }

      // Call backend API to insert
      for(let deptName of deptArray) {
        try{
          await axios.post(`${API_URL}/add`, { Name: deptName })

        }catch(err){
          console.error(`Failed to add department ${deptName}:`, err);
        }
        
      }
      
      showToast("Departments imported successfully!");
      fetchData(); // refresh grid
    };

    reader.readAsArrayBuffer(file);
  } catch (err) {
    console.error("Import error:", err);
    showToast("Failed to import departments", "error");
  }

  return false; // prevent default upload
};

  // Toast configuration
  const showToast = (message, type = 'success') => {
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

  // Enhanced column definitions for AG-Grid
  const columnDefs = [
    { 
      headerName: 'DEPARTMENT NAME', 
      field: 'Name', 
      flex: 1,
      minWidth: 180,
      cellClass: "vertical-middle",
      sortable: true,
      filter: 'agTextColumnFilter',
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center'
      },
    },
    { 
      headerName: 'HOD / Manager / Incharge', 
      field: 'HOD',
      flex: 1,
      minWidth: 200,
      cellClass: "vertical-middle",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center'
      },
      cellRenderer: (params) => {
        if (!params.data.HOD) return <Tag color="default">Not assigned</Tag>;
        return (
          <Space>
            <Avatar 
              size="small" 
              src={params.data.HOD?.avatar} 
              icon={<UserOutlined />}
            />
            <span>{params.data.HOD?.Name}</span>
          </Space>
        );
      }
    },
    { 
      headerName: 'EMAIL', 
      field: 'HOD.Email',
      flex: 1,
      minWidth: 220,
      cellClass: "vertical-middle",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center'
      },
      cellRenderer: (params) => params.data.HOD?.Email || <Tag color="default">Not assigned</Tag>
    },
    { 
      headerName: 'CREATED AT', 
      field: 'CreatedAt', 
      flex: 1,
      minWidth: 180,
      cellClass: "vertical-middle",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center'
      },
      valueFormatter: (params) => dayjs(params.value).format('DD/MM/YYYY, hh:mm A'),
      sortable: true,
      filter: 'agDateColumnFilter'
    },
    {
      headerName: 'ACTIONS',
      width: 120,
      pinned: 'right',
      cellClass: "actions-cell",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      },
      cellRenderer: (params) => (
        <Space size="small">
          <Tooltip title="Edit department">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(params.data)}
              style={{ backgroundColor: '#1890ff', borderColor: '#1890ff' }}
            />
          </Tooltip>
          <Tooltip title="Delete department">
            <Popconfirm
              title={
                <div>
                  <p>Are you sure to delete this department?</p>
                  {params.data.employeeCount > 0 && (
                    <p style={{ color: '#ff4d4f' }}>
                      Warning: {params.data.employeeCount} employee(s) are assigned to this department.
                    </p>
                  )}
                </div>
              }
              onConfirm={() => handleDelete(params.data.DepartmentsId)}
              okText={<><CheckOutlined /> Yes</>}
              cancelText={<><CloseOutlined /> No</>}
              placement="left"
              icon={<DeleteOutlined style={{ color: '#ff4d4f' }} />}
              disabled={params.data.employeeCount > 0}
            >
              <Button
                type="primary"
                shape="circle"
                icon={<DeleteOutlined />}
                size="small"
                danger
                disabled={params.data.employeeCount > 0}
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
      suppressMenu: true,
      sortable: false,
      filter: false,
      resizable: false
    },
  ];

  // Fetch departments and employees from API
  const fetchData = async () => {
    setLoading(true);
    try {
      const [deptResponse, empResponse] = await Promise.all([
        axios.get(`${API_URL}/all`),
        axios.get('http://localhost:8090/employee/all') ,
      ]);
      
      setDepartments(deptResponse.data.data);
      setFilteredDepartments(deptResponse.data.data);
      setEmployees(empResponse.data.data);
    } catch (error) {
     showToast('Failed to fetch data', 'error');
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle search functionality
  const handleSearch = (value) => {
    setSearchText(value);
    if (!value) {
      setFilteredDepartments(departments);
      return;
    }
    const filtered = departments.filter(dept => 
      dept.Name.toLowerCase().includes(value.toLowerCase()) ||
      (dept.HOD?.Name && dept.HOD.Name.toLowerCase().includes(value.toLowerCase()))
    );
    setFilteredDepartments(filtered);
  };

  // Handle create or update department
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      setLoading(true);
      if (editingId) {
        // Update existing department
        await axios.put(`${API_URL}/${editingId}`, values);
        showToast('Department updated successfully');
      } else {
        // Create new department
        await axios.post(`${API_URL}/add`, values);
        showToast('Department created successfully');
      }
      
      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);
      fetchData();
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Operation failed';
      showToast(errorMsg, 'error');
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle edit button click
  const handleEdit = (department) => {
    setEditingId(department.DepartmentsId);
    form.setFieldsValue({
      Name: department.Name,
    });
    setIsModalVisible(true);
  };

  // Handle delete button click
  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/${id}`);
      showToast('Department deleted successfully');
      fetchData();
    } catch (error) {
      showToast('Failed to delete department', 'error');
      console.error('Error deleting department:', error);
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
    fetchData();
  }, []);

  // Dynamic theme class for AG-Grid
  const getGridThemeClass = () => {
    return theme === 'dark' ? 'ag-theme-alpine-dark' : 'ag-theme-alpine';
  };

  return (
    <div style={{ 
      padding: '24px',
      backgroundColor: theme === 'dark' ? '#111827' : '#f9fafb',
      minHeight: '100vh',
      transition: 'background-color 0.3s ease'
    }}>
      <ToastContainer theme={theme === 'dark' ? 'dark' : 'light'} />
      
      {/* Dynamic CSS injection for theme */}
      <style>{`
        /* Reset and base AG-Grid theming */
        .ag-theme-alpine-dark {
          --ag-background-color: #1f2937 !important;
          --ag-header-background-color: #374151 !important;
          --ag-odd-row-background-color: #1f2937 !important;
          --ag-even-row-background-color: #1f2937 !important;
          --ag-header-foreground-color: #f9fafb !important;
          --ag-foreground-color: #f3f4f6 !important;
          --ag-border-color: #4b5563 !important;
          --ag-secondary-border-color: #4b5563 !important;
          --ag-header-column-separator-color: #4b5563 !important;
          --ag-row-hover-color: #374151 !important;
          --ag-selected-row-background-color: #3b82f6 !important;
          --ag-control-panel-background-color: #1f2937 !important;
          --ag-subheader-background-color: #1f2937 !important;
          --ag-panel-background-color: #1f2937 !important;
          --ag-tooltip-background-color: #374151 !important;
          --ag-popup-shadow: 0 10px 25px rgba(0, 0, 0, 0.4) !important;
        }

        .ag-theme-alpine {
          --ag-header-background-color: #ffffff !important;
          --ag-background-color: #ffffff !important;
          --ag-odd-row-background-color: #fafafa !important;
          --ag-even-row-background-color: #ffffff !important;
          --ag-border-color: #e5e7eb !important;
          --ag-secondary-border-color: #e5e7eb !important;
          --ag-header-column-separator-color: #e5e7eb !important;
          --ag-row-hover-color: #f8fafc !important;
          --ag-foreground-color: #1f2937 !important;
          --ag-header-foreground-color: #1f2937 !important;
        }

        /* Force theme application on all grid elements */
        .ag-theme-alpine-dark .ag-root-wrapper {
          background-color: #1f2937 !important;
          color: #f3f4f6 !important;
        }

        .ag-theme-alpine .ag-root-wrapper {
          background-color: #ffffff !important;
          color: #1f2937 !important;
        }

        /* Header styling */
        .ag-theme-alpine-dark .ag-header {
          background-color: #374151 !important;
          border-bottom: 1px solid #4b5563 !important;
        }

        .ag-theme-alpine .ag-header {
          background-color: #ffffff !important;
          border-bottom: 1px solid #e5e7eb !important;
        }

        .ag-theme-alpine-dark .ag-header-cell {
          background-color: #374151 !important;
          color: #f9fafb !important;
          border-right: 1px solid #4b5563 !important;
        }

        .ag-theme-alpine .ag-header-cell {
          background-color: #ffffff !important;
          color: #1f2937 !important;
          border-right: 1px solid #e5e7eb !important;
        }

        /* Row and cell styling */
        .ag-theme-alpine-dark .ag-row {
          background-color: #1f2937 !important;
          color: #f3f4f6 !important;
          border-bottom: 1px solid #374151 !important;
        }

        .ag-theme-alpine .ag-row {
          background-color: #ffffff !important;
          color: #1f2937 !important;
          border-bottom: 1px solid 'f3f4f6' !important;
        }

        .ag-theme-alpine-dark .ag-row-odd {
          background-color: #1f2937 !important;
        }

        .ag-theme-alpine .ag-row-odd {
          background-color: #fafafa !important;
        }

        .ag-theme-alpine-dark .ag-row-even {
          background-color: #1f2937 !important;
        }

        .ag-theme-alpine .ag-row-even {
          background-color: #ffffff !important;
        }

        .ag-theme-alpine-dark .ag-row:hover {
          background-color: #374151 !important;
        }

        .ag-theme-alpine .ag-row:hover {
          background-color: #f8fafc !important;
        }

        .ag-theme-alpine-dark .ag-cell {
          background-color: inherit !important;
          color: #f3f4f6 !important;
          border-right: none !important;
        }

        .ag-theme-alpine .ag-cell {
          background-color: inherit !important;
          color: #1f2937 !important;
          border-right: none !important;
        }

        /* Pagination styling */
        .ag-theme-alpine-dark .ag-paging-panel {
          background-color: #1f2937 !important;
          border-top: 1px solid #4b5563 !important;
          color: #f3f4f6 !important;
        }

        .ag-theme-alpine .ag-paging-panel {
          background-color: #ffffff !important;
          border-top: 1px solid #e5e7eb !important;
          color: #374151 !important;
        }

        .ag-theme-alpine-dark .ag-paging-page-summary-panel {
          background-color: #1f2937 !important;
          color: #f3f4f6 !important;
        }

        .ag-theme-alpine .ag-paging-page-summary-panel {
          background-color: #ffffff !important;
          color: #374151 !important;
        }

        .ag-theme-alpine-dark .ag-paging-button {
          background-color: #374151 !important;
          border: 1px solid #4b5563 !important;
          color: #f3f4f6 !important;
        }

        .ag-theme-alpine .ag-paging-button {
          background-color: #ffffff !important;
          border: 1px solid #e5e7eb !important;
          color: #374151 !important;
        }

        .ag-theme-alpine-dark .ag-paging-button:hover {
          background-color: #4b5563 !important;
        }

        .ag-theme-alpine .ag-paging-button:hover {
          background-color: #f9fafb !important;
        }

        .ag-theme-alpine-dark .ag-paging-button.ag-disabled {
          background-color: #1f2937 !important;
          color: #6b7280 !important;
          border-color: #374151 !important;
        }

        .ag-theme-alpine .ag-paging-button.ag-disabled {
          background-color: #ffffff !important;
          color: #6b7280 !important;
          border-color: #e5e7eb !important;
        }

        /* Fix pagination page size selector */
        .ag-theme-alpine-dark .ag-paging-row-summary-panel {
          background-color: #1f2937 !important;
          color: #f3f4f6 !important;
        }

        .ag-theme-alpine .ag-paging-row-summary-panel {
          background-color: #ffffff !important;
          color: #374151 !important;
        }

        /* Page Size text visibility fix */
        .ag-theme-alpine-dark .ag-paging-row-summary-panel .ag-name-value-value {
          color: #f3f4f6 !important;
        }

        .ag-theme-alpine .ag-paging-row-summary-panel .ag-name-value-value {
          color: #374151 !important;
        }

        .ag-theme-alpine-dark .ag-paging-row-summary-panel .ag-name-value {
          color: #f3f4f6 !important;
        }

        .ag-theme-alpine .ag-paging-row-summary-panel .ag-name-value {
          color: #374151 !important;
        }

        /* Fix all pagination text elements */
        .ag-theme-alpine-dark .ag-paging-panel span {
          color: #f3f4f6 !important;
        }

        .ag-theme-alpine .ag-paging-panel span {
          color: #374151 !important;
        }

        .ag-theme-alpine-dark .ag-paging-panel label {
          color: #f3f4f6 !important;
        }

        .ag-theme-alpine .ag-paging-panel label {
          color: #374151 !important;
        }

        .ag-theme-alpine-dark .ag-select {
          background-color: #374151 !important;
          border: 1px solid #4b5563 !important;
          color: #f3f4f6 !important;
        }

        .ag-theme-alpine .ag-select {
          background-color: '#ffffff' !important;
          border: 1px solid #e5e7eb !important;
          color: #374151 !important;
        }

        .ag-theme-alpine-dark .ag-select .ag-picker-field-wrapper {
          background-color: #374151 !important;
          color: #f3f4f6 !important;
        }

        .ag-theme-alpine .ag-select .ag-picker-field-wrapper {
          background-color: #ffffff !important;
          color: #374151 !important;
        }

        .ag-theme-alpine-dark .ag-select .ag-picker-field-display {
          color: #f3f4f6 !important;
        }

        .ag-theme-alpine .ag-select .ag-picker-field-display {
          color: #374151 !important;
        }

        .ag-theme-alpine-dark .ag-list-item {
          background-color: #374151 !important;
          color: #f3f4f6 !important;
        }

        .ag-theme-alpine .ag-list-item {
          background-color: #ffffff !important;
          color: #374151 !important;
        }

        .ag-theme-alpine-dark .ag-list-item:hover {
          background-color: #4b5563 !important;
        }

        .ag-theme-alpine .ag-list-item:hover {
          background-color: #f9fafb !important;
        }

        /* Modal theming */
        .ant-modal-mask {
          background-color: rgba(0, 0, 0, 0.6) !important;
        }

        .ant-modal-content {
          background-color: ${theme === 'dark' ? '#1f2937' : '#ffffff'} !important;
          border-radius: 8px !important;
          box-shadow: ${theme === 'dark' ? '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.2)' : '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'} !important;
        }

        .ant-modal-header {
          background-color: ${theme === 'dark' ? '#1f2937' : '#ffffff'} !important;
          border-bottom: 1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'} !important;
          border-radius: 8px 8px 0 0 !important;
        }

        .ant-modal-title {
          color: ${theme === 'dark' ? '#f9fafb' : '#1f2937'} !important;
        }

        .ant-modal-close {
          color: ${theme === 'dark' ? '#9ca3af' : '#6b7280'} !important;
        }

        .ant-modal-close:hover {
          color: ${theme === 'dark' ? '#f3f4f6' : '#374151'} !important;
        }

        .ant-modal-body {
          background-color: ${theme === 'dark' ? '#1f2937' : '#ffffff'} !important;
          color: ${theme === 'dark' ? '#f3f4f6' : '#1f2937'} !important;
        }

        .ant-modal-footer {
          background-color: ${theme === 'dark' ? '#1f2937' : '#ffffff'} !important;
          border-top: 1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'} !important;
          border-radius: 0 0 8px 8px !important;
        }

        /* Form inputs in modal */
        .ant-form-item-label > label {
          color: ${theme === 'dark' ? '#f9fafb' : '#1f2937'} !important;
        }

        .ant-input {
          background-color: ${theme === 'dark' ? '#374151' : '#ffffff'} !important;
          border-color: ${theme === 'dark' ? '#4b5563' : '#d1d5db'} !important;
          color: ${theme === 'dark' ? '#f9fafb' : '#1f2937'} !important;
        }

        .ant-input:focus,
        .ant-input-focused {
          background-color: ${theme === 'dark' ? '#374151' : '#ffffff'} !important;
          border-color: ${theme === 'dark' ? '#60a5fa' : '#3b82f6'} !important;
          box-shadow: 0 0 0 2px ${theme === 'dark' ? 'rgba(96, 165, 250, 0.2)' : 'rgba(59, 130, 246, 0.2)'} !important;
        }

        .ant-input::placeholder {
          color: ${theme === 'dark' ? '#9ca3af' : '#6b7280'} !important;
        }

        /* Status bar */
        .ag-theme-alpine-dark .ag-status-bar {
          background-color: #1f2937 !important;
          border-top: 1px solid #4b5563 !important;
          color: #f3f4f6 !important;
        }

        .ag-theme-alpine .ag-status-bar {
          background-color: #ffffff !important;
          border-top: 1px solid #e5e7eb !important;
          color: #374151 !important;
        }

        .ag-theme-alpine-dark .ag-status-name-value {
          color: #f3f4f6 !important;
        }

        .ag-theme-alpine .ag-status-name-value {
          color: #374151 !important;
        }

        /* Filter popup styling */
        .ag-theme-alpine-dark .ag-popup {
          background-color: #1f2937 !important;
          border: 1px solid #4b5563 !important;
          color: #f3f4f6 !important;
        }

        .ag-theme-alpine .ag-popup {
          background-color: #ffffff !important;
          border: 1px solid #e5e7eb !important;
          color: #1f2937 !important;
        }

        .ag-theme-alpine-dark .ag-filter {
          background: #1f2937 !important;
          color: #f3f4f6 !important;
          border: 1px solid '#4b5563' !important;
        }

        .ag-theme-alpine .ag-filter {
          background: #ffffff !important;
          color: #1f2937 !important;
          border: 1px solid #e5e7eb !important;
        }

        .ag-theme-alpine-dark .ag-filter input {
          background: #374151 !important;
          color: #f3f4f6 !important;
          border: 1px solid #4b5563 !important;
        }

        .ag-theme-alpine .ag-filter input {
          background: #ffffff !important;
          color: #1f2937 !important;
          border: 1px solid #e5e7eb !important;
        }

        .ag-theme-alpine-dark .ag-filter select {
          background: #374151 !important;
          color: #f3f4f6 !important;
          border: 1px solid #4b5563 !important;
        }

        .ag-theme-alpine .ag-filter select {
          background: #ffffff !important;
          color: #1f2937 !important;
          border: 1px solid #e5e7eb !important;
        }

        /* Pinned columns */
        .ag-theme-alpine-dark .ag-pinned-right-header,
        .ag-theme-alpine-dark .ag-pinned-right-cols-container {
          border-left: 2px solid #4b5563 !important;
          background-color: #1f2937 !important;
        }

        .ag-theme-alpine .ag-pinned-right-header,
        .ag-theme-alpine .ag-pinned-right-cols-container {
          border-left: 2px solid #e5e7eb !important;
          background-color: #ffffff !important;
        }

        /* Header text styling */
        .ag-header-cell-text {
          font-weight: 600 !important;
          font-size: 12px !important;
          letter-spacing: 0.5px !important;
          text-transform: uppercase;
        }

        /* Cell content alignment */
        .ag-cell {
          display: flex !important;
          align-items: center !important;
          padding: 0 12px !important;
        }

        /* Actions column styling */
        .actions-cell {
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 8px;
        }

        /* Loading overlay */
        .ag-theme-alpine-dark .ag-overlay-loading-wrapper {
          background-color: #1f2937 !important;
          color: #f3f4f6 !important;
        }

        .ag-theme-alpine .ag-overlay-loading-wrapper {
          background-color: #ffffff !important;
          color: #1f2937 !important;
        }

        /* No rows overlay */
        .ag-theme-alpine-dark .ag-overlay-no-rows-wrapper {
          background-color: #1f2937 !important;
          color: #f3f4f6 !important;
        }

        .ag-theme-alpine .ag-overlay-no-rows-wrapper {
          background-color: #ffffff !important;
          color: #1f2937 !important;
        }
      `}</style>
      
      <Card 
        bordered={false}
        title={
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={4} style={{ 
                margin: 0, 
                color: theme === 'dark' ? '#f9fafb' : '#1d1d1d',
                transition: 'color 0.3s ease'
              }}>
                Department Management
              </Title>
              <Text type="secondary" style={{
                color: theme === 'dark' ? '#9ca3af' : '#6b7280'
              }}>
                Manage all departments in the system
              </Text>
            </Col>
            <Col>
              <Space>
                <Input
                  placeholder="Search departments..."
                  prefix={<SearchOutlined style={{
                    color: theme === 'dark' ? '#9ca3af' : '#6b7280'
                  }} />}
                  allowClear
                  onChange={(e) => handleSearch(e.target.value)}
                  style={{ 
                    width: 280,
                    backgroundColor: theme === 'dark' ? '#374151' : '#ffffff',
                    borderColor: theme === 'dark' ? '#4b5563' : '#d1d5db',
                    color: theme === 'dark' ? '#f9fafb' : '#1f2937'
                  }}
                  size="large"
                />
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => setIsModalVisible(true)}
                  size="large"
                  style={{ 
                    backgroundColor: '#13c2c2',
                    borderColor: '#13c2c2',
                    fontWeight: 500
                  }}
                >
                  Add Department
                </Button>
                <Upload beforeUpload={handleExcelImport} showUploadList={false} accept=".xlsx,.xls">
                  <Button
                    icon={<UploadOutlined />}
                    size="large"
                    style={{
                      backgroundColor: "#722ed1",
                      borderColor: "#722ed1",
                      fontWeight: 500,
                      color: "#fff"
                    }}
                  >
                    Import Excel
                  </Button>
                </Upload>

              </Space>
            </Col>
          </Row>
        }
        headStyle={{ 
          borderBottom: `1px solid ${theme === 'dark' ? '#374151' : '#f0f0f0'}`,
          backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
          padding: "16px 24px",
          transition: 'background-color 0.3s ease, border-color 0.3s ease'
         }}
        bodyStyle={{ 
          padding: '16px 0 0 0',
          backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
          transition: 'background-color 0.3s ease'
        }}
        style={{
          borderRadius: 8,
          boxShadow: theme === 'dark' 
            ? "0 2px 8px rgba(0,0,0,0.3)" 
            : "0 2px 8px rgba(0,0,0,0.08)",
          overflow: "hidden",
          backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
          transition: 'background-color 0.3s ease, box-shadow 0.3s ease'
        }}
      >
        <div 
          className={getGridThemeClass()}
          style={{ 
            height: 'calc(100vh - 220px)', 
            width: '100%',
            borderRadius: 8,
            boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)'
          }}
        >
          <AgGridReact
            ref={gridRef}
            rowData={filteredDepartments}
            columnDefs={columnDefs}
            pagination={true}
            paginationPageSize={20}
            loading={loading}
            animateRows={true}
            suppressCellFocus={true}
            popupParent={typeof document !== "undefined" ? document.body : undefined}
            defaultColDef={defaultColDef}
            overlayLoadingTemplate={
              '<span class="ag-overlay-loading-center">Loading departments...</span>'
            }
            overlayNoRowsTemplate={
              '<span class="ag-overlay-no-rows-center">No departments found</span>'
            }
            getRowHeight={() => 48}
            suppressRowHoverHighlight={false}
            suppressCellSelection={true}
            // Force grid refresh on theme change
            key={theme}
          />
        </div>
      </Card>

      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {editingId ? (
              <>
                <EditOutlined style={{ color: '#1890ff', fontSize: 20, marginRight: 8 }} />
                <span style={{ 
                  fontSize: 18, 
                  fontWeight: 500,
                  color: theme === 'dark' ? '#f9fafb' : '#1f2937'
                }}>Edit Department</span>
              </>
            ) : (
              <>
                <PlusOutlined style={{ color: '#13c2c2', fontSize: 20, marginRight: 8 }} />
                <span style={{ 
                  fontSize: 18, 
                  fontWeight: 500,
                  color: theme === 'dark' ? '#f9fafb' : '#1f2937'
                }}>Create New Department</span>
              </>
            )}
          </div>
        }
        open={isModalVisible}
        onOk={handleSubmit}
        onCancel={handleCancel}
        confirmLoading={loading}
        width={600}
        centered
        maskClosable={false}
        className={`department-modal ${theme === 'dark' ? 'dark-modal' : 'light-modal'}`}
        footer={[
          <Button 
            key="back" 
            onClick={handleCancel}
            size="large"
            style={{ 
              padding: '0 24px',
              backgroundColor: theme === 'dark' ? '#374151' : '#ffffff',
              borderColor: theme === 'dark' ? '#4b5563' : '#d1d5db',
              color: theme === 'dark' ? '#f9fafb' : '#1f2937'
            }}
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
              padding: '0 24px',
              backgroundColor: editingId ? '#1890ff' : '#13c2c2',
              borderColor: editingId ? '#1890ff' : '#13c2c2'
            }}
          >
            {editingId ? 'Update Department' : 'Create Department'}
          </Button>,
        ]}
      >
        <Form 
          form={form} 
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="Name"
            label={<span style={{ 
              fontWeight: 500,
              color: theme === 'dark' ? '#f9fafb' : '#1f2937'
            }}>Department Name</span>}
            rules={[{ required: true, message: 'Please input department name!' }]}
          >
            <Input 
              placeholder="e.g. Engineering" 
              style={{ 
                borderRadius: 4,
                backgroundColor: theme === 'dark' ? '#374151' : '#ffffff',
                borderColor: theme === 'dark' ? '#4b5563' : '#d1d5db',
                color: theme === 'dark' ? '#f9fafb' : '#1f2937'
              }}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default DepartmentManagement;