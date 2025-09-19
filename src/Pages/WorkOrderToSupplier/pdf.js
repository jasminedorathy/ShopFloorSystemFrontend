// import React from "react";
// import logo from "../../Assets/logo.png";

// const WorkOrderToSupplierPDFTemplate = ({ workOrder, items = [] }) => {
//   const formatDate = (dateString) => {
//     if (!dateString) return "N/A";
//     return new Date(dateString).toLocaleDateString("en-IN", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//     });
//   };

//   const formatCurrency = (amount) => {
//     return new Intl.NumberFormat("en-IN", {
//       style: "currency",
//       currency: "INR",
//     }).format(amount || 0);
//   };

//   const getStatusStyle = (status) => {
//     const styles = {
//       Completed: { color: "#389e0d", backgroundColor: "#f6ffed", borderColor: "#b7eb8f" },
//       Inactive: { color: "#d46b08", backgroundColor: "#fff7e6", borderColor: "#ffd591" },
//       Active: { color: "#096dd9", backgroundColor: "#e6f7ff", borderColor: "#91d5ff" },
//     };
//     const defaultStyle = { color: "#595959", backgroundColor: "#fafafa", borderColor: "#d9d9d9" };
//     const style = styles[status] || defaultStyle;

//     return {
//       fontWeight: "600",
//       padding: '2px 8px',
//       borderRadius: '4px',
//       border: `1px solid ${style.borderColor}`,
//       ...style
//     };
//   };

//   const getSafeValue = (path, defaultValue = "N/A") => {
//     const value = path.split('.').reduce((acc, part) => acc && acc[part], workOrder);
//     return value || defaultValue;
//   };

//   return (
//     <div style={{ fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif", padding: "20px", backgroundColor: "#fff", fontSize: "12px", color: '#333' }}>
//       <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "3px solid #162c53ff", paddingBottom: "15px", marginBottom: "20px" }}>
//         <div style={{ display: "flex", alignItems: "center" }}>
//           <img src={logo} alt="Company Logo" style={{ height: "80px", marginRight: "20px" }} />
//           <div>
//             <div style={{ fontSize: "20px", fontWeight: "bold", color: "#162c53ff", marginBottom: "5px" }}>Velankani Information Systems</div>
//             <div style={{ fontSize: "14px", fontWeight: "600" }}>#43, Electronics City, Phase 1, Hosur Main Road, Bengaluru, Karnataka 560100</div>
//             <div style={{ fontSize: "12px", marginTop: "5px" }}>GSTIN: 29AABCV0552G1ZF</div>
//           </div>
//         </div>
//         <div style={{ textAlign: "right" }}>
//           <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "#162c53ff", margin: "0 0 10px 0" }}>WORK ORDER</h1>
//           <div style={{ fontSize: "12px" }}><strong>WO Number:</strong> {getSafeValue('WorkOrderNo')}</div>
//           <div style={{ fontSize: "12px", color: "#555" }}><strong>Date:</strong> {formatDate(getSafeValue('CreatedAt'))}</div>
//         </div>
//       </div>

//       <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "25px" }}>
//         <div style={{ border: "1px solid #e0e0e0", borderRadius: "6px", padding: "15px" }}>
//           <h3 style={{ fontSize: "14px", fontWeight: "bold", color: "#162c53ff", margin: "0 0 10px 0", borderBottom: "1px solid #ddd", paddingBottom: "5px" }}>Supplier Details</h3>
//           <p style={{ margin: "0 0 8px 0", fontSize: "12px" }}><strong>{getSafeValue('Supplier.SupplierName')}</strong></p>
//           <p style={{ margin: "0 0 8px 0", fontSize: "12px" }}>{getSafeValue('Supplier.SupplierLocation')}</p>
//           <p style={{ margin: "0 0 8px 0", fontSize: "12px" }}><strong>Contact:</strong> {getSafeValue('Supplier.ContactNumber')}</p>
//           <p style={{ margin: "0 0 8px 0", fontSize: "12px" }}><strong>Email:</strong> {getSafeValue('Supplier.Email')}</p>
//         </div>
//         <div style={{ border: "1px solid #e0e0e0", borderRadius: "6px", padding: "15px", backgroundColor: "#f8f9fa" }}>
//           <h3 style={{ fontSize: "14px", fontWeight: "bold", color: "#162c53ff", margin: "0 0 10px 0", borderBottom: "1px solid #ddd", paddingBottom: "5px" }}>Work Order Information</h3>
//           <p style={{ margin: "0 0 8px 0", fontSize: "12px" }}><strong>PO Reference:</strong> {getSafeValue('PoId')}</p>
//           <p style={{ margin: "0 0 8px 0", fontSize: "12px" }}><strong>Created By:</strong> {getSafeValue('CreatedBy')}</p>
//           <p style={{ margin: "0 0 8px 0", fontSize: "12px" }}><strong>Deal Owner:</strong> {getSafeValue('DealOwner')}</p>
//           <p style={{ margin: "0 0 8px 0", fontSize: "12px" }}><strong>Status:</strong> <span style={getStatusStyle(getSafeValue('Status'))}>{getSafeValue('Status')}</span></p>
//         </div>
//       </div>

