// import React, { useState, useEffect } from "react";
// import { Button, Table, message, Card, Typography, Space } from "antd";
// import { PlusOutlined } from "@ant-design/icons";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";

// const { Title, Text } = Typography;

// const WorkOrderToSupplierPage = () => {
//   const [workOrders, setWorkOrders] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const navigate = useNavigate();

//   const fetchWorkOrders = async () => {
//     setLoading(true);
//     try {
//       const response = await axios.get("http://localhost:8090/api/workordertosupplier/all");
//       if (response.data.success) {
//         setWorkOrders(response.data.data || []);
//       } else {
//         message.error(response.data.message || "Failed to load work orders");
//       }
//     } catch (error) {
//       console.error("Error fetching work orders:", error);
//       message.error("Failed to load work orders. Please check your connection.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchWorkOrders();
//   }, []);

//   const columns = [
//     {
//       title: "Work Order No",
//       dataIndex: "WorkOrderNo",
//       key: "WorkOrderNo",
//       render: (text) => <strong>{text}</strong>,
//     },
//     {
//       title: "PO Reference",
//       dataIndex: "POId",
//       key: "POId",
//       render: (text, record) => text || record.POTSID || "N/A",
//     },
//     {
//       title: "Supplier",
//       dataIndex: "Supplier",
//       key: "Supplier",
//       render: (supplier, record) => {
//         if (supplier && supplier.SupplierName) return supplier.SupplierName;
//         if (record.SupplierName) return record.SupplierName;
//         return record.SupplierId ? `Supplier ${record.SupplierId}` : "N/A";
//       },
//     },
//     {
//       title: "Priority",
//       dataIndex: "Priority",
//       key: "Priority",
//       render: (priority) => {
//         let priorityText = "Low";
//         let color = "blue";
        
//         if (priority === 1) {
//           priorityText = "High";
//           color = "red";
//         } else if (priority === 2) {
//           priorityText = "Medium";
//           color = "orange";
//         }
        
//         return <span style={{ color, fontWeight: "bold" }}>{priorityText} (P{priority})</span>;
//       },
//     },
//     {
//       title: "Status",
//       dataIndex: "Status",
//       key: "Status",
//       render: (status) => {
//         let color = "blue";
//         if (status === "Completed") color = "green";
//         else if (status === "Inactive") color = "orange";
        
//         return <span style={{ color, fontWeight: "bold" }}>{status}</span>;
//       },
//     },
//     {
//       title: "Created By",
//       dataIndex: "CreatedBy",
//       key: "CreatedBy",
//     },
//     {
//       title: "Created At",
//       dataIndex: "CreatedAt",
//       key: "CreatedAt",
//       render: (date) => date ? new Date(date).toLocaleDateString() : "-",
//     },
//     {
//       title: "Grand Total",
//       dataIndex: "GrandTotal",
//       key: "GrandTotal",
//       render: (amount) => amount ? `₹${parseFloat(amount).toLocaleString('en-IN')}` : "-",
//     },
//     {
//       title: "Actions",
//       key: "actions",
//       render: (_, record) => (
//         <Space>
//           <Button 
//             type="primary" 
//             size="small"
//             onClick={() => navigate("/WorkOrder-to-supplier/add-edit", { 
//               state: { workOrderData: record } 
//             })}
//           >
//             View Details
//           </Button>
//           <Button 
//             type="default" 
//             size="small"
//             onClick={() => {
//               // Handle PDF generation here
//               console.log("Generate PDF for:", record.WorkOrderNo);
//             }}
//           >
//             Download PDF
//           </Button>
//         </Space>
//       ),
//     },
//   ];

//   return (
//     <div style={{ padding: "24px" }}>
//       <Card>
//         <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
//           <div>
//             <Title level={4} style={{ margin: 0 }}>Work Orders To Supplier</Title>
//             <Text type="secondary">Manage all supplier work orders</Text>
//           </div>
//           <Button 
//             type="primary" 
//             icon={<PlusOutlined />} 
//             onClick={() => navigate("/WorkOrder-to-supplier/add-edit")}
//           >
//             Create New Work Order
//           </Button>
//         </div>

