import React, { useState, useEffect } from "react";
import { Card, Form, Select, Input, Button, Typography, Row, Col, Space, DatePicker } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

const { Option } = Select;
const { Title } = Typography;
const { TextArea } = Input;
const API = "http://localhost:8090";

const NewWorkOrderToSupplier = () => {
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [employeeId, setEmployeeId] = useState(null);
  const [loadingPO, setLoadingPO] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  // Fetch purchase orders on mount
  useEffect(() => {
    const fetchPurchaseOrders = async () => {
      setLoadingPO(true);
      try {
        const response = await axios.get(`${API}/purchaseorders/`);
        setPurchaseOrders(response.data.data || []);
      } catch (err) {
        toast.error("Failed to fetch purchase orders");
      } finally {
        setLoadingPO(false);
      }
    };
    fetchPurchaseOrders();
  }, []);

  // Fetch current employee Id on mount
  useEffect(() => {
    const fetchCurrentEmployee = async () => {
      try {
        const response = await axios.get(`${API}/employees/current`);
        if (response.data && response.data.EmployeesId) {
          setEmployeeId(response.data.EmployeesId);
        } else {
          toast.error("Failed to get employee info");
        }
      } catch (err) {
        toast.error("Failed to fetch employee info");
      }
    };
    fetchCurrentEmployee();
  }, []);

  const onFinish = async (values) => {
    if (!employeeId) {
      toast.error("Employee info not loaded. Cannot submit.");
      return;
    }

    const poSelected = purchaseOrders.find(po => po.PurchaseOrderNo === values.PoId);
    if (!poSelected) {
      toast.error("Please select a valid Purchase Order");
      return;
    }

    setLoadingSubmit(true);

    const payload = {
      PoId: poSelected.PurchaseOrderNo,
      SupplierId: poSelected.SupplierId,
      CreatedBy: employeeId,
      UpdatedBy: employeeId,
      Status: values.Status || "Active",
      Priority: values.Priority || 1,
      GrandTotal: parseFloat(values.GrandTotal) || 0,
      TaxAmount: parseFloat(values.TaxAmount) || 0,
      DealOwner: values.DealOwner || "",
      Comments: values.Comments || "",
      Attachments: values.Attachments || null,
      EmailRecipients: values.EmailRecipients || null,
      Signature: values.Signature || null,
      TermsAndConditions: values.TermsAndConditions || null,
      StartDate: values.StartDate ? values.StartDate.toISOString() : null,
      EndDate: values.EndDate ? values.EndDate.toISOString() : null,
    };

    console.log("Sending payload to backend:", payload);

    try {
      const response = await axios.post(`${API}/workordertosupplier/create`, payload);
      if (response.data.success) {
        toast.success("Work order created successfully!");
        navigate("/WorkOrder-to-supplier/overview");
      } else {
        toast.error(response.data.message || "Failed to create work order");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create work order");
    } finally {
      setLoadingSubmit(false);
    }
  };

  return (
    <div style={{ padding: 24, background: "#f5f6fb", minHeight: "100vh" }}>
      <ToastContainer />
      <Title level={3}>Create New Work Order To Supplier</Title>
      <Card>
        <Form 
          form={form} 
          layout="vertical" 
          onFinish={onFinish}
          initialValues={{
            Status: "Active",
            Priority: 3,
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="PoId"
                label="Purchase Order"
                rules={[{ required: true, message: "Please select a purchase order" }]}
              >
                <Select
                  showSearch
                  placeholder="Select a Purchase Order"
                  loading={loadingPO}
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    String(option?.children).toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {purchaseOrders.map((po) => (
                    <Option key={po.PurchaseOrderNo} value={po.PurchaseOrderNo}>
                      {po.PurchaseOrderNo} - {po.SupplierId ? `Supplier ${po.SupplierId}` : "No Supplier"}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Grand Total" name="GrandTotal" rules={[{ required: true }]}>
                <Input type="number" step="0.01" placeholder="Enter Grand Total" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Tax Amount" name="TaxAmount" rules={[{ required: true }]}>
                <Input type="number" step="0.01" placeholder="Enter Tax Amount" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Deal Owner" name="DealOwner">
                <Input placeholder="Enter Deal Owner" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item label="Comments" name="Comments">
            <TextArea rows={3} placeholder="Comments" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Attachments" name="Attachments">
                <Input placeholder="Attachment Info" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Email Recipients" name="EmailRecipients">
                <Input placeholder="Email Recipients" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Signature" name="Signature">
                <Input placeholder="Signature" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Terms And Conditions" name="TermsAndConditions">
                <TextArea rows={3} placeholder="Terms and Conditions" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Start Date" name="StartDate">
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="End Date" name="EndDate">
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Priority" name="Priority">
                <Select>
                  <Option value={1}>High (P1)</Option>
                  <Option value={2}>Medium (P2)</Option>
                  <Option value={3}>Low (P3)</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Status" name="Status">
                <Select>
                  <Option value="Active">Active</Option>
                  <Option value="Inactive">Inactive</Option>
                  <Option value="Completed">Completed</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loadingSubmit} icon={<PlusOutlined />}>
                Create Work Order
              </Button>
              <Button onClick={() => navigate("/WorkOrder-to-supplier/overview")}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default NewWorkOrderToSupplier;