//       {items && items.length > 0 ? (
//         <div style={{ marginBottom: "25px" }}>
//           <h3 style={{ fontSize: "16px", fontWeight: "bold", color: "#162c53ff", margin: "0 0 15px 0", borderBottom: "2px solid #ddd", paddingBottom: "8px" }}>Item Details</h3>
//           <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
//             <thead>
//               <tr style={{ backgroundColor: "#162c53ff", color: "white" }}>
//                 <th style={{ border: "1px solid #ddd", padding: "10px", textAlign: "left", fontWeight: "bold" }}>#</th>
//                 <th style={{ border: "1px solid #ddd", padding: "10px", textAlign: "left", fontWeight: "bold" }}>Item</th>
//                 <th style={{ border: "1px solid #ddd", padding: "10px", textAlign: "left", fontWeight: "bold" }}>Description</th>
//                 <th style={{ border: "1px solid #ddd", padding: "10px", textAlign: "center", fontWeight: "bold" }}>Qty</th>
//                 <th style={{ border: "1px solid #ddd", padding: "10px", textAlign: "right", fontWeight: "bold" }}>Price (₹)</th>
//                 <th style={{ border: "1px solid #ddd", padding: "10px", textAlign: "right", fontWeight: "bold" }}>Total (₹)</th>
//               </tr>
//             </thead>
//             <tbody>
//               {items.map((item, index) => (
//                 <tr key={index} style={{ backgroundColor: index % 2 === 0 ? "#f9f9f9" : "white" }}>
//                   <td style={{ border: "1px solid #ddd", padding: "10px" }}>{index + 1}</td>
//                   <td style={{ border: "1px solid #ddd", padding: "10px" }}><strong>{item.ItemName || ""}</strong></td>
//                   <td style={{ border: "1px solid #ddd", padding: "10px" }}>{item.Description || "-"}</td>
//                   <td style={{ border: "1px solid #ddd", padding: "10px", textAlign: "center" }}>{item.Quantity || 0}</td>
//                   <td style={{ border: "1px solid #ddd", padding: "10px", textAlign: "right" }}>{formatCurrency(item.Price)}</td>
//                   <td style={{ border: "1px solid #ddd", padding: "10px", textAlign: "right", fontWeight: "bold" }}>{formatCurrency((item.Quantity || 0) * (item.Price || 0))}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       ) : (
//         <div style={{ marginBottom: "25px", border: "1px dashed #ccc", borderRadius: "6px", padding: "30px", textAlign: "center", color: "#888" }}>
//           No items are associated with this work order.
//         </div>
//       )}

//       <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "20px", marginBottom: "25px" }}>
//         <div>
//           {getSafeValue('TermsAndConditions', null) && <>
//             <h3 style={{ fontSize: "16px", fontWeight: "bold", color: "#162c53ff", margin: "0 0 15px 0", borderBottom: "2px solid #ddd", paddingBottom: "8px" }}>Terms & Conditions</h3>
//             <p style={{ fontSize: '11px', whiteSpace: 'pre-wrap', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>{getSafeValue('TermsAndConditions')}</p>
//           </>}
//           {getSafeValue('Comments', null) && <>
//             <h3 style={{ fontSize: "16px", fontWeight: "bold", color: "#162c53ff", marginTop: '15px', borderBottom: "2px solid #ddd", paddingBottom: "8px" }}>Comments</h3>
//             <p style={{ fontSize: '11px', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>{getSafeValue('Comments')}</p>
//           </>}
//         </div>
//         <div style={{ border: "1px solid #162c53ff", borderRadius: "8px", padding: "15px", backgroundColor: "#f8f9fa" }}>
//           <h3 style={{ fontSize: "14px", fontWeight: "600", color: "#162c53ff", textAlign: "center" }}>Financial Summary</h3>
//           <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", padding: "4px 0", fontSize: '14px' }}>
//             <span>Subtotal:</span>
//             <span>{formatCurrency(items.reduce((acc, item) => acc + (item.Quantity || 0) * (item.Price || 0), 0))}</span>
//           </div>
//           <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", padding: "4px 0", fontSize: '14px' }}>
//             <span>Tax Amount:</span>
//             <span>{formatCurrency(getSafeValue('TaxAmount'))}</span>
//           </div>
//           <div style={{ display: "flex", justifyContent: "space-between", borderTop: "2px solid #162c53ff", marginTop: '10px', padding: '10px', fontWeight: 'bold', fontSize: '18px', color: '#162c53ff' }}>
//             <span>Grand Total:</span>
//             <span>{formatCurrency(getSafeValue('GrandTotal'))}</span>
//           </div>
//         </div>
//       </div>

//       <div style={{ borderTop: "2px solid #162c53ff", paddingTop: "15px", marginTop: "30px", textAlign: "center", fontSize: "10px", color: "#666" }}>
//         <p>This is a computer-generated document. No signature is required.</p>
//         <p>For any queries, please contact us at info@velankani.com | +91 80 4242 5555</p>
//       </div>
//     </div>
//   );
// };

// export default WorkOrderToSupplierPDFTemplate;










import React from "react";
import logo from "../../Assets/logo.png";

const WorkOrderToSupplierPDFTemplate = ({ workOrder, items = [] }) => {
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount || 0);
  };

  const getStatusStyle = (status) => {
    const styles = {
      Completed: { color: "#389e0d", backgroundColor: "#f6ffed", borderColor: "#b7eb8f" },
      Inactive: { color: "#d46b08", backgroundColor: "#fff7e6", borderColor: "#ffd591" },
      Active: { color: "#096dd9", backgroundColor: "#e6f7ff", borderColor: "#91d5ff" },
    };
    const defaultStyle = { color: "#595959", backgroundColor: "#fafafa", borderColor: "#d9d9d9" };
    const style = styles[status] || defaultStyle;

    return {
      fontWeight: "600",
      padding: '2px 8px',
      borderRadius: '4px',
      border: `1px solid ${style.borderColor}`,
      ...style
    };
  };

  const getSafeValue = (path, defaultValue = "N/A") => {
    const value = path.split('.').reduce((acc, part) => acc && acc[part], workOrder);
    return value || defaultValue;
  };

  return (
    <div style={{ fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif", padding: "20px", backgroundColor: "#fff", fontSize: "12px", color: '#333' }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "3px solid #162c53ff", paddingBottom: "15px", marginBottom: "20px" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <img src={logo} alt="Company Logo" style={{ height: "80px", marginRight: "20px" }} />
          <div>
            <div style={{ fontSize: "20px", fontWeight: "bold", color: "#162c53ff", marginBottom: "5px" }}>Velankani Information Systems</div>
            <div style={{ fontSize: "14px", fontWeight: "600" }}>#43, Electronics City, Phase 1, Hosur Main Road, Bengaluru, Karnataka 560100</div>
            <div style={{ fontSize: "12px", marginTop: "5px" }}>GSTIN: 29AABCV0552G1ZF</div>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "#162c53ff", margin: "0 0 10px 0" }}>WORK ORDER</h1>
          <div style={{ fontSize: "12px" }}><strong>WO Number:</strong> {getSafeValue('WorkOrderNo')}</div>
          <div style={{ fontSize: "12px", color: "#555" }}><strong>Date:</strong> {formatDate(getSafeValue('CreatedAt'))}</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "25px" }}>
        <div style={{ border: "1px solid #e0e0e0", borderRadius: "6px", padding: "15px" }}>
          <h3 style={{ fontSize: "14px", fontWeight: "bold", color: "#162c53ff", margin: "0 0 10px 0", borderBottom: "1px solid #ddd", paddingBottom: "5px" }}>Supplier Details</h3>
          <p style={{ margin: "0 0 8px 0", fontSize: "12px" }}><strong>{getSafeValue('Supplier.SupplierName')}</strong></p>
          <p style={{ margin: "0 0 8px 0", fontSize: "12px" }}>{getSafeValue('Supplier.SupplierLocation')}</p>
          <p style={{ margin: "0 0 8px 0", fontSize: "12px" }}><strong>Contact:</strong> {getSafeValue('Supplier.ContactNumber')}</p>
          <p style={{ margin: "0 0 8px 0", fontSize: "12px" }}><strong>Email:</strong> {getSafeValue('Supplier.Email')}</p>
        </div>
        <div style={{ border: "1px solid #e0e0e0", borderRadius: "6px", padding: "15px", backgroundColor: "#f8f9fa" }}>
          <h3 style={{ fontSize: "14px", fontWeight: "bold", color: "#162c53ff", margin: "0 0 10px 0", borderBottom: "1px solid #ddd", paddingBottom: "5px" }}>Work Order Information</h3>
          <p style={{ margin: "0 0 8px 0", fontSize: "12px" }}><strong>PO Reference:</strong> {getSafeValue('PoId')}</p>
          <p style={{ margin: "0 0 8px 0", fontSize: "12px" }}><strong>Created By:</strong> {getSafeValue('CreatedBy')}</p>
          <p style={{ margin: "0 0 8px 0", fontSize: "12px" }}><strong>Deal Owner:</strong> {getSafeValue('DealOwner')}</p>
          <p style={{ margin: "0 0 8px 0", fontSize: "12px" }}><strong>Status:</strong> <span style={getStatusStyle(getSafeValue('Status'))}>{getSafeValue('Status')}</span></p>
        </div>
      </div>

      {items && items.length > 0 ? (
        <div style={{ marginBottom: "25px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: "bold", color: "#162c53ff", margin: "0 0 15px 0", borderBottom: "2px solid #ddd", paddingBottom: "8px" }}>Item Details</h3>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
            <thead>
              <tr style={{ backgroundColor: "#162c53ff", color: "white" }}>
                <th style={{ border: "1px solid #ddd", padding: "10px", textAlign: "left", fontWeight: "bold" }}>#</th>
                <th style={{ border: "1px solid #ddd", padding: "10px", textAlign: "left", fontWeight: "bold" }}>Item</th>
                <th style={{ border: "1px solid #ddd", padding: "10px", textAlign: "left", fontWeight: "bold" }}>Description</th>
                <th style={{ border: "1px solid #ddd", padding: "10px", textAlign: "center", fontWeight: "bold" }}>Qty</th>
                <th style={{ border: "1px solid #ddd", padding: "10px", textAlign: "right", fontWeight: "bold" }}>Price (₹)</th>
                <th style={{ border: "1px solid #ddd", padding: "10px", textAlign: "right", fontWeight: "bold" }}>Total (₹)</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={index} style={{ backgroundColor: index % 2 === 0 ? "#f9f9f9" : "white" }}>
                  <td style={{ border: "1px solid #ddd", padding: "10px" }}>{index + 1}</td>
                  <td style={{ border: "1px solid #ddd", padding: "10px" }}><strong>{item.ItemName || ""}</strong></td>
                  <td style={{ border: "1px solid #ddd", padding: "10px" }}>{item.Description || "-"}</td>
                  <td style={{ border: "1px solid #ddd", padding: "10px", textAlign: "center" }}>{item.Quantity || 0}</td>
                  <td style={{ border: "1px solid #ddd", padding: "10px", textAlign: "right" }}>{formatCurrency(item.Price)}</td>
                  <td style={{ border: "1px solid #ddd", padding: "10px", textAlign: "right", fontWeight: "bold" }}>{formatCurrency((item.Quantity || 0) * (item.Price || 0))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ marginBottom: "25px", border: "1px dashed #ccc", borderRadius: "6px", padding: "30px", textAlign: "center", color: "#888" }}>
          No items are associated with this work order.
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "20px", marginBottom: "25px" }}>
        <div>
          {getSafeValue('TermsAndConditions', null) && <>
            <h3 style={{ fontSize: "16px", fontWeight: "bold", color: "#162c53ff", margin: "0 0 15px 0", borderBottom: "2px solid #ddd", paddingBottom: "8px" }}>Terms & Conditions</h3>
            <p style={{ fontSize: '11px', whiteSpace: 'pre-wrap', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>{getSafeValue('TermsAndConditions')}</p>
          </>}
          {getSafeValue('Comments', null) && <>
            <h3 style={{ fontSize: "16px", fontWeight: "bold", color: "#162c53ff", marginTop: '15px', borderBottom: "2px solid #ddd", paddingBottom: "8px" }}>Comments</h3>
            <p style={{ fontSize: '11px', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>{getSafeValue('Comments')}</p>
          </>}
        </div>
        <div style={{ border: "1px solid #162c53ff", borderRadius: "8px", padding: "15px", backgroundColor: "#f8f9fa" }}>
          <h3 style={{ fontSize: "14px", fontWeight: "600", color: "#162c53ff", textAlign: "center" }}>Financial Summary</h3>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", padding: "4px 0", fontSize: '14px' }}>
            <span>Subtotal:</span>
            <span>{formatCurrency(items.reduce((acc, item) => acc + (item.Quantity || 0) * (item.Price || 0), 0))}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", padding: "4px 0", fontSize: '14px' }}>
            <span>Tax Amount:</span>
            <span>{formatCurrency(getSafeValue('TaxAmount'))}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", borderTop: "2px solid #162c53ff", marginTop: '10px', padding: '10px', fontWeight: 'bold', fontSize: '18px', color: '#162c53ff' }}>
            <span>Grand Total:</span>
            <span>{formatCurrency(getSafeValue('GrandTotal'))}</span>
          </div>
        </div>
      </div>

      <div style={{ borderTop: "2px solid #162c53ff", paddingTop: "15px", marginTop: "30px", textAlign: "center", fontSize: "10px", color: "#666" }}>
        <p>This is a computer-generated document. No signature is required.</p>
        <p>For any queries, please contact us at <a href="mailto:info@velankani.com">info@velankani.com</a> | +91 80 4242 5555</p>
      </div>
    </div>
  );
};

export default WorkOrderToSupplierPDFTemplate;