//         <Table
//           dataSource={workOrders}
//           columns={columns}
//           rowKey="WorkOrderNo"
//           loading={loading}
//           pagination={{ pageSize: 10 }}
//           scroll={{ x: 1000 }}
//         />
//       </Card>
//     </div>
//   );
// };

// export default WorkOrderToSupplierPage;




import React, { useState, useEffect } from "react";
import { Button, Table, message, Card, Typography, Space, Tag } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";

const { Title, Text } = Typography;
const API_URL = "http://localhost:8090/api/workordertosupplier";

const WorkOrderToSupplierPage = () => {
  const [workOrders, setWorkOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchWorkOrders = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/all`);
      setWorkOrders(response.data.data || []);
    } catch (error) {
      console.error("Error fetching work orders:", error);
      message.error("Failed to load work orders. Please check your connection or the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkOrders();
  }, []);

  const columns = [
    {
      title: "WO Number",
      dataIndex: "WorkOrderNo",
      key: "WorkOrderNo",
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: "PO Reference",
      dataIndex: "PoId",
      key: "PoId",
    },
    {
      title: "Supplier",
      dataIndex: ["Supplier", "SupplierName"], // Antd can access nested data directly
      key: "SupplierName",
      render: (text, record) => text || `Supplier ID: ${record.SupplierId}`,
    },
    {
      title: "Priority",
      dataIndex: "Priority",
      key: "Priority",
      render: (priority) => {
        const priorityMap = { 1: { text: "High", color: "red" }, 2: { text: "Medium", color: "orange" }, 3: { text: "Low", color: "blue" }};
        const p = priorityMap[priority] || { text: 'N/A', color: 'default'};
        return <Tag color={p.color}>{`${p.text} (P${priority})`}</Tag>;
      },
    },
    {
      title: "Status",
      dataIndex: "Status",
      key: "Status",
      render: (status) => {
        const color = { Completed: "green", Inactive: "orange", Active: "blue" }[status] || "default";
        return <Tag color={color}>{status}</Tag>;
      },
    },
    {
      title: "Created At",
      dataIndex: "CreatedAt",
      key: "CreatedAt",
      render: (date) => dayjs(date).format('DD-MMM-YYYY'),
    },
    {
      title: "Grand Total",
      dataIndex: "GrandTotal",
      key: "GrandTotal",
      render: (amount) => amount ? `₹${parseFloat(amount).toLocaleString('en-IN')}` : "-",
    },
    {
      title: "Actions",
      key: "actions",
      fixed: 'right',
      width: 150,
      render: (_, record) => (
        <Space>
          <Button 
            type="primary" 
            size="small"
            onClick={() => navigate("/WorkOrder-to-supplier/add-edit", { 
              state: { workOrderData: record } 
            })}
          >
            View Details
          </Button>
          <Button 
            type="default" 
            size="small"
            onClick={() => message.info("PDF generation coming soon!")}
          >
            Download PDF
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: "24px" }}>
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <div>
            <Title level={4} style={{ margin: 0 }}>Work Orders To Supplier</Title>
            <Text type="secondary">A centralized view of all supplier work orders</Text>
          </div>
          <Button 
            type="primary" 
            icon={<PlusOutlined />} 
            onClick={() => navigate("/WorkOrder-to-supplier/add-edit")}
          >
            Create New Work Order
          </Button>
        </div>

        <Table
          dataSource={workOrders}
          columns={columns}
          rowKey="WorkOrderNo"
          loading={loading}
          pagination={{ pageSize: 10, showSizeChanger: true }}
          scroll={{ x: 1200 }}
        />
      </Card>
    </div>
  );
};

export default WorkOrderToSupplierPage;
