// PDFTemplate.jsx (Rewritten to use CGST and SGST separately, adjusted calculations and table columns to match backend model with Cgst/Sgst on items)
import logo from "../../Assets/logo.png";

const PDFTemplate = ({
  selectedCustomer,
  selectedSupplier,
  selectedEnquiry,
  quotationId,
  quotationDate,
  tableData,
  calculateTotalBeforeTax,
  calculateTotalTax,
  calculateTotalAfterTax,
  comments,
  emailRecipients,
  attachments,
  signature,
  shippingAddress,
}) => {
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const validItems =
    tableData?.filter((row) => row.itemName && row.qty && row.price) || [];
  console.log(tableData);

  return (
    <div
      style={{
        fontFamily: "Arial, sans-serif",
        padding: "20px",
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
            SALES QUOTATION
          </h1>
          <div style={{ fontSize: "11px", color: "#666" }}>
            Generated on: {new Date().toLocaleDateString("en-IN")}
          </div>
        </div>
      </div>

      {/* Quotation Details Section */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "20px",
          marginBottom: "25px",
        }}
      >
        {/* Primary Document Details */}
        <div
          style={{
            border: "1px solid #e0e0e0",
            borderRadius: "6px",
            padding: "15px",
            backgroundColor: "#f8f9fa",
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
            Document Details
          </h3>
          <div style={{ marginBottom: "8px" }}>
            <strong>Quotation ID:</strong> {quotationId || "N/A"}
          </div>
          <div style={{ marginBottom: "8px" }}>
            <strong>Date:</strong> {formatDate(quotationDate)}
          </div>
          <div style={{ marginBottom: "8px" }}>
            <strong>Enquiry Reference:</strong>{" "}
            {selectedEnquiry ? selectedEnquiry.EnquiryNumber : "N/A"}
          </div>
          {selectedEnquiry && (
            <div
              style={{ fontSize: "10px", color: "#666", fontStyle: "italic" }}
            >
              {selectedEnquiry.ProductDescription || "No Description"}
            </div>
          )}
        </div>

        {/* Customer Details */}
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
            Bill To (Customer)
          </h3>
          {selectedCustomer ? (
            <div>
              <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
                {selectedCustomer.CustomerName}
              </div>
              <div style={{ marginBottom: "3px" }}>
                <strong>Email:</strong>{" "}
                {selectedCustomer.Email || "Not provided"}
              </div>
              <div style={{ marginBottom: "3px" }}>
                <strong>Phone:</strong> {selectedCustomer.ContactNumber}
              </div>
              <div style={{ marginBottom: "3px" }}>
                <strong>Location:</strong> {selectedCustomer.CustomerLocation}
              </div>
              {selectedCustomer.CustomerWindow && (
                <div style={{ marginBottom: "3px" }}>
                  <strong>Window:</strong> {selectedCustomer.CustomerWindow}
                </div>
              )}
              {selectedCustomer.Remarks && (
                <div
                  style={{ fontSize: "10px", color: "#666", marginTop: "5px" }}
                >
                  <strong>Remarks:</strong> {selectedCustomer.Remarks}
                </div>
              )}
            </div>
          ) : (
            <div style={{ color: "#999", fontStyle: "italic" }}>
              No customer selected
            </div>
          )}
        </div>

        {/* Supplier Details */}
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
            Supplier Details
            {console.log(selectedSupplier)}
          </h3>
          {selectedSupplier ? (
            <div>
              <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
                {selectedSupplier.SupplierName}
              </div>
              {selectedSupplier.SupplierCompanyName && (
                <div style={{ marginBottom: "3px" }}>
                  <strong>Company:</strong>{" "}
                  {selectedSupplier.SupplierCompanyName}
                </div>
              )}
              <div style={{ marginBottom: "3px" }}>
                <strong>Email:</strong>{" "}
                {selectedSupplier.Email
                  ? selectedSupplier.Email
                  : "Not provided"}
              </div>
              <div style={{ marginBottom: "3px" }}>
                <strong>Phone:</strong>{" "}
                {selectedSupplier.ContactNumber
                  ? selectedSupplier.ContactNumber
                  : "Not provided"}
              </div>
              <div style={{ marginBottom: "3px" }}>
                <strong>Location:</strong>{" "}
                {selectedSupplier.SupplierLocation
                  ? selectedSupplier.SupplierLocation
                  : "Not provided"}
              </div>
            </div>
          ) : (
            <div style={{ color: "#999", fontStyle: "italic" }}>
              No supplier selected
            </div>
          )}
        </div>
      </div>

      {/* Delivery Location Section */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "auto auto",
          gridColumnGap: "20px",
        }}
      >
        {selectedCustomer && (
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "15px",
              marginBottom: "25px",
              backgroundColor: "#f8f9fa",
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
              Billing Address
            </h3>
            <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
              {selectedCustomer.CustomerName}
            </div>
            <div style={{ marginBottom: "3px" }}>
              {selectedCustomer.CustomerLocation}
            </div>
            <div style={{ fontSize: "11px", color: "#666" }}>
              📞 {selectedCustomer.ContactNumber}
              {selectedCustomer.Email && ` • ✉️ ${selectedCustomer.Email}`}
            </div>
          </div>
        )}
        {/* Shipping Address */}
        {selectedCustomer && (
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "15px",
              marginBottom: "25px",
              backgroundColor: "#f8f9fa",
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
              Shipping Address
            </h3>
            <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
              {selectedCustomer.CustomerName}
            </div>
            <div style={{ marginBottom: "3px" }}>
              {shippingAddress || selectedCustomer.CustomerLocation}
            </div>
            <div style={{ fontSize: "11px", color: "#666" }}>
              📞 {selectedCustomer.ContactNumber}
              {selectedCustomer.Email && ` • ✉️ ${selectedCustomer.Email}`}
            </div>
          </div>
        )}
      </div>

      {/* Items Table */}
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
          Items Details
        </h3>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            border: "1px solid #ddd",
          }}
        >
          <thead>
            <tr style={{ backgroundColor: "#162c53ff", color: "white" }}>
              <th
                style={{
                  border: "1px solid #ddd",
                  padding: "10px 8px",
                  textAlign: "left",
                  fontSize: "11px",
                  fontWeight: "bold",
                }}
              >
                S.No
              </th>
              <th
                style={{
                  border: "1px solid #ddd",
                  padding: "10px 8px",
                  textAlign: "left",
                  fontSize: "11px",
                  fontWeight: "bold",
                }}
              >
                Item Name
              </th>
              <th
                style={{
                  border: "1px solid #ddd",
                  padding: "10px 8px",
                  textAlign: "left",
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
                Code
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
                Units
              </th>
              <th
                style={{
                  border: "1px solid #ddd",
                  padding: "10px 8px",
                  textAlign: "right",
                  fontSize: "11px",
                  fontWeight: "bold",
                }}
              >
                Price (₹)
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
                CGST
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
                SGST
              </th>
              <th
                style={{
                  border: "1px solid #ddd",
                  padding: "10px 8px",
                  textAlign: "right",
                  fontSize: "11px",
                  fontWeight: "bold",
                }}
              >
                Total (₹)
              </th>
            </tr>
          </thead>
          <tbody>
            {validItems.length > 0 ? (
              validItems.map((item, index) => {
                console.log(validItems);
                const qty = parseFloat(item.qty) || 0;
                const price = parseFloat(item.price) || 0;
                const total = (qty * price).toFixed(2);

                return (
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
                        fontSize: "11px",
                        fontWeight: "500",
                      }}
                    >
                      {item.itemName || ""}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        fontSize: "10px",
                        color: "#666",
                      }}
                    >
                      {item.itemDescription || "-"}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        textAlign: "center",
                        fontSize: "11px",
                      }}
                    >
                      {item.code || "-"}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        textAlign: "center",
                        fontSize: "11px",
                        fontWeight: "500",
                      }}
                    >
                      {qty}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        textAlign: "center",
                        fontSize: "11px",
                      }}
                    >
                      {item.units || "pcs"}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        textAlign: "right",
                        fontSize: "11px",
                        fontWeight: "500",
                      }}
                    >
                      {price.toFixed(2)}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        textAlign: "center",
                        fontSize: "11px",
                      }}
                    >
                      {item.cgst || "0%"}
                      {console.log(item.code)}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        textAlign: "center",
                        fontSize: "11px",
                      }}
                    >
                      {item.sgst || "0%"}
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
                      {total}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan="9"
                  style={{
                    border: "1px solid #ddd",
                    padding: "20px",
                    textAlign: "center",
                    fontSize: "12px",
                    color: "#999",
                    fontStyle: "italic",
                  }}
                >
                  No items added to this quotation
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Financial Summary and Additional Information */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "25px",
          marginBottom: "25px",
        }}
      >
        {/* Comments and Additional Info */}
        <div>
          {comments && (
            <div
              style={{
                border: "1px solid #e0e0e0",
                borderRadius: "6px",
                padding: "15px",
                marginBottom: "15px",
              }}
            >
              <h4
                style={{
                  fontSize: "12px",
                  fontWeight: "bold",
                  color: "#162c53ff",
                  margin: "0 0 8px 0",
                }}
              >
                Comments:
              </h4>
              <div style={{ fontSize: "11px", lineHeight: "1.5" }}>
                {comments}
              </div>
            </div>
          )}

          {emailRecipients && (
            <div
              style={{
                border: "1px solid #e0e0e0",
                borderRadius: "6px",
                padding: "15px",
                marginBottom: "15px",
              }}
            >
              <h4
                style={{
                  fontSize: "12px",
                  fontWeight: "bold",
                  color: "#162c53ff",
                  margin: "0 0 8px 0",
                }}
              >
                Email Recipients:
              </h4>
              <div style={{ fontSize: "11px" }}>{emailRecipients}</div>
            </div>
          )}
        </div>

        {/* Financial Summary */}
        <div
          style={{
            border: "2px solid #162c53ff",
            borderRadius: "8px",
            padding: "20px",
            backgroundColor: "#f8f9fa",
          }}
        >
          <h3
            style={{
              fontSize: "16px",
              fontWeight: "bold",
              color: "#162c53ff",
              margin: "0 0 15px 0",
              textAlign: "center",
              borderBottom: "1px solid #162c53ff",
              paddingBottom: "8px",
            }}
          >
            Quotation Summary
          </h3>

          <div style={{ marginBottom: "12px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "8px 0",
                borderBottom: "1px solid #e0e0e0",
              }}
            >
              <span style={{ fontSize: "12px", fontWeight: "500" }}>
                Total (before tax):
              </span>
              <span style={{ fontSize: "12px", fontWeight: "600" }}>
                ₹ {calculateTotalBeforeTax ? calculateTotalBeforeTax() : "0.00"}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "8px 0",
                borderBottom: "1px solid #e0e0e0",
              }}
            >
              <span style={{ fontSize: "12px", fontWeight: "500" }}>
                Total Tax:
              </span>
              <span style={{ fontSize: "12px", fontWeight: "600" }}>
                ₹ {calculateTotalTax ? calculateTotalTax() : "0.00"}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px 0",
                borderTop: "2px solid #162c53ff",
                marginTop: "8px",
              }}
            >
              <span
                style={{
                  fontSize: "16px",
                  fontWeight: "bold",
                  color: "#162c53ff",
                }}
              >
                Grand Total:
              </span>
              <span
                style={{
                  fontSize: "18px",
                  fontWeight: "bold",
                  color: "#162c53ff",
                }}
              >
                ₹ {calculateTotalAfterTax ? calculateTotalAfterTax() : "0.00"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Terms and Conditions */}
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
          Terms & Conditions
        </h3>
        <div style={{ fontSize: "10px", lineHeight: "1.6", color: "#444" }}>
          <p style={{ margin: "0 0 5px 0" }}>
            <strong>a.</strong> Price basis: Ex-works VEAPL Bengaluru
          </p>
          <p style={{ margin: "0 0 5px 0" }}>
            <strong>b.</strong> Production lead time: 10 Working days from date
            of receipt of Purchase order along with material & necessary
            documents.
          </p>
          <p style={{ margin: "0 0 5px 0" }}>
            <strong>c.</strong> Payment terms: 100% Against Delivery.
          </p>
          <p style={{ margin: "0 0 5px 0" }}>
            <strong>d.</strong> Taxes: GST @18% Extra
          </p>
          <p style={{ margin: "0 0 5px 0" }}>
            <strong>e.</strong> Quotation validity: 15 days
          </p>
          <p style={{ margin: "0 0 5px 0" }}>
            <strong>f.</strong> All materials for the assembly should be
            provided by customer
          </p>
          <p style={{ margin: "0 0 5px 0" }}>
            <strong>g.</strong> Any change in assembly procedure shall result
            into revision in quotation.
          </p>
          <p style={{ margin: "0 0 5px 0" }}>
            <strong>h.</strong> Packaging: carton box, worthy for surface
            transport.
          </p>
          <p style={{ margin: "0 0 5px 0" }}>
            <strong>i.</strong> Above quotations are based on current
            understanding of the processes and information available.
          </p>
          <p style={{ margin: "0 0 5px 0" }}>
            <strong>j.</strong> Order to be placed on Velankani Information
            Systems Private Limited 01, 138 And 144/2, Rajapura Village, Jigani
            Hobli, Anekal Taluk, Bengaluru Urban, Karnataka, 560105.
          </p>
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          borderTop: "2px solid #162c53ff",
          paddingTop: "15px",
          textAlign: "center",
          fontSize: "10px",
          color: "#666",
        }}
      >
        <div style={{ marginBottom: "5px" }}>
          <strong>Thank you for your business!</strong>
        </div>
        <div>
          This is a computer generated quotation and does not require a
          signature.
        </div>
        <div style={{ marginTop: "10px", fontSize: "9px" }}>
          For any queries, please contact us at the above mentioned details.
        </div>
      </div>
    </div>
  );
};

export default PDFTemplate;