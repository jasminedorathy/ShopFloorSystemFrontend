
import React, { useState, useEffect } from "react";
import {
  Card, Row, Col, Form, Input, Select, DatePicker, Button, Tabs, Typography, Space, message
} from "antd";
import {
  UserOutlined, FileTextOutlined, DollarOutlined, EditOutlined,
  MailOutlined, PaperClipOutlined, FileDoneOutlined, CheckSquareOutlined
} from "@ant-design/icons";
import axios from "axios";
import dayjs from "dayjs";
import { useNavigate, useLocation } from "react-router-dom";

const { Option } = Select;
const { TextArea } = Input;
const { Title, Text } = Typography;

const API = "http://localhost:8090";

const EditWorkOrderToSupplier = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [masterDataLoaded, setMasterDataLoaded] = useState(false);
  const [selectedPO, setSelectedPO] = useState(null);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [activeTab, setActiveTab] = useState("comments");
  const [workOrderNo, setWorkOrderNo] = useState("");
  const [initialDataLoaded, setInitialDataLoaded] = useState(false);


  
  // Fetch master data on mount
  useEffect(() => {
    const fetchMasterData = async () => {
      try {
        const [poRes, supplierRes] = await Promise.all([
          axios.get(`${API}/purchaseorders/`),
          axios.get(`${API}/supplier/all`),
        ]);
        setPurchaseOrders(poRes.data.data || []);
        setSuppliers(supplierRes.data.data || []);
        setMasterDataLoaded(true);
      } catch {
        message.error("Failed to fetch master data");
      }
    };
    fetchMasterData();
  }, []);

  // Initialize form values after master data and navigation state available
  useEffect(() => {
    if (location.state?.workOrderData && masterDataLoaded && !initialDataLoaded) {
      const data = location.state.workOrderData;
      setWorkOrderNo(data.WorkOrderNo);
      setSelectedPO(purchaseOrders.find(po => po.PurchaseOrderNo === data.PoId) || null);
      setSelectedSupplier(suppliers.find(sp => sp.SupplierId === data.SupplierId) || null);
      form.setFieldsValue({
        ...data,
        PoId: data.PoId,
        SupplierId: data.SupplierId,
        StartDate: data.StartDate ? dayjs(data.StartDate) : null,
        EndDate: data.EndDate ? dayjs(data.EndDate) : null,
      });
      setInitialDataLoaded(true);
    }
  }, [location.state, purchaseOrders, suppliers, masterDataLoaded, initialDataLoaded, form]);

  const onPoSelect = (purchaseOrderNo) => {
    const selected = purchaseOrders.find(po => po.PurchaseOrderNo === purchaseOrderNo);
    setSelectedPO(selected);
    if (selected && selected.SupplierId) {
      const supp = suppliers.find(sp => sp.SupplierId === selected.SupplierId);
      setSelectedSupplier(supp);
      form.setFieldsValue({ SupplierId: selected.SupplierId });
    } else {
      setSelectedSupplier(null);
      form.setFieldsValue({ SupplierId: null });
    }
  };

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const payload = {
        ...values,
        WorkOrderNo: workOrderNo,
        StartDate: values.StartDate ? values.StartDate.format("YYYY-MM-DD") : null,
        EndDate: values.EndDate ? values.EndDate.format("YYYY-MM-DD") : null,
      };
      await axios.put(`${API}/workordertosupplier/${workOrderNo}`, payload);
      message.success("WorkOrderToSupplier updated successfully");
      navigate("/WorkOrder-to-supplier/overview");
    } catch (error) {
      message.error(error.response?.data?.message || "Failed to update work order");
    } finally {
      setLoading(false);
    }
  };

  const tabItems = [
    { key: "comments", label: <EditOutlined />, children: <Form.Item name="Comments" label="Comments"><TextArea rows={3} /></Form.Item> },
    { key: "attachments", label: <PaperClipOutlined />, children: <Form.Item name="Attachments" label="Attachments"><Input /></Form.Item> },
    { key: "email", label: <MailOutlined />, children: <Form.Item name="EmailRecipients" label="Email Recipients"><Input /></Form.Item> },
    { key: "signature", label: <CheckSquareOutlined />, children: <Form.Item name="Signature" label="Signature"><Input /></Form.Item> },
    { key: "terms", label: <FileDoneOutlined />, children: <Form.Item name="TermsAndConditions" label="Terms and Conditions"><TextArea rows={3} /></Form.Item> },
  ];

  return (
    <div style={{ padding: 24, background: "#f5f6fb", minHeight: "100vh" }}>
      <Title level={3} style={{ marginBottom: 24 }}>
        Edit Work Order To Supplier: <Text code>{workOrderNo}</Text>
      </Title>
      <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ Priority: 3, Status: "Active" }}>
        <Row gutter={24}>
          <Col span={8}>
            <Card title="Supplier Details" bordered>
              {selectedSupplier ? (
                <>
                  <b style={{ color: "#162c53ff" }}>{selectedSupplier.SupplierName}</b><br />
                  <Text>{selectedSupplier.SupplierCompanyName}</Text><br />
                  <Text>{selectedSupplier.Email || "No email"}</Text><br />
                  <Text>{selectedSupplier.ContactNumber}</Text><br />
                  <Text>{selectedSupplier.SupplierLocation}</Text>
                </>
              ) : (
                <Text type="secondary">Select a PO to see supplier details</Text>
              )}
            </Card>
          </Col>
          <Col span={16}>
            <Card title="Work Order Details" bordered>
              <Form.Item label="Work Order No" name="WorkOrderNo" rules={[{ required: true }]}>
                <Input prefix={<FileTextOutlined />} disabled />
              </Form.Item>
              <Form.Item label="Purchase Order No" name="PoId" rules={[{ required: true }]}>
                <Select
                  showSearch
                  placeholder="Select Purchase Order"
                  optionFilterProp="children"
                  onChange={onPoSelect}
                  filterOption={(input, option) =>
                    (option?.children ?? "").toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {purchaseOrders.map(po => (
                    <Option key={po.PurchaseOrderNo} value={po.PurchaseOrderNo}>
                      {po.PurchaseOrderNo} - {po.Supplier?.SupplierName || po.SupplierId}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item label="Supplier" name="SupplierId" rules={[{ required: true }]}>
                <Select disabled>
                  {selectedSupplier ? (
                    <Option value={selectedSupplier.SupplierId}>
                      {selectedSupplier.SupplierName}
                    </Option>
                  ) : null}
                </Select>
              </Form.Item>
              <Form.Item label="Grand Total" name="GrandTotal" rules={[{ required: true }]}>
                <Input prefix={<DollarOutlined />} type="number" step="0.01" />
              </Form.Item>
              <Form.Item label="Tax Amount" name="TaxAmount" rules={[{ required: true }]}>
                <Input prefix={<DollarOutlined />} type="number" step="0.01" />
              </Form.Item>
              <Form.Item label="Priority" name="Priority">
                <Select>
                  <Option value={1}>High (P1)</Option>
                  <Option value={2}>Medium (P2)</Option>
                  <Option value={3}>Low (P3)</Option>
                </Select>
              </Form.Item>
              <Form.Item label="Status" name="Status">
                <Select>
                  <Option value="Active">Active</Option>
                  <Option value="Inactive">Inactive</Option>
                  <Option value="Completed">Completed</Option>
                </Select>
              </Form.Item>
              <Form.Item label="Start Date" name="StartDate">
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item label="End Date" name="EndDate">
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item label="Deal Owner" name="DealOwner" rules={[{ required: true }]}>
                <Input prefix={<UserOutlined />} />
              </Form.Item>
              <Form.Item label="Created By" name="CreatedBy" rules={[{ required: true }]}>
                <Input prefix={<UserOutlined />} />
              </Form.Item>
            </Card>
          </Col>
        </Row>
        <Row>
          <Col span={24}>
            <Card title="Additional Information" bordered>
              <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} />
            </Card>
          </Col>
        </Row>
        <div style={{ marginTop: 24, textAlign: "right" }}>
          <Button style={{ marginRight: 12 }} onClick={() => navigate("/WorkOrder-to-supplier/overview")}>
            Cancel
          </Button>
          <Button type="primary" loading={loading} htmlType="submit">
            Update Work Order
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default EditWorkOrderToSupplier;



