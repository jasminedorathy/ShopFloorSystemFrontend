// NewQuotation.jsx (Rewritten to match backend model, adjusted save logic for Quotation and Items without separate Tax table, added default ProductId=1 since required, removed DealStatus)
import EditCard from "../../Components/Common/EditCard";
import { Files, Users, Truck, MapPin, Download } from "lucide-react";
import Table from "../../Components/Common/DynamicTable";
import axios from "axios";
import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import jsPDF from "jspdf";
import Card from "../../Components/Common/Card";
import TabButton from "../../Components/Common/TabButton";
import PDFTemplate from "../../Components/Quotations/PdfTemplate";
import { useAuth } from "../../Auth/AuthforJWT";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
const html2canvas = require("html2canvas");

// Customer List Component for the modal
const CustomerList = ({ customers, onSelectCustomer }) => {
  return (
    <div style={{ maxHeight: "300px", overflowY: "auto" }}>
      {customers.length > 0 ? (
        customers.map((customer) => (
          <div
            key={customer.CustomerId}
            style={{
              padding: "12px",
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              marginBottom: "8px",
              cursor: "pointer",
              transition: "background-color 0.2s",
            }}
            onClick={() => onSelectCustomer(customer)}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = "#f5f5f5";
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = "white";
            }}
          >
            <div style={{ fontWeight: "bold", marginBottom: "4px" }}>
              {customer.CustomerName}
            </div>
            <div
              style={{ fontSize: "14px", color: "#666", marginBottom: "2px" }}
            >
              {customer.Email && customer.Email !== ""
                ? customer.Email
                : "Email not provided"}
            </div>
            <div style={{ fontSize: "14px", color: "#666" }}>
              {customer.ContactNumber} • {customer.CustomerLocation}
            </div>
          </div>
        ))
      ) : (
        <div style={{ textAlign: "center", padding: "20px", color: "#666" }}>
          No customers found
        </div>
      )}
    </div>
  );
};

// Supplier List Component for the modal
const SupplierList = ({ suppliers, onSelectSupplier }) => {
  return (
    <div style={{ maxHeight: "300px", overflowY: "auto" }}>
      {suppliers.length > 0 ? (
        suppliers.map((supplier) => (
          <div
            key={supplier.SupplierId}
            style={{
              padding: "12px",
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              marginBottom: "8px",
              cursor: "pointer",
              transition: "background-color 0.2s",
            }}
            onClick={() => onSelectSupplier(supplier)}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = "#f5f5f5";
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = "white";
            }}
          >
            <div style={{ fontWeight: "bold", marginBottom: "4px" }}>
              {supplier.SupplierName}
            </div>
            <div
              style={{ fontSize: "14px", color: "#666", marginBottom: "2px" }}
            >
              {supplier.SupplierCompanyName && (
                <span style={{ fontStyle: "italic" }}>
                  {supplier.SupplierCompanyName}
                </span>
              )}
            </div>
            <div
              style={{ fontSize: "14px", color: "#666", marginBottom: "2px" }}
            >
              {supplier.Email && supplier.Email !== ""
                ? supplier.Email
                : "Email not provided"}
            </div>
            <div style={{ fontSize: "14px", color: "#666" }}>
              {supplier.ContactNumber} • {supplier.SupplierLocation}
            </div>
          </div>
        ))
      ) : (
        <div style={{ textAlign: "center", padding: "20px", color: "#666" }}>
          No suppliers found
        </div>
      )}
    </div>
  );
};

