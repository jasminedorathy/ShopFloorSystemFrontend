import React from "react";
import { Modal, Button, Typography } from "antd";
import { DownloadOutlined, PrinterOutlined, CloseOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import logo from "../../Assets/logo.png";
import html2pdf from "html2pdf.js";


const { Text, Title } = Typography;

const DeliveryChallanPDF = ({ visible, onCancel, data }) => {
  if (!data) return null;

  // Calculate total material cost
  const totalMaterialCost = data.Parts?.reduce((total, part) => {
    return total + (part.Quantity * part.UnitCost);
  }, 0) || 0;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount || 0);
  };

  const handlePrint = () => {
    const printContent = document.getElementById('delivery-challan-pdf');
    const originalContents = document.body.innerHTML;
    
    document.body.innerHTML = printContent.innerHTML;
    window.print();
    document.body.innerHTML = originalContents;
    window.location.reload();
  };

  
    const handleDownload = () => {
  const element = document.getElementById("delivery-challan-pdf");
  html2pdf().from(element).save(`DeliveryChallan_${data.DCId || "NA"}.pdf`);
};
  

  return (
    <Modal
      title="Delivery Challan PDF"
      open={visible}
      onCancel={onCancel}
      width={1000}
      style={{ top: 20 }}
      footer={[
        <Button key="download" icon={<DownloadOutlined />} onClick={handleDownload}>
          Download PDF
        </Button>,
        <Button key="print" type="primary" icon={<PrinterOutlined />} onClick={handlePrint}>
          Print
        </Button>,
        <Button key="close" onClick={onCancel} icon={<CloseOutlined />}>
          Close
        </Button>,
      ]}
    >
      <div 
        id="delivery-challan-pdf" 
        style={{ 
          padding: "20px", 
          fontFamily: "Arial, sans-serif",
          backgroundColor: "#ffffff",
          color: "#000000",
          fontSize: "12px",
          lineHeight: "1.4",
        }}
      >
        {/* Header Section */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            borderBottom: "2px solid #162c53ff",
            paddingBottom: "15px",
            marginBottom: "20px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <img
              src={logo}
              alt="Company Logo"
              style={{ height: "100px", marginRight: "15px" }}
            />
            <div>
              <div
                style={{
                  fontSize: "18px",
                  fontWeight: "bold",
                  color: "#162c53ff",
                  marginBottom: "5px",
                }}
              >
                Velankani Information Systems
              </div>
              <div style={{ fontSize: "14px", fontWeight: "600" }}>
                Private Limited - Projects
              </div>
              <div style={{ fontSize: "11px", marginTop: "5px" }}>
                #43, Electronics City, Phase 1, Hosur Main Road,
                <br />
                Bengaluru, Karnataka 560100, India
                <br />
                GSTIN: 29AABCV0552G1ZF
              </div>
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <h1
              style={{
                fontSize: "24px",
                fontWeight: "bold",
                color: "#162c53ff",
                margin: "0",
                marginBottom: "10px",
              }}
            >
              DELIVERY CHALLAN
            </h1>
            <div style={{ fontSize: "11px", color: "#666" }}>
              Generated on: {new Date().toLocaleDateString("en-IN")}
            </div>
          </div>
        </div>

        {/* Document Details */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            marginBottom: "20px",
          }}
        >
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "10px",
              backgroundColor: "#f8f9fa",
            }}
          >
            <table style={{ borderCollapse: "collapse" }}>
              <tbody>
                <tr>
                  <td style={{ textAlign: "right", paddingRight: "10px", fontSize: "11px" }}>
                    <strong>Doc No.:</strong>
                  </td>
                  <td style={{ border: "1px solid #ddd", padding: "5px", minWidth: "100px", fontSize: "11px" }}>
                    {data.DocNo || "N/A"}
                  </td>
                </tr>
                <tr>
                  <td style={{ textAlign: "right", paddingRight: "10px", fontSize: "11px" }}>
                    <strong>Rev. No:</strong>
                  </td>
                  <td style={{ border: "1px solid #ddd", padding: "5px", fontSize: "11px" }}>
                    {data.RevNo || "0"}
                  </td>
                </tr>
                <tr>
                  <td style={{ textAlign: "right", paddingRight: "10px", fontSize: "11px" }}>
                    <strong>Rev. Date:</strong>
                  </td>
                  <td style={{ border: "1px solid #ddd", padding: "5px", fontSize: "11px" }}>
                    {data.RevDate ? dayjs(data.RevDate).format("DD-MM-YYYY") : "01-04-2024"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Delivery Challan Info */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: "20px",
          }}
        >
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "10px",
              flex: 1,
              marginRight: "10px",
            }}
          >
            <strong style={{ fontSize: "12px" }}>DELIVERY CHALLAN NO: </strong>
            <span style={{ fontSize: "12px", fontWeight: "500" }}>
              {data.DCId || "N/A"}
            </span>
          </div>
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "10px",
              flex: 1,
            }}
          >
            <strong style={{ fontSize: "12px" }}>DATE: </strong>
            <span style={{ fontSize: "12px", fontWeight: "500" }}>
              {data.DCDate ? dayjs(data.DCDate).format("DD-MM-YYYY") : dayjs().format("DD-MM-YYYY")}
            </span>
          </div>
        </div>

        {/* Returnable/Non-Returnable */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: "20px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "10px",
              flex: 1,
              marginRight: "10px",
            }}
          >
            <strong style={{ fontSize: "12px", marginRight: "10px" }}>RETURNABLE</strong>
            <div
              style={{
                border: "1px solid #ddd",
                padding: "5px 20px",
                borderRadius: "4px",
                backgroundColor: data.Type === "Returnable" ? "#162c53ff" : "transparent",
                color: data.Type === "Returnable" ? "white" : "inherit",
              }}
            >
              {data.Type === "Returnable" ? "✓" : "✗"}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "10px",
              flex: 1,
            }}
          >
            <strong style={{ fontSize: "12px", marginRight: "10px" }}>NON RETURNABLE</strong>
            <div
              style={{
                border: "1px solid #ddd",
                padding: "5px 20px",
                borderRadius: "4px",
                backgroundColor: data.Type === "Non-Returnable" ? "#162c53ff" : "transparent",
                color: data.Type === "Non-Returnable" ? "white" : "inherit",
              }}
            >
              {data.Type === "Non-Returnable" ? "✓" : "✗"}
            </div>
          </div>
        </div>

        {/* Consignor and Consignee Details */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "20px",
            marginBottom: "20px",
          }}
        >
          {/* Consignor Details */}
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "15px",
            }}
          >
            <h3
              style={{
                fontSize: "14px",
                fontWeight: "bold",
                color: "#162c53ff",
                margin: "0 0 10px 0",
                borderBottom: "1px solid #ddd",
                paddingBottom: "5px",
              }}
            >
              Consignor Details
            </h3>
            <div style={{ marginBottom: "10px" }}>
              <strong style={{ fontSize: "11px" }}>Address:</strong>
              <div
                style={{
                  minHeight: "60px",
                  borderBottom: "1px solid #ddd",
                  marginBottom: "10px",
                  padding: "5px",
                  fontSize: "11px",
                }}
              >
                {data.Supplier?.SupplierLocation || "N/A"}
              </div>
              
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "10px",
                  marginBottom: "10px",
                }}
              >
                <div>
                  <strong style={{ fontSize: "11px" }}>Contact Person:</strong>
                  <div
                    style={{
                      borderBottom: "1px solid #ddd",
                      minHeight: "20px",
                      padding: "5px",
                      fontSize: "11px",
                    }}
                  >
                    {data.Supplier?.SupplierName || "N/A"}
                  </div>
                </div>
                <div>
                  <strong style={{ fontSize: "11px" }}>Mobile No:</strong>
                  <div
                    style={{
                      borderBottom: "1px solid #ddd",
                      minHeight: "20px",
                      padding: "5px",
                      fontSize: "11px",
                    }}
                  >
                    {data.Supplier?.ContactNumber || "N/A"}
                  </div>
                </div>
              </div>
              
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "10px",
                }}
              >
                <div>
                  <strong style={{ fontSize: "11px" }}>ECC:</strong>
                  <div
                    style={{
                      borderBottom: "1px solid #ddd",
                      minHeight: "20px",
                      padding: "5px",
                      fontSize: "11px",
                    }}
                  >
                    {data.Supplier?.ECC || "N/A"}
                  </div>
                </div>
                <div>
                  <strong style={{ fontSize: "11px" }}>GST No:</strong>
                  <div
                    style={{
                      borderBottom: "1px solid #ddd",
                      minHeight: "20px",
                      padding: "5px",
                      fontSize: "11px",
                    }}
                  >
                    {data.GstNo || data.Supplier?.GSTNo || "N/A"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Consignee Details */}
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "15px",
            }}
          >
            <h3
              style={{
                fontSize: "14px",
                fontWeight: "bold",
                color: "#162c53ff",
                margin: "0 0 10px 0",
                borderBottom: "1px solid #ddd",
                paddingBottom: "5px",
              }}
            >
              Consignee Details
            </h3>
            <div style={{ marginBottom: "10px" }}>
              <strong style={{ fontSize: "11px" }}>Address:</strong>
              <div
                style={{
                  minHeight: "60px",
                  borderBottom: "1px solid #ddd",
                  marginBottom: "10px",
                  padding: "5px",
                  fontSize: "11px",
                }}
              >
                {data.Customer?.CustomerLocation || "N/A"}
              </div>
              
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "10px",
                  marginBottom: "10px",
                }}
              >
                <div>
                  <strong style={{ fontSize: "11px" }}>Contact Person:</strong>
                  <div
                    style={{
                      borderBottom: "1px solid #ddd",
                      minHeight: "20px",
                      padding: "5px",
                      fontSize: "11px",
                    }}
                  >
                    {data.Customer?.CustomerName || "N/A"}
                  </div>
                </div>
                <div>
                  <strong style={{ fontSize: "11px" }}>Mobile No:</strong>
                  <div
                    style={{
                      borderBottom: "1px solid #ddd",
                      minHeight: "20px",
                      padding: "5px",
                      fontSize: "11px",
                    }}
                  >
                    {data.Customer?.ContactNumber || "N/A"}
                  </div>
                </div>
              </div>
              
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "10px",
                }}
              >
                <div>
                  <strong style={{ fontSize: "11px" }}>ECC:</strong>
                  <div
                    style={{
                      borderBottom: "1px solid #ddd",
                      minHeight: "20px",
                      padding: "5px",
                      fontSize: "11px",
                    }}
                  >
                    {data.Customer?.ECC || "N/A"}
                  </div>
                </div>
                <div>
                  <strong style={{ fontSize: "11px" }}>GST No:</strong>
                  <div
                    style={{
                      borderBottom: "1px solid #ddd",
                      minHeight: "20px",
                      padding: "5px",
                      fontSize: "11px",
                    }}
                  >
                    {data.Customer?.GSTNo || "N/A"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Details */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: "15px",
            marginBottom: "20px",
          }}
        >
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "10px",
            }}
          >
            <strong style={{ fontSize: "11px" }}>Customer Reference:</strong>
            <div
              style={{
                borderBottom: "1px solid #ddd",
                minHeight: "20px",
                padding: "5px",
                fontSize: "11px",
              }}
            >
              {data.CustomerRefNo || "N/A"}
            </div>
          </div>
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "10px",
            }}
          >
            <strong style={{ fontSize: "11px" }}>No. of boxes:</strong>
            <div
              style={{
                borderBottom: "1px solid #ddd",
                minHeight: "20px",
                padding: "5px",
                fontSize: "11px",
              }}
            >
              {data.NoOfBoxes || "N/A"}
            </div>
          </div>
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "10px",
            }}
          >
            <strong style={{ fontSize: "11px" }}>Vehicle No:</strong>
            <div
              style={{
                borderBottom: "1px solid #ddd",
                minHeight: "20px",
                padding: "5px",
                fontSize: "11px",
              }}
            >
              {data.VehicleNo || "N/A"}
            </div>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "15px",
            marginBottom: "20px",
          }}
        >
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "10px",
            }}
          >
            <strong style={{ fontSize: "11px" }}>Net Weight (in Kgs):</strong>
            <div
              style={{
                borderBottom: "1px solid #ddd",
                minHeight: "20px",
                padding: "5px",
                fontSize: "11px",
              }}
            >
              {data.NetWeight || "N/A"}
            </div>
          </div>
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "10px",
            }}
          >
            <strong style={{ fontSize: "11px" }}>Gross Weight (in Kgs):</strong>
            <div
              style={{
                borderBottom: "1px solid #ddd",
                minHeight: "20px",
                padding: "5px",
                fontSize: "11px",
              }}
            >
              {data.GrossWeight || "N/A"}
            </div>
          </div>
        </div>

        {/* Parts Table */}
        <div style={{ marginBottom: "25px" }}>
          <h3
            style={{
              fontSize: "16px",
              fontWeight: "bold",
              color: "#162c53ff",
              margin: "0 0 15px 0",
              borderBottom: "2px solid #162c53ff",
              paddingBottom: "8px",
            }}
          >
            Parts Details
          </h3>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              border: "1px solid #ddd",
              fontSize: "11px",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#162c53ff", color: "white" }}>
                <th
                  style={{
                    border: "1px solid #ddd",
                    padding: "10px 8px",
                    textAlign: "center",
                    fontSize: "11px",
                    fontWeight: "bold",
                  }}
                >
                  Sl. No.
                </th>
                <th
                  style={{
                    border: "1px solid #ddd",
                    padding: "10px 8px",
                    textAlign: "center",
                    fontSize: "11px",
                    fontWeight: "bold",
                  }}
                >
                  Part No.
                </th>
                <th
                  style={{
                    border: "1px solid #ddd",
                    padding: "10px 8px",
                    textAlign: "center",
                    fontSize: "11px",
                    fontWeight: "bold",
                  }}
                >
                  Description
                </th>
                <th
                  style={{
                    border: "1px solid #ddd",
                    padding: "10px 8px",
                    textAlign: "center",
                    fontSize: "11px",
                    fontWeight: "bold",
                  }}
                >
                  UOM
                </th>
                <th
                  style={{
                    border: "1px solid #ddd",
                    padding: "10px 8px",
                    textAlign: "center",
                    fontSize: "11px",
                    fontWeight: "bold",
                  }}
                >
                  Qty
                </th>
                <th
                  style={{
                    border: "1px solid #ddd",
                    padding: "10px 8px",
                    textAlign: "center",
                    fontSize: "11px",
                    fontWeight: "bold",
                  }}
                >
                  Unit material cost
                </th>
                <th
                  style={{
                    border: "1px solid #ddd",
                    padding: "10px 8px",
                    textAlign: "center",
                    fontSize: "11px",
                    fontWeight: "bold",
                  }}
                >
                  Total material cost
                </th>
                <th
                  style={{
                    border: "1px solid #ddd",
                    padding: "10px 8px",
                    textAlign: "center",
                    fontSize: "11px",
                    fontWeight: "bold",
                  }}
                >
                  Remarks
                </th>
              </tr>
            </thead>
            <tbody>
              {data.Parts && data.Parts.length > 0 ? (
                data.Parts.map((part, index) => (
                  <tr
                    key={index}
                    style={{
                      backgroundColor: index % 2 === 0 ? "#f9f9f9" : "white",
                    }}
                  >
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        textAlign: "center",
                        fontSize: "11px",
                      }}
                    >
                      {index + 1}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        textAlign: "center",
                        fontSize: "11px",
                      }}
                    >
                      {part.DCPartId || "N/A"}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        fontSize: "11px",
                      }}
                    >
                      {part.Description || "N/A"}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        textAlign: "center",
                        fontSize: "11px",
                      }}
                    >
                      {part.Uom || "N/A"}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        textAlign: "center",
                        fontSize: "11px",
                      }}
                    >
                      {part.Quantity || "0"}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        textAlign: "right",
                        fontSize: "11px",
                      }}
                    >
                      {formatCurrency(part.UnitCost)}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        textAlign: "right",
                        fontSize: "11px",
                        fontWeight: "600",
                        color: "#162c53ff",
                      }}
                    >
                      {formatCurrency(part.Quantity * part.UnitCost)}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        fontSize: "11px",
                      }}
                    >
                      {part.Remarks || "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="8"
                    style={{
                      border: "1px solid #ddd",
                      padding: "8px",
                      textAlign: "center",
                      fontSize: "11px",
                    }}
                  >
                    No parts added
                  </td>
                </tr>
              )}
              <tr>
                <td
                  colSpan="6"
                  style={{
                    border: "1px solid #ddd",
                    padding: "8px",
                    textAlign: "right",
                    fontSize: "11px",
                    fontWeight: "bold",
                  }}
                >
                  Total:
                </td>
                <td
                  style={{
                    border: "1px solid #ddd",
                    padding: "8px",
                    textAlign: "right",
                    fontSize: "11px",
                    fontWeight: "bold",
                    color: "#162c53ff",
                  }}
                >
                  {formatCurrency(totalMaterialCost)}
                </td>
                <td
                  style={{
                    border: "1px solid #ddd",
                    padding: "8px",
                  }}
                ></td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Total cost */}
        <div
          style={{
            border: "1px solid #e0e0e0",
            borderRadius: "6px",
            padding: "10px",
            marginBottom: "20px",
          }}
        >
          <strong style={{ fontSize: "12px" }}>Total cost in INR: </strong>
          <span style={{ fontSize: "12px", fontWeight: "600" }}>
            {formatCurrency(totalMaterialCost)}
          </span>
        </div>

        {/* Certification and Remarks */}
        <div
          style={{
            border: "1px solid #e0e0e0",
            borderRadius: "6px",
            padding: "15px",
            marginBottom: "20px",
          }}
        >
          <h3
            style={{
              fontSize: "14px",
              fontWeight: "bold",
              color: "#162c53ff",
              margin: "0 0 10px 0",
              borderBottom: "1px solid #ddd",
              paddingBottom: "5px",
            }}
          >
            TO WHOMSOEVER MAY CONCERN
          </h3>
          <div style={{ fontSize: "11px", lineHeight: "1.6" }}>
            <div style={{ marginBottom: "10px" }}>
              This is to certify that the package(s) as per the detailed list above are being shipped to the address mentioned above
            </div>
            <div>
              It is Not for Sale. The Value of the unit/s is mentioned for Insurance Purpose Only
            </div>
          </div>
        </div>

        <div
          style={{
            border: "1px solid #e0e0e0",
            borderRadius: "6px",
            padding: "15px",
            marginBottom: "20px",
          }}
        >
          <h3
            style={{
              fontSize: "14px",
              fontWeight: "bold",
              color: "#162c53ff",
              margin: "0 0 10px 0",
              borderBottom: "1px solid #ddd",
              paddingBottom: "5px",
            }}
          >
            Remarks
          </h3>
          <div style={{ fontSize: "11px", minHeight: "50px" }}>
            {data.Remarks || "N/A"}
          </div>
        </div>

        {/* Footer Section */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "20px",
            marginBottom: "20px",
          }}
        >
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "10px",
            }}
          >
            <strong style={{ fontSize: "11px" }}>E-Way bill No & Date:</strong>
            <div
              style={{
                borderBottom: "1px solid #ddd",
                minHeight: "20px",
                padding: "5px",
                fontSize: "11px",
              }}
            >
              {data.EwayBillNo || "N/A"} {data.EwayDate && `(${dayjs(data.EwayDate).format("DD-MM-YYYY")})`}
            </div>
          </div>
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "10px",
              textAlign: "right",
            }}
          >
            <div style={{ fontSize: "11px", fontWeight: "bold" }}>
              For VELANKANI INFORMATION SYSTEMS PVT. LTD.
            </div>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "20px",
            marginBottom: "20px",
          }}
        >
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "10px",
            }}
          >
            <strong style={{ fontSize: "11px" }}>Requested By:</strong>
            <div
              style={{
                borderBottom: "1px solid #ddd",
                minHeight: "20px",
                padding: "5px",
                fontSize: "11px",
              }}
            >
              {data.Requester?.Name || "N/A"}
            </div>
          </div>
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "10px",
              textAlign: "right",
            }}
          >
            <strong style={{ fontSize: "11px" }}>Authorized Signatory</strong>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "20px",
            marginBottom: "20px",
          }}
        >
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "10px",
            }}
          >
            <strong style={{ fontSize: "11px" }}>Prepared By:</strong>
            <div
              style={{
                borderBottom: "1px solid #ddd",
                minHeight: "20px",
                padding: "5px",
                fontSize: "11px",
              }}
            >
              {data.Preparer?.Name || "N/A"}
            </div>
          </div>
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "10px",
              textAlign: "right",
            }}
          >
            <div
              style={{
                borderBottom: "1px solid #ddd",
                minHeight: "20px",
                marginBottom: "5px",
              }}
            ></div>
            <div style={{ fontSize: "11px" }}>Signature & Stamp</div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            borderTop: "2px solid #162c53ff",
            paddingTop: "15px",
            marginTop: "30px",
            textAlign: "center",
            fontSize: "10px",
            color: "#666",
          }}
        >
          <div style={{ marginBottom: "5px" }}>
            This is a computer-generated document. No signature is required.
          </div>
          <div>
            For any queries, please contact us at info@velankani.com | +91 80 4242
            5555
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default DeliveryChallanPDF;