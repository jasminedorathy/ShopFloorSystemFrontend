
import React, { useState, useEffect } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import {
  Button,
  Modal,
  Form,
  Select,
  Input,
  Space,
  Typography,
  Card,
  Row,
  Col,
  Popconfirm,
  Tooltip,
  Tag,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  UserOutlined,
  CheckSquareOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;
const { Option } = Select;

const APIURL = "http://localhost:8090/workordertosupplier";

const generateWorkOrderNo = () => {
  return "WO-" + Date.now(); // Simple unique ID
};

const WorkOrderSupplierOverview = () => {
  const [workOrders, setWorkOrders] = useState([]);
  const [filteredWorkOrders, setFilteredWorkOrders] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingPO, setLoadingPO] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [employeeId, setEmployeeId] = useState(null);
  const navigate = useNavigate();

  // Fetch current employeeId on mount
  // useEffect(() => {
  //   const fetchCurrentEmployee = async () => {
  //     try {
  //       const emp=localStorage.getItem("user")
  //       console.log("employeeId",emp["employeeId"])
  //       if (emp) {
  //         setEmployeeId(emp);
  //       } else {
  //         toast.error("Failed to get employee info");
  //       }
  //     } catch (err) {
  //       toast.error("Failed to fetch employee info");
  //     }
  //   };
  //   fetchCurrentEmployee();
  // }, []);

  useEffect(() => {
  const empString = localStorage.getItem("user");
  let emp = null;
  try {
    emp = JSON.parse(empString);
  } catch {
    emp = null;
  }
  if (emp && emp.employeeId) {
    setEmployeeId(emp.employeeId); // Set only the employeeId string here
  } else {
    toast.error("Failed to get employee info");
  }
}, []);


  useEffect(() => {
    fetchWorkOrders();
    fetchPurchaseOrders();
  }, []);

  const fetchWorkOrders = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${APIURL}/all`);
      setWorkOrders(res.data.data || []);
      setFilteredWorkOrders(res.data.data || []);
    } catch {
      toast.error("Failed to fetch work orders");
    }
    setLoading(false);
  };

  const fetchPurchaseOrders = async () => {
    setLoadingPO(true);
    try {
      const res = await axios.get("http://localhost:8090/purchaseorders/");
      setPurchaseOrders(res.data.data || []);
    } catch {
      toast.error("Failed to fetch purchase orders");
    }
    setLoadingPO(false);
  };

  const handleSearch = (value) => {
    setSearchText(value);
    if (!value) {
      setFilteredWorkOrders(workOrders);
    } else {
      setFilteredWorkOrders(
        workOrders.filter((wo) =>
          Object.values(wo).some((field) =>
            String(field).toLowerCase().includes(value.toLowerCase())
          )
        )
      );
    }
  };

  const handleDelete = async (woNo) => {
    try {
      await axios.delete(`${APIURL}/${woNo}`);
      toast.success("Work order deleted successfully");
      fetchWorkOrders();
    } catch {
      toast.error("Failed to delete work order");
    }
  };

  // FIX: Pass work order with key "workOrderData" to match edit component expectation
 const handleEdit = (workOrder) => {
  navigate("/WorkOrder-to-supplier/edit", { state: { workOrderData: workOrder } });
};


  const showModal = () => {
    form.resetFields();
    setIsModalVisible(true);
    fetchPurchaseOrders();
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  const handleCreate = async () => {
    try {
      const values = await form.validateFields();

      const selectedPO = purchaseOrders.find(po => po.PurchaseOrderNo === values.PoId);
      if (!selectedPO) {
        toast.error("Please select a valid Purchase Order.");
        return;
      }

      if (!employeeId) {
        toast.error("Employee info not loaded.");
        return;
      }

      const workOrderId = generateWorkOrderNo();

      const payload = {
        WorkOrderNo: workOrderId,
        PoId: values.PoId,
        SupplierId: selectedPO.SupplierId,
        CreatedBy: employeeId,
        UpdatedBy: employeeId,
        Status: values.Status || "Active",
        Remarks: values.Remarks || null,
        Priority: values.Priority || 3,
        StartDate: values.StartDate?.format("YYYY-MM-DD") || null,
        EndDate: values.EndDate?.format("YYYY-MM-DD") || null,
      };
      console.log("Sending payload to backend:", payload);

      const response = await axios.post(`${APIURL}/create`, payload);
      if (response.data.success) {
        toast.success("Work order created successfully");
        setIsModalVisible(false);
        fetchWorkOrders();
      } else {
        toast.error(response.data.message || "Failed to create work order");
      }
    } catch (error) {
      toast.error(error.message || "Failed to create work order");
    }
  };

  const columnDefs = [
    { headerName: "Work Order No", field: "WorkOrderNo", width: 150, cellRenderer: params => <b>{params.value}</b> },
    { headerName: "Purchase Order No", field: "PoId", width: 180 },
    { 
      headerName: "Supplier", 
      field: "SupplierId", 
      width: 200,
      cellRenderer: params => params.data.Supplier ? <span>{params.data.Supplier.SupplierName}</span> : <Tag>{params.value}</Tag>,
    },
    { 
      headerName: "Status", 
      field: "Status", 
      width: 120,
      cellRenderer: params => {
        let color = "blue";
        if (params.value === "Completed") color = "green";
        else if (params.value === "Inactive") color = "orange";
        return <Tag color={color}>{params.value}</Tag>;
      }
    },
    {
      headerName: "Priority",
      field: "Priority",
      width: 120,
      cellRenderer: params => {
        let color = "default";
        let text = "Low";
        if (params.value === 1) {
          color = "red";
          text = "High";
        } else if (params.value === 2) {
          color = "orange";
          text = "Medium";
        }
        return <Tag color={color}>{text} (P{params.value})</Tag>;
      }
    },
    {
      headerName: "Created By",
      field: "CreatedBy",
      width: 200,
      cellRenderer: params => (
        <Space><UserOutlined />{params.value}</Space>
      )
    },
    {
      headerName: "Actions",
      width: 180,
      cellRenderer: params => (
        <Space>
          <Tooltip title="Edit Work Order">
            <Button
              icon={<EditOutlined />}
              size="small"
              shape="circle"
              type="primary"
              onClick={() => handleEdit(params.data)}
            />
          </Tooltip>
          <Tooltip title="Delete Work Order">
            <Popconfirm
              title="Are you sure to delete this work order?"
              onConfirm={() => handleDelete(params.data.WorkOrderNo)}
              okText={<CheckSquareOutlined />}
              cancelText={<CloseOutlined />}
            >
              <Button icon={<DeleteOutlined />} size="small" shape="circle" danger />
            </Popconfirm>
          </Tooltip>
        </Space>
      )
    }
  ];

  return (
    <>
      <ToastContainer />
      <Card
        title={
          <Row justify="space-between" align="middle">
             <Col>
               <Title level={4}>Work Orders To Supplier</Title>
               <Text type="secondary">Manage Work Orders for your suppliers</Text>
             </Col>
             <Col>
               <Space>
                 <Input
                   placeholder="Search work orders"
                   prefix={<SearchOutlined />}
                   allowClear
                   onChange={(e) => handleSearch(e.target.value)}
                   value={searchText}
                   style={{ width: 300 }}
                 />
                 <Button
                   type="primary"
                   icon={<PlusOutlined />}
                   onClick={showModal}
                 >
                   Create New WorkOrder
                 </Button>
               </Space>
             </Col>
           </Row>
         }
       >
       <div
         className="ag-theme-alpine"
         style={{ width: "100%", height: 600, marginTop: 16 }}
       >
         <AgGridReact
           rowData={filteredWorkOrders}
           columnDefs={columnDefs}
           pagination={true}
           paginationPageSize={20}
           defaultColDef={{
             resizable: true,
             sortable: true,
             filter: true,
             flex: 1,
             minWidth: 100,
           }}
           loading={loading}
         />
       </div>
     </Card>

     <Modal
       title="Create New WorkOrder"
       visible={isModalVisible}
       onCancel={handleCancel}
       onOk={handleCreate}
       okText="Create"
     >
       <Form form={form} layout="vertical" name="workorder_create_form">
         <Form.Item
           label="Purchase Order No"
           name="PoId"
           rules={[{ required: true, message: "Please select a purchase order" }]}
         >
           <Select
             placeholder="Select Purchase Order"
             loading={loadingPO}
             showSearch
             optionFilterProp="children"
             filterOption={(input, option) =>
               (option?.children ?? "").toLowerCase().indexOf(input.toLowerCase()) >= 0
             }
           >
             {purchaseOrders.map(po => (
               <Option key={po.PurchaseOrderNo} value={po.PurchaseOrderNo}>
                 {po.PurchaseOrderNo} - {po.SupplierId ? `Supplier ${po.SupplierId}` : "No Supplier"}
               </Option>
             ))}
           </Select>
         </Form.Item>
       </Form>
     </Modal>
    </>
  );
};

export default WorkOrderSupplierOverview;