const NewQuotation = () => {
  const api = "http://localhost:8090";
  const location = useLocation();
  const { user } = useAuth(); // Get authenticated user
  const nav = useNavigate();

  // Toast helper function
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
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [isCustomerModalVisible, setIsCustomerModalVisible] = useState(false);
  const [isSupplierModalVisible, setIsSupplierModalVisible] = useState(false);
  const [attachmentsIsVisible, setAttachmentVisiblity] = useState(true);
  const [commentsIsVisible, setCommentsVisibility] = useState(true);
  const [signatureIsVisible, setSignatureVisibility] = useState(true);
  const [termsIsVisible, setTermsVisibility] = useState(true);
  const [tableData, setTableData] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isPDFModalVisible, setIsPDFModalVisible] = useState(false);
  const [quotationId, setQuotationId] = useState("");
  const [quotationDate, setQuotationDate] = useState("");
  // Additional form fields for quotation
  const [comments, setComments] = useState("");
  const [emailRecipients, setEmailRecipients] = useState("");
  const [attachments, setAttachments] = useState("");
  const [signature, setSignature] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");

  // Function to calculate total before tax from table data
  const calculateTotalBeforeTax = () => {
    return tableData
      .reduce((total, row) => {
        const qty = parseFloat(row.qty) || 0;
        const price = parseFloat(row.price) || 0;
        return total + qty * price;
      }, 0)
      .toFixed(2);
  };

  // Function to calculate total tax from table data (CGST + SGST)
  const calculateTotalTax = () => {
    return tableData
      .reduce((totalTax, row) => {
        const qty = parseFloat(row.qty) || 0;
        const price = parseFloat(row.price) || 0;
        const cgst = parseFloat((row.cgst || "").replace("%", "")) || 0;
        const sgst = parseFloat((row.sgst || "").replace("%", "")) || 0;
        const rowTotal = qty * price;
        const rowTax = (rowTotal * (cgst + sgst)) / 100;
        return totalTax + rowTax;
      }, 0)
      .toFixed(2);
  };

  // Function to calculate total after tax
  const calculateTotalAfterTax = () => {
    const beforeTax = parseFloat(calculateTotalBeforeTax());
    const tax = parseFloat(calculateTotalTax());
    return (beforeTax + tax).toFixed(2);
  };

  // Function to save quotation and items to database
  const saveQuotationToDatabase = async () => {
    try {
      setIsSaving(true);

      // Validation checks
      if (!selectedCustomer) {
        showToast(
          "Please select a customer before saving the quotation.",
          "error"
        );
        setIsSaving(false);
        return;
      }

      if (!selectedSupplier) {
        showToast(
          "Please select a supplier before saving the quotation.",
          "error"
        );
        setIsSaving(false);
        return;
      }

      if (!quotationId.trim()) {
        showToast("Please enter a quotation ID.", "error");
        setIsSaving(false);
        return;
      }

      if (!quotationDate) {
        showToast("Please select a quotation date.", "error");
        setIsSaving(false);
        return;
      }

      if (!selectedEnquiry) {
        showToast("Please select an enquiry reference.", "error");
        setIsSaving(false);
        return;
      }

      // Filter valid table data
      const validItems = tableData.filter(
        (row) => row.itemName && row.qty && row.price
      );

      if (validItems.length === 0) {
        showToast(
          "Please add at least one item with name, quantity, and price.",
          "error"
        );
        setIsSaving(false);
        return;
      }

      // Calculate totals
      const grandTotal = parseFloat(calculateTotalAfterTax());
      const taxAmount = parseFloat(calculateTotalTax());

      // Debug logs
      console.log("Selected customer:", selectedCustomer);
      console.log("Selected supplier:", selectedSupplier);
      console.log("Selected enquiry:", selectedEnquiry);
      console.log("User:", user);

      // Prepare quotation data according to database schema (Added default ProductId=1 since required in model)
      const quotationData = {
        QId: quotationId.trim(),
        ProductId: 1, // Default ProductId since not in UI, adjust if needed
        CustomerId: selectedCustomer.CustomerId,
        SupplierId: selectedSupplier.SupplierId,
        EnquiryId: selectedEnquiry.EnquiryNumber,
        Comments: comments || null,
        Attachments: attachments || null,
        EmailRecipient: emailRecipients || null,
        Signature: signature || null,
        TermsAndConditions: "Default terms and conditions", // You can make this dynamic
        GrandTotal: grandTotal,
        TaxAmount: taxAmount,
        OrderConfirmation: "Pending",
        DealOwner: user?.employeeId || 1, // Use logged-in user or default to 1
        CreatedBy: user?.employeeId || 1, // Use logged-in user or default to 1
        ShippingAddress: shippingAddress || null,
      };

      console.log("Creating quotation:", quotationData, user);

      // Step 1: Create the quotation
      const quotationResponse = await axios.post(
        `${api}/quotations`,
        quotationData
      );

      if (!quotationResponse.data || !quotationResponse.data.success) {
        console.error("Quotation creation failed:", quotationResponse.data);
        throw new Error(
          quotationResponse.data?.message || "Failed to create quotation"
        );
      }

      console.log("Quotation created successfully:", quotationResponse.data);
      console.log(
        "Full quotation response:",
        JSON.stringify(quotationResponse.data, null, 2)
      );

      const createdQId = quotationData.QId;

      // Step 2: Save all items to database with new schema
      console.log("Saving items with new schema...");

      for (const row of validItems) {
        try {

          const itemData = {
            ItemId: row.itemName || "",
            ItemCode: row.code || "",
            ItemName: row.itemName || "",
            ItemDescription: row.itemDescription || "",
            HsnSacCode: row.code || "",
            Uom: row.units || "pcs",
            RequiredQty: parseInt(row.qty) || 0,
            IssuedQty: 0,
            UsedQty: 0,
            UnitPrice: parseFloat(row.price) || 0,
            Cgst: parseFloat((row.cgst || "0").replace("%", "")) || 0,
            Sgst: parseFloat((row.sgst || "0").replace("%", "")) || 0,
            Remarks: null,
            LotNo: null,
            QuotationId: createdQId,
            CreatedBy: user?.employeeId || 1,
          };

          console.log("Creating item with data:", itemData);

          const itemResponse = await axios.post(
            `${api}/items`,
            itemData
          );
          console.log("Created new item:", itemResponse.data);
        } catch (createError) {
          console.error("Failed to create new item:", createError);
          throw createError;
        }
      }

      // Success message with toast
      showToast(
        `Quotation created successfully! ID: ${quotationId}, Items: ${validItems.length}, Total: ₹${grandTotal}`,
        "success"
      );

      console.log("Items saved successfully with new schema");

      // Generate next quotation ID for the next quotation
      const nextQuotationId = await generateNextQuotationId();
      setQuotationId(nextQuotationId);

      nav("/quotation/overview");
      // Optional: Reset form or redirect
      // You can add navigation logic here if needed
    } catch (error) {
      console.error("Error saving quotation:", error);
      console.error("Error response:", error.response?.data);
      console.error("Error status:", error.response?.status);

      let errorMessage =
        "Error saving quotation to database. Please try again.";

      if (error.response?.data?.message) {
        errorMessage = `Error: ${error.response.data.message}`;
      } else if (error.response?.data?.error) {
        errorMessage = `Error: ${error.response.data.error}`;
      } else if (error.message) {
        errorMessage = `Error: ${error.message}`;
      }

      // If it's a validation error, try to provide more specific information
      if (error.response?.status === 400 && error.response?.data?.errors) {
        const validationErrors = Object.values(
          error.response.data.errors
        ).flat();
        errorMessage = `Validation Error: ${validationErrors.join(", ")}`;
      }

      showToast(errorMessage, "error");
    } finally {
      setIsSaving(false);
    }
  };

  // Fetch customers from API
  const fetchCustomers = async () => {
    try {
      const res = await axios.get(api + "/customers/all");
      setCustomers(res.data.data || []);
    } catch (e) {
      console.log("Error fetching customers:", e);
    }
  };

  // Fetch suppliers from API
  const fetchSuppliers = async () => {
    try {
      const res = await axios.get(api + "/supplier/all");
      const suppliersData = res.data.data || [];
      setSuppliers(suppliersData);

      // Set default supplier with ID 1
      const defaultSupplier = suppliersData.find(
        (supplier) => supplier.SupplierId === 1
      );
      if (defaultSupplier) {
        setSelectedSupplier(defaultSupplier);
      }
    } catch (e) {
      console.log("Error fetching suppliers:", e);
    }
  };

  // Fetch enquiries from API
  const fetchEnquiries = async () => {
    try {
      const res = await axios.get(api + "/enquiries/all");
      setEnquiries(res.data.data || []);
    } catch (e) {
      console.log("Error fetching enquiries:", e);
    }
  };

  // Handle customer selection and close modal
  const handleCustomerSelect = (customer) => {
    setSelectedCustomer(customer);
    setIsCustomerModalVisible(false);
  };

  // Handle supplier selection and close modal
  const handleSupplierSelect = (supplier) => {
    setSelectedSupplier(supplier);
    setIsSupplierModalVisible(false);
  };

  useEffect(() => {
    fetchCustomers();
    fetchSuppliers();
    fetchEnquiries();

    // Check if customer data was passed from QuotationsOverview
    if (location.state && location.state.customerData) {
      console.log(
        "Received customer data from overview:",
        location.state.customerData
      );
      setSelectedCustomer(location.state.customerData);
    }
  }, [location.state]);

  // Function to generate next quotation ID based on database entries
  const generateNextQuotationId = async () => {
    try {
      // Fetch all quotations from database to find the latest one
      const response = await axios.get(`${api}/quotations/all`);
      const quotations = response.data.data || [];

      const date = new Date();
      const currentYear = date.getFullYear().toString().slice(-2);
      const nextYear = (date.getFullYear() + 1).toString().slice(-2);
      const currentMonth = (date.getMonth() + 1).toString().padStart(2, "0");
      const currentYearMonth = `${currentYear}${nextYear}${currentMonth}`;

      // Filter quotations for current year and month that match the pattern SQ + year + month + number
      const currentPeriodQuotations = quotations.filter((quotation) => {
        const qId = quotation.QId;
        if (!qId || !qId.startsWith("SQ")) return false;

        // Extract year and month from quotation ID (format: SQyymmxxx)
        const yearMonth = qId.substring(2, 8); // Extract yyyyMM part
        return yearMonth === currentYearMonth;
      });

      let nextNumber = 1; // Default starting number

      if (currentPeriodQuotations.length > 0) {
        // Find the highest number in current period
        const numbers = currentPeriodQuotations.map((quotation) => {
          const qId = quotation.QId;
          const numberPart = qId.substring(8); // Get last 3 digits
          return parseInt(numberPart, 10) || 0;
        });

        const maxNumber = Math.max(...numbers);
        nextNumber = maxNumber + 1;
      }

      // Format the next number with leading zeros (3 digits)
      const formattedNumber = nextNumber.toString().padStart(3, "0");
      return `SQ${currentYearMonth}${formattedNumber}`;
    } catch (error) {
      console.error("Error fetching quotations for ID generation:", error);
      // Fallback to basic generation if API fails
      const date = new Date();
      const year = date.getFullYear().toString().slice(-2);
      const month = (date.getMonth() + 1).toString().padStart(2, "0");
      return `SQ${year}${month}001`;
    }
  };

  // Initialize quotation details with default values
  useEffect(() => {
    // Set current date in YYYY-MM-DD format
    const getCurrentDate = () => {
      const date = new Date();
      return date.toISOString().split("T")[0];
    };

    // Generate quotation ID from database
    const initializeQuotationId = async () => {
      const newQuotationId = await generateNextQuotationId();
      setQuotationId(newQuotationId);
    };

    initializeQuotationId();
    setQuotationDate(getCurrentDate());
  }, []);

  const printRef = React.useRef(null);

  const handlePDF = () => {
    setIsPDFModalVisible(true);
  };

  // Function to download PDF from the PDFTemplate in the modal
  const handleDownloadPDF = async () => {
    const pdfElement = document.getElementById("pdf-template-content");
    if (!pdfElement) {
      alert("PDF template not found. Please try again.");
      return;
    }

    try {
      const canvas = await html2canvas(pdfElement, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;

      // A4 dimensions in mm
      const pdfWidth = 210;
      const pdfHeight = 297;

      // Calculate the ratio to fit the image in A4
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const scaledWidth = imgWidth * ratio;
      const scaledHeight = imgHeight * ratio;

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      pdf.addImage(imgData, "PNG", 0, 0, scaledWidth, scaledHeight);
      pdf.save("quotation.pdf");
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Error generating PDF. Please try again.");
    }
  };
  return (
    <div
      style={{
        paddingTop: "15px",
        paddingBottom: "2px",
        paddingLeft: "15px",
        paddingRight: "15px",
        backgroundColor: "rgba(238, 238, 238, 1)",
      }}
    >
      <ToastContainer />
      <div
        style={{
          paddingLeft: "15px",
          display: "flex",
          justifyContent: "start",
          alignItems: "center",
          backgroundColor: "rgb(12, 99, 127)",
          height: "50px",
        }}
      >
        <Files size={"30px"} color="white"></Files>
        <h4 style={{ color: "white" }}>Sales Quotation</h4>
      </div>
      <div
        style={{
          paddingTop: "10px",
          paddingBottom: "2px",
          display: "grid",
          gridTemplateColumns: "auto auto auto",
          gridTemplateRows: "210px 210px",
          columnGap: 15,
          gridRowStart: 1,
          gridRowEnd: 3,
        }}
      >
        <EditCard
          height={200}
          header="Customer Details"
          gridColumn="1 / 1"
          gridRow="1 / 1"
          onEditClick={() => setIsCustomerModalVisible(true)}
        >
          <div style={{ padding: "1px" }}>
            {selectedCustomer ? (
              <div>
                <div style={{ marginBottom: "1px" }}>
                  <strong style={{ color: "#162c53ff" }}>
                    {selectedCustomer.CustomerName}
                  </strong>
                </div>
                <div style={{ marginBottom: "6px", fontSize: "14px" }}>
                  <span style={{ color: "#666" }}>Email: </span>
                  {selectedCustomer.Email && selectedCustomer.Email !== ""
                    ? selectedCustomer.Email
                    : "Not provided"}
                </div>
                <div style={{ marginBottom: "6px", fontSize: "14px" }}>
                  <span style={{ color: "#666" }}>Phone: </span>
                  {selectedCustomer.ContactNumber}
                </div>
                <div style={{ marginBottom: "12px", fontSize: "14px" }}>
                  <span style={{ color: "#666" }}>Location: </span>
                  {selectedCustomer.CustomerLocation}
                </div>
                {selectedCustomer.CustomerWindow && (
                  <div style={{ marginBottom: "6px", fontSize: "14px" }}>
                    <span style={{ color: "#666" }}>Window: </span>
                    {selectedCustomer.CustomerWindow}
                  </div>
                )}
                {selectedCustomer.Remarks && (
                  <div style={{ marginBottom: "6px", fontSize: "14px" }}>
                    <span style={{ color: "#666" }}>Remarks: </span>
                    {selectedCustomer.Remarks}
                  </div>
                )}
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <Users
                  size={32}
                  color="#d9d9d9"
                  style={{ marginBottom: "12px" }}
                />
                <div style={{ marginBottom: "16px", color: "#666" }}>
                  No customer selected. Click the edit button above to select a
                  customer.
                </div>
              </div>
            )}
          </div>
        </EditCard>

        <EditCard
          height={200}
          header="Billing Address"
          gridColumn="2 / 2"
          gridRow="1 / 1"
          onEditClick={() => setIsCustomerModalVisible(true)}
        >
          <div>
            {selectedCustomer ? (
              <div>
                <div style={{ marginBottom: "0px" }}></div>
                <div
                  style={{
                    // padding: "12px",
                    backgroundColor: "#f8f9fa",
                    borderRadius: "6px",
                    border: "1px solid #e9ecef",
                    marginBottom: "16px",
                  }}
                >
                  <div
                    style={{
                      marginBottom: "8px",
                      fontSize: "15px",
                      color: "#162c53ff",
                    }}
                  >
                    <strong>{selectedCustomer.CustomerName}</strong>
                  </div>
                  <div
                    style={{
                      marginBottom: "6px",
                      fontSize: "14px",
                      color: "#495057",
                    }}
                  >
                    {selectedCustomer.CustomerLocation}
                  </div>
                  {selectedCustomer.ContactNumber && (
                    <div
                      style={{
                        marginBottom: "4px",
                        fontSize: "14px",
                        color: "#6c757d",
                      }}
                    >
                      📞 {selectedCustomer.ContactNumber}
                    </div>
                  )}
                  {selectedCustomer.Email && selectedCustomer.Email !== "" && (
                    <div style={{ fontSize: "14px", color: "#6c757d" }}>
                      ✉️ {selectedCustomer.Email}
                    </div>
                  )}
                </div>

                {/* <div style={{ marginBottom: "8px" }}>
                  <label
                    style={{
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#495057",
                      display: "block",
                      marginBottom: "4px",
                    }}
                  >
                    Additional Delivery Instructions:
                  </label>
                  <textarea
                    placeholder="Enter any specific delivery instructions or notes..."
                    style={{
                      width: "100%",
                      padding: "8px",
                      border: "1px solid #ced4da",
                      borderRadius: "4px",
                      fontSize: "14px",
                      resize: "vertical",
                      minHeight: "80px",
                      outline: "none",
                      fontFamily: "inherit",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#2196f3")}
                    onBlur={(e) => (e.target.style.borderColor = "#ced4da")}
                  />
                </div> */}
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "40px 20px" }}>
                <MapPin
                  size={32}
                  color="#d9d9d9"
                  style={{ marginBottom: "12px" }}
                />
                <div
                  style={{
                    marginBottom: "8px",
                    color: "#666",
                    fontSize: "16px",
                  }}
                >
                  No Delivery Location
                </div>
                <div style={{ color: "#999", fontSize: "14px" }}>
                  Please select a customer first to set the delivery location
                </div>
              </div>
            )}
          </div>
        </EditCard>
        <Card
          height={410}
          header="Primary Document Details"
          gridColumn="3 / 3"
          gridRow="1 / 2"
        >
          <div style={{ padding: "12px 0" }}>
            {/* Quotation ID Field */}
            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#495057",
                  display: "block",
                  marginBottom: "6px",
                }}
              >
                Quotation ID <span style={{ color: "#dc3545" }}>*</span>
              </label>
              <input
                type="text"
                value={quotationId}
                onChange={(e) => setQuotationId(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "1px solid #ced4da",
                  borderRadius: "4px",
                  fontSize: "14px",
                  outline: "none",
                  fontFamily: "inherit",
                  backgroundColor: "#f8f9fa",
                  color: "#495057",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#162c53ff";
                  e.target.style.backgroundColor = "#ffffff";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#ced4da";
                  e.target.style.backgroundColor = "#f8f9fa";
                }}
                placeholder="Enter quotation ID"
                readOnly="true"
              />
            </div>

            {/* Date Field */}
            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#495057",
                  display: "block",
                  marginBottom: "6px",
                }}
              >
                Quotation Date <span style={{ color: "#dc3545" }}>*</span>
              </label>
              <input
                type="date"
                value={quotationDate}
                onChange={(e) => setQuotationDate(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "1px solid #ced4da",
                  borderRadius: "4px",
                  fontSize: "14px",
                  outline: "none",
                  fontFamily: "inherit",
                  backgroundColor: "#f8f9fa",
                  color: "#495057",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#162c53ff";
                  e.target.style.backgroundColor = "#ffffff";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#ced4da";
                  e.target.style.backgroundColor = "#f8f9fa";
                }}
              />
            </div>

            {/* Enquiry Reference Dropdown */}
            <div style={{ marginBottom: "12px" }}>
              <label
                style={{
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#495057",
                  display: "block",
                  marginBottom: "6px",
                }}
              >
                Enquiry Reference <span style={{ color: "#dc3545" }}>*</span>
              </label>
              <select
                required="true"
                value={selectedEnquiry ? selectedEnquiry.EnquiryNumber : ""}
                onChange={(e) => {
                  const enquiryNumber = e.target.value;
                  const enquiry = enquiries.find(
                    (enq) =>
                      enq.EnquiryNumber &&
                      enq.EnquiryNumber.toString() === enquiryNumber
                  );
                  setSelectedEnquiry(enquiry || null);
                }}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "1px solid #ced4da",
                  borderRadius: "4px",
                  fontSize: "14px",
                  outline: "none",
                  fontFamily: "inherit",
                  backgroundColor: "#f8f9fa",
                  color: "#495057",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#162c53ff";
                  e.target.style.backgroundColor = "#ffffff";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#ced4da";
                  e.target.style.backgroundColor = "#f8f9fa";
                }}
              >
                <option value="">Select an enquiry</option>
                {enquiries.length > 0 ? (
                  enquiries.map((enquiry) => (
                    <option
                      key={enquiry.EnquiryNumber}
                      value={enquiry.EnquiryNumber}
                    >
                      {enquiry.EnquiryNumber} -{" "}
                      {enquiry.ProductDescription || "No Description"}
                      {enquiry.Customer &&
                        enquiry.Customer.CustomerName &&
                        ` (${enquiry.Customer.CustomerName})`}
                    </option>
                  ))
                ) : (
                  <option value="" disabled>
                    No enquiries available
                  </option>
                )}
              </select>
              {selectedEnquiry && (
                <div
                  style={{
                    fontSize: "12px",
                    color: "#6c757d",
                    marginTop: "4px",
                    fontStyle: "italic",
                  }}
                >
                  Selected:{" "}
                  {selectedEnquiry.ProductDescription || "No Description"}
                  {selectedEnquiry.Customer &&
                    selectedEnquiry.Customer.CustomerName &&
                    ` - ${selectedEnquiry.Customer.CustomerName}`}
                </div>
              )}
            </div>
          </div>
        </Card>
        <EditCard
          height={200}
          header="Supplier Details"
          gridColumn="1 / 2"
          gridRow="2 / 2"
          onEditClick={() => setIsSupplierModalVisible(true)}
        >
          <div style={{ padding: "1px" }}>
            {selectedSupplier ? (
              <div>
                <div style={{ marginBottom: "1px" }}>
                  <strong style={{ color: "#162c53ff" }}>
                    {selectedSupplier.SupplierName}
                  </strong>
                </div>
                {selectedSupplier.SupplierCompanyName && (
                  <div style={{ marginBottom: "6px", fontSize: "14px" }}>
                    <span style={{ color: "#666" }}>Company: </span>
                    {selectedSupplier.SupplierCompanyName}
                  </div>
                )}
                <div style={{ marginBottom: "6px", fontSize: "14px" }}>
                  <span style={{ color: "#666" }}>Email: </span>
                  {selectedSupplier.Email && selectedSupplier.Email !== ""
                    ? selectedSupplier.Email
                    : "Not provided"}
                </div>
                <div style={{ marginBottom: "6px", fontSize: "14px" }}>
                  <span style={{ color: "#666" }}>Phone: </span>
                  {selectedSupplier.ContactNumber}
                </div>
                <div style={{ marginBottom: "12px", fontSize: "14px" }}>
                  <span style={{ color: "#666" }}>Location: </span>
                  {selectedSupplier.SupplierLocation}
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <Truck
                  size={32}
                  color="#d9d9d9"
                  style={{ marginBottom: "12px" }}
                />
                <div style={{ marginBottom: "16px", color: "#666" }}>
                  No supplier selected.
                </div>
              </div>
            )}
          </div>
        </EditCard>

        <Card
          height={200}
          header="Shipping Address"
          gridColumn="2 / 2"
          gridRow="2 / 2"
        >
          <textarea
            value={shippingAddress}
            onChange={(e) => setShippingAddress(e.target.value)}
            style={{
              resize: "none",
              height: "100%",
              width: "100%",
            }}
            placeholder="Enter shipping address..."
          />
        </Card>
      </div>

      <div style={{}}>
        <Table onDataChange={setTableData}></Table>
      </div>
      <br></br>

      <div
        style={{
          boxShadow: "0 4px 24px rgba(0,0,0,0.10)",
          padding: "10px",
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(226, 226, 226, 1)",
            height: "50px",
            width: "590px",
            alignItems: "center",
            display: "flex",
            justifyContent: "space-between",
            borderRadius: "20px",
            padding: "5px",
          }}
        >
          {/* <TabButton title="Extra Charges" /> */}
          <TabButton
            title="Attachments"
            onClick={() => setAttachmentVisiblity(!attachmentsIsVisible)}
          />
          <TabButton
            title="Terms & Conditions"
            onClick={() => setTermsVisibility(!termsIsVisible)}
          />
          <TabButton
            title="Comments"
            onClick={() => setCommentsVisibility(!commentsIsVisible)}
          />
          <TabButton
            title="Attach Signature"
            onClick={() => setSignatureVisibility(!signatureIsVisible)}
          />
        </div>
        <br></br>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "50% 50%",
            columnGap: "20px",
            gridTemplateRows: "300px 475px",
            // backgroundColor: "black",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "auto auto",
              gridTemplateRows: "150px 150px",
              columnGap: "10px",
              maxHeight: "300px",
            }}
          >
            {commentsIsVisible && (
              <Card header="Comments" style={{ padding: "0px" }}>
                <textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  style={{ resize: "none", height: "100%", width: "100%" }}
                  placeholder="Enter any comments or notes..."
                />
              </Card>
            )}
            {attachmentsIsVisible && (
              <Card header="Attachments">
                <input type="file"></input>
              </Card>
            )}

            <Card header="Email Recipients">
              <textarea
                value={emailRecipients}
                onChange={(e) => setEmailRecipients(e.target.value)}
                style={{ resize: "none", height: "100%", width: "100%" }}
                placeholder="Enter email addresses separated by commas..."
              />
            </Card>

            {signatureIsVisible && (
              <Card header="Manage Signature">
                <input type="file"></input>
              </Card>
            )}
          </div>

          <div
            style={{
              backgroundColor: "white",
              border: "1px solid #e9ecef",
              borderRadius: "8px",
              width: "95%",
              padding: "24px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
              minHeight: "350px",
            }}
          >
            <h4
              style={{
                margin: "0 0 20px 0",
                color: "#162c53ff",
                fontSize: "18px",
                fontWeight: "600",
                borderBottom: "2px solid #f8f9fa",
                paddingBottom: "10px",
              }}
            >
              Quotation Summary
            </h4>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 0",
                  borderBottom: "1px solid #f1f3f4",
                }}
              >
                <span
                  style={{
                    fontSize: "16px",
                    color: "#6c757d",
                    fontWeight: "500",
                  }}
                >
                  Total (before tax):
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    color: "#495057",
                    fontWeight: "600",
                  }}
                >
                  ₹ {calculateTotalBeforeTax()}
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 0",
                  borderBottom: "1px solid #f1f3f4",
                }}
              >
                <span
                  style={{
                    fontSize: "16px",
                    color: "#6c757d",
                    fontWeight: "500",
                  }}
                >
                  Total Tax:
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    color: "#495057",
                    fontWeight: "600",
                  }}
                >
                  ₹ {calculateTotalTax()}
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 0",
                  borderBottom: "1px solid #f1f3f4",
                }}
              >
                <span
                  style={{
                    fontSize: "16px",
                    color: "#6c757d",
                    fontWeight: "500",
                  }}
                >
                  Total (after tax):
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    color: "#495057",
                    fontWeight: "600",
                  }}
                >
                  ₹ {calculateTotalAfterTax()}
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "15px 0 10px 0",
                  borderTop: "2px solid #162c53ff",
                  marginTop: "8px",
                }}
              >
                <span
                  style={{
                    fontSize: "20px",
                    color: "#162c53ff",
                    fontWeight: "700",
                  }}
                >
                  Grand Total:
                </span>
                <span
                  style={{
                    fontSize: "24px",
                    color: "#162c53ff",
                    fontWeight: "700",
                  }}
                >
                  ₹ {calculateTotalAfterTax()}
                </span>
              </div>

              {/* <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 0",
                  marginTop: "8px",
                }}
              >
                <span
                  style={{
                    fontSize: "16px",
                    color: "#6c757d",
                    fontWeight: "500",
                  }}
                >
                  Advance To Pay:
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    color: "#495057",
                    fontWeight: "600",
                  }}
                >
                  ₹ 0.00
                </span>
              </div> */}
            </div>
          </div>
          <div>
            {termsIsVisible && (
              <Card
                header="Terms & Condition"
                // gridColumnStart="1"
                // gridColumnEnd="3"
              >
                <p>
                  a. Price basis: Ex-works VEAPL Bengaluru
                  <br />
                  b. Production lead time: 10 Working days from date of receipt
                  of Purchase order along with material & necessary documents.{" "}
                  <br />
                  c. Payment terms:100% Against Delivery. <br />
                  d. Taxes: GST @18% Extra <br />
                  e. Quotation validity: 15 days <br />
                  f. Process:
                  <br />
                  g. All materials for the assembly should be provided by
                  <br />
                  h. Any change in assembly procedure shall result into revision
                  in quotation. i. Packaging: carton box, worthy for surface
                  transport.
                  <br />
                  j. Above quotations are based on current understanding of the
                  processes and information available. <br />
                  k. Order to be placed on Velankani information systems private
                  limited 01, 138 And 144/2, Rajapura Village, Jigani Hobli,
                  Anekal Taluk, Bengaluru Urban, Karnataka, 560105.
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>
      <div
        style={{
          alignItems: "center",
          display: "flex",
          justifyContent: "center",
          padding: "10px",
        }}
      >
        <button
          type="button"
          className="btn btn-primary"
          style={{
            padding: "10px",
            width: "100px",
          }}
          onClick={saveQuotationToDatabase}
          disabled={isSaving}
        >
          {isSaving ? "Saving..." : "Save"}
        </button>
        {/* <div style={{ width: "20px" }}></div> */}
        {/* <button
          type="button"
          className="btn btn-secondary"
          style={{ padding: "10px" }}
          onClick={handlePDF}
        >
          Test
        </button> */}
      </div>

      {/* Customer Selection Modal - Controlled by card's edit button */}
      {isCustomerModalVisible && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1050,
          }}
          onClick={() => setIsCustomerModalVisible(false)}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "8px",
              width: "600px",
              maxHeight: "80vh",
              overflow: "hidden",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: "16px 24px",
                borderBottom: "1px solid #e0e0e0",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center" }}>
                <Users size={20} style={{ marginRight: 8, color: "#1890ff" }} />
                <span style={{ fontSize: "18px", fontWeight: "500" }}>
                  Select Customer
                </span>
              </div>
              <button
                onClick={() => setIsCustomerModalVisible(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "24px",
                  cursor: "pointer",
                  color: "#666",
                }}
              >
                ×
              </button>
            </div>
            <div style={{ padding: "16px 24px" }}>
              <CustomerList
                customers={customers}
                onSelectCustomer={handleCustomerSelect}
              />
            </div>
          </div>
        </div>
      )}

      {/* Supplier Selection Modal - Controlled by card's edit button */}
      {isSupplierModalVisible && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1050,
          }}
          onClick={() => setIsSupplierModalVisible(false)}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "8px",
              width: "600px",
              maxHeight: "80vh",
              overflow: "hidden",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: "16px 24px",
                borderBottom: "1px solid #e0e0e0",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center" }}>
                <Truck size={20} style={{ marginRight: 8, color: "#1890ff" }} />
                <span style={{ fontSize: "18px", fontWeight: "500" }}>
                  Select Supplier
                </span>
              </div>
              <button
                onClick={() => setIsSupplierModalVisible(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "24px",
                  cursor: "pointer",
                  color: "#666",
                }}
              >
                ×
              </button>
            </div>
            <div style={{ padding: "16px 24px" }}>
              <SupplierList
                suppliers={suppliers}
                onSelectSupplier={handleSupplierSelect}
              />
            </div>
          </div>
        </div>
      )}

      {/* PDF Template Modal */}
      {isPDFModalVisible && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1050,
          }}
          onClick={() => setIsPDFModalVisible(false)}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "8px",
              width: "90vw",
              height: "90vh",
              overflow: "auto",
              position: "relative",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: "16px 24px",
                borderBottom: "1px solid #e0e0e0",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                position: "sticky",
                top: 0,
                backgroundColor: "white",
                zIndex: 1,
              }}
            >
              <div style={{ display: "flex", alignItems: "center" }}>
                <Files size={20} style={{ marginRight: 8, color: "#1890ff" }} />
                <span style={{ fontSize: "18px", fontWeight: "500" }}>
                  PDF Preview
                </span>
                <div style={{ paddingLeft: "10px" }}>
                  <button
                    onClick={handleDownloadPDF}
                    style={{
                      background: "#1890ff",
                      border: "none",
                      borderRadius: "4px",
                      padding: "8px 12px",
                      color: "white",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <Download size={15} />
                    Download PDF
                  </button>
                </div>
              </div>

              <button
                onClick={() => setIsPDFModalVisible(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "24px",
                  cursor: "pointer",
                  color: "#666",
                }}
              >
                ×
              </button>
            </div>
            <div style={{ padding: "16px 24px" }} id="pdf-template-content">
              <div>
                <PDFTemplate
                  selectedCustomer={selectedCustomer}
                  selectedSupplier={selectedSupplier}
                  selectedEnquiry={selectedEnquiry}
                  quotationId={quotationId}
                  quotationDate={quotationDate}
                  tableData={tableData}
                  calculateTotalBeforeTax={calculateTotalBeforeTax}
                  calculateTotalTax={calculateTotalTax}
                  calculateTotalAfterTax={calculateTotalAfterTax}
                  comments={comments}
                  emailRecipients={emailRecipients}
                  attachments={attachments}
                  signature={signature}
                  shippingAddress={shippingAddress}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewQuotation;