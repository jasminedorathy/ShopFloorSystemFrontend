import { Cross, X } from "lucide-react";
import { useState, useEffect, useRef } from "react";

const DynamicTable = ({ onDataChange, initialData = [] }) => {
  const hasInitialized = useRef(false);
  const originalItems = useRef([]); // Store original items from database
  const [rows, setRows] = useState([
    {
      id: 1,
      itemName: "",
      itemDescription: "",
      code: "",
      qty: "",
      units: "",
      price: "",
      cgst: "",
      sgst: "",
      preTaxPrice: "",
      isNew: true, // Track if this is a new item
      originalIndex: null, // Track original database ID/index
      isModified: false, // Track if existing item was modified
      ItemId: null, // No ItemId for new items initially
      taxId: null, // No Tax ID for new items initially
    },
  ]);

  // Initialize with data when initialData prop changes
  useEffect(() => {
    console.log("Initial data received:", initialData);
    if (initialData && initialData.length > 0 && !hasInitialized.current) {
      // Store original items for tracking changes
      originalItems.current = initialData.map((item, index) => ({
        ...item,
        originalIndex: index,
      }));

      // Only initialize once when we first receive initial data
      const initializedRows = initialData.map((item, index) => ({
        id: index + 1,
        itemName: item.itemName || "",
        itemDescription: item.itemDescription || "",
        code: item.code || "",
        qty: item.qty || "",
        units: item.units || "",
        price: item.price || "",
        cgst: item.cgst ? `${item.cgst}` : item.CGST ? `${item.CGST}` : "",
        sgst: item.sgst ? `${item.sgst}` : item.SGST ? `${item.SGST}` : "",
        preTaxPrice: "",
        isNew: false, // These are existing items from database
        originalIndex: index, // Track original position/ID
        isModified: false,
        dbId: item.ItemId || item.id || item.dbId, // Store database ID if available
        ItemId: item.ItemId || item.id || item.dbId, // Store ItemId for compatibility
        taxId: item.taxId || null, // Store Tax ID for updates
      }));
      setRows(initializedRows);
      hasInitialized.current = true;
    }
  }, [initialData]);

  // Notify parent component whenever rows change with change tracking
  useEffect(() => {
    if (onDataChange) {
      // Separate items by their change type
      const newItems = rows.filter(
        (row) => row.isNew && row.itemName && row.itemName.trim()
      );
      const modifiedItems = rows.filter((row) => !row.isNew && row.isModified);
      const deletedItems = originalItems.current.filter(
        (originalItem) =>
          !rows.some((row) => row.originalIndex === originalItem.originalIndex)
      );

      // Send both the current rows and change tracking info
      const changeData = {
        allRows: rows,
        changes: {
          new: newItems,
          modified: modifiedItems,
          deleted: deletedItems,
        },
      };

      onDataChange(rows, changeData);
    }
  }, [rows]); // Removed onDataChange from dependencies to prevent infinite loop

  // Check if all existing rows have item names
  const canAddNewRow = () => {
    if (rows.length === 0) return true;
    // Check that all existing rows have item names
    return rows.every((row) => row.itemName && row.itemName.trim() !== "");
  };

  console.log("Initial Data:", initialData);
  console.log("Current Rows:", rows);

  const addRow = () => {
    // Validate that all existing rows have item names before adding a new row
    if (!canAddNewRow()) {
      alert(
        "Please enter item names in all existing rows before adding a new item."
      );
      return;
    }

    const newRow = {
      id: rows.length + 1,
      itemName: "",
      itemDescription: "",
      code: "",
      qty: "",
      units: "",
      price: "",
      cgst: "",
      sgst: "",
      preTaxPrice: "",
      isNew: true, // Mark as new item
      originalIndex: null, // No original index for new items
      isModified: false,
      dbId: null, // No database ID yet
      ItemId: null, // No ItemId yet for new items
      taxId: null, // No Tax ID yet for new items
    };
    setRows([...rows, newRow]);
  };

  const removeRow = (indexToRemove) => {
    if (rows.length > 1) {
      const updatedRows = rows.filter((_, index) => index !== indexToRemove);
      // Re-assign IDs to maintain sequential order
      const reindexedRows = updatedRows.map((row, index) => ({
        ...row,
        id: index + 1,
      }));
      setRows(reindexedRows);
    }
  };

  const handleChange = (index, field, value) => {
    const updatedRows = [...rows];
    const oldValue = updatedRows[index][field];
    updatedRows[index][field] = value;

    // Mark as modified if it's an existing item and the value actually changed
    if (!updatedRows[index].isNew && oldValue !== value) {
      updatedRows[index].isModified = true;
    }

    setRows(updatedRows);
  };

  // Available units for dropdown
  const unitOptions = [
    "pcs",
    "kg",
    "g",
    "lbs",
    "oz",
    "m",
    "cm",
    "mm",
    "ft",
    "in",
    "l",
    "ml",
    "gal",
    "sqm",
    "sqft",
    "cuft",
    "set",
    "pair",
    "box",
    "roll",
    "sheet",
    "bundle",
    "pack",
    "tons",
    "nos",
  ];

  // Available tax rates for dropdown
  const taxOptions = [
    "0%",
    "0.1%",
    "0.25%",
    "3%",
    "5%",
    "6%",
    "12%",
    "18%",
    "28%",
  ];
  const styleForHeader = {
    backgroundColor: "rgba(236, 243, 255, 1)",
    position: "sticky",
    top: "0",
    zIndex: "10",
    padding: "12px 8px",
    fontWeight: "600",
    fontSize: "14px",
    textAlign: "center",
    borderBottom: "2px solid #ddd",
  };

  const inputStyle = {
    width: "100%",
    padding: "8px",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "14px",
    outline: "none",
    transition: "border-color 0.2s ease",
  };

  const buttonStyle = {
    padding: "6px",
    border: "none",
    borderRadius: "50%",
    backgroundColor: "#ff4757",
    color: "white",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginRight: "8px",
    transition: "background-color 0.2s ease",
  };

  const selectStyle = {
    width: "100%",
    padding: "8px",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "14px",
    outline: "none",
    transition: "border-color 0.2s ease",
    backgroundColor: "white",
    cursor: "pointer",
  };
  console.log("Rows State:", rows);
  return (
    // <div style={{ padding: "20px", backgroundColor: "#f8f9fa" }}>
    <div>
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "8px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid #eee",
            backgroundColor: "#fff",
          }}
        >
          <h3 style={{ margin: "0", color: "#333", fontSize: "18px" }}>
            Quotation Items
          </h3>
          <p style={{ margin: "4px 0 0 0", color: "#666", fontSize: "14px" }}>
            Add and manage items for this quotation
          </p>
        </div>

        {/* Scrollable Table Container */}
        <div
          style={{
            maxHeight: "500px",
            overflowY: "auto",
            overflowX: "auto",
            border: "1px solid #ddd",
            backgroundColor: "white",
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              minWidth: "800px", // Ensures horizontal scroll on small screens
            }}
          >
            <thead>
              <tr>
                <th style={styleForHeader}>Actions</th>
                <th style={styleForHeader}>Item Id</th>
                <th style={styleForHeader}>Item Name</th>
                <th style={styleForHeader}>Item Description</th>
                <th style={styleForHeader}>HSN/SAC Code</th>
                <th style={styleForHeader}>Quantity</th>
                <th style={styleForHeader}>Units</th>
                <th style={styleForHeader}>Price</th>
                <th style={styleForHeader}>CGST</th>
                <th style={styleForHeader}>SGST</th>
                <th style={styleForHeader}>Price Before Tax</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                
                <tr
                  key={row.id}
                  style={{
                    backgroundColor: index % 2 === 0 ? "#fff" : "#f8f9fa",
                    transition: "background-color 0.2s ease",
                  }}
                  onMouseEnter={(e) =>
                    (e.target.parentElement.style.backgroundColor = "#e3f2fd")
                  }
                  onMouseLeave={(e) =>
                    (e.target.parentElement.style.backgroundColor =
                      index % 2 === 0 ? "#fff" : "#f8f9fa")
                  }
                >
                  <td
                    style={{
                      padding: "12px 8px",
                      textAlign: "center",
                      minWidth: "80px",
                    }}
                  >
                    {rows.length > 1 && (
                      <button
                        style={buttonStyle}
                        onClick={() => removeRow(index)}
                        onMouseEnter={(e) =>
                          (e.target.style.backgroundColor = "#ff3742")
                        }
                        onMouseLeave={(e) =>
                          (e.target.style.backgroundColor = "#ff4757")
                        }
                        title="Remove item"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </td>
                  <td style={{ padding: "8px", minWidth: "100px" }}>
                    <input
                      style={inputStyle}
                      type="number"
                      value={row.id}
                      onChange={(e) =>
                        handleChange(index, "id", e.target.value)
                      }
                      onFocus={(e) => (e.target.style.borderColor = "#2196f3")}
                      onBlur={(e) => (e.target.style.borderColor = "#ddd")}
                      placeholder="Item ID"
                      readOnly="true"
                    />
                  </td>
                  <td style={{ padding: "8px", minWidth: "180px" }}>
                    <input
                      style={inputStyle}
                      type="text"
                      value={row.itemName}
                      onChange={(e) =>
                        handleChange(index, "itemName", e.target.value)
                      }
                      onFocus={(e) => (e.target.style.borderColor = "#2196f3")}
                      onBlur={(e) => (e.target.style.borderColor = "#ddd")}
                      placeholder="Item name"
                    />
                  </td>
                  <td style={{ padding: "8px", minWidth: "200px" }}>
                    <input
                      style={inputStyle}
                      type="text"
                      value={row.itemDescription}
                      onChange={(e) =>
                        handleChange(index, "itemDescription", e.target.value)
                      }
                      onFocus={(e) => (e.target.style.borderColor = "#2196f3")}
                      onBlur={(e) => (e.target.style.borderColor = "#ddd")}
                      placeholder="Item description"
                    />
                  </td>
                  <td style={{ padding: "8px", minWidth: "120px" }}>
                    <input
                      style={inputStyle}
                      type="text"
                      value={row.code}
                      onChange={(e) =>
                        handleChange(index, "code", e.target.value)
                      }
                      onFocus={(e) => (e.target.style.borderColor = "#2196f3")}
                      onBlur={(e) => (e.target.style.borderColor = "#ddd")}
                      placeholder="HSN/SAC Code"
                    />
                  </td>
                  <td style={{ padding: "8px", minWidth: "100px" }}>
                    <input
                      style={inputStyle}
                      type="number"
                      min="1"
                      value={row.qty}
                      onChange={(e) => {
                        const value = parseInt(e.target.value);
                        if (value > 0 || e.target.value === "") {
                          handleChange(index, "qty", e.target.value);
                        }
                      }}
                      onFocus={(e) => (e.target.style.borderColor = "#2196f3")}
                      onBlur={(e) => (e.target.style.borderColor = "#ddd")}
                      placeholder="Qty"
                    />
                  </td>
                  <td style={{ padding: "8px", minWidth: "100px" }}>
                    <select
                      style={selectStyle}
                      value={row.units}
                      onChange={(e) =>
                        handleChange(index, "units", e.target.value)
                      }
                      placeholder="Units,"
                      onFocus={(e) => (e.target.style.borderColor = "#2196f3")}
                      onBlur={(e) => (e.target.style.borderColor = "#ddd")}
                    >
                      {/* <option value="">Unit</option> */}
                      {unitOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td style={{ padding: "8px", minWidth: "120px" }}>
                    <input
                      style={inputStyle}
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={row.price}
                      onChange={(e) => {
                        const value = parseFloat(e.target.value);
                        if (value > 0 || e.target.value === "") {
                          handleChange(index, "price", e.target.value);
                        }
                      }}
                      onFocus={(e) => (e.target.style.borderColor = "#2196f3")}
                      onBlur={(e) => (e.target.style.borderColor = "#ddd")}
                      placeholder="Price"
                    />
                  </td>
                  {/* CGST */}
                  <td style={{ padding: "8px", minWidth: "100px" }}>
                    <select
                      style={selectStyle}
                      value={row.cgst}
                      onChange={(e) =>
                        handleChange(index, "cgst", e.target.value)
                      }
                      onFocus={(e) => (e.target.style.borderColor = "#2196f3")}
                      onBlur={(e) => (e.target.style.borderColor = "#ddd")}
                    >
                      {taxOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </td>

                  {/* SGST */}
                  <td style={{ padding: "8px", minWidth: "100px" }}>
                    <select
                      style={selectStyle}
                      value={row.sgst}
                      onChange={(e) =>
                        handleChange(index, "sgst", e.target.value)
                      }
                      onFocus={(e) => (e.target.style.borderColor = "#2196f3")}
                      onBlur={(e) => (e.target.style.borderColor = "#ddd")}
                    >
                      {taxOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td style={{ padding: "8px", minWidth: "120px" }}>
                    <input
                      style={{
                        ...inputStyle,
                        backgroundColor: "#f8f9fa",
                        cursor: "not-allowed",
                      }}
                      type="number"
                      step="0.01"
                      value={
                        row.qty && row.price
                          ? (
                              parseFloat(row.qty) * parseFloat(row.price)
                            ).toFixed(2)
                          : ""
                      }
                      readOnly
                      placeholder="Auto-calculated"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer with Add Button */}
        <div
          style={{
            padding: "16px 20px",
            borderTop: "1px solid #eee",
            backgroundColor: "#f8f9fa",
          }}
        >
          <button
            onClick={addRow}
            disabled={!canAddNewRow()}
            style={{
              padding: "10px  10px",
              backgroundColor: canAddNewRow() ? "rgb(12, 99, 127)" : "#ccc",
              color: "white",
              border: "none",
              borderRadius: "6px",
              fontSize: "14px",
              fontWeight: "500",
              cursor: canAddNewRow() ? "pointer" : "not-allowed",
              transition: "background-color 0.2s ease",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              opacity: canAddNewRow() ? 1 : 0.6,
            }}
            onMouseEnter={(e) => {
              if (canAddNewRow()) {
                e.target.style.backgroundColor = "rgba(9, 70, 90, 1)";
              }
            }}
            onMouseLeave={(e) => {
              if (canAddNewRow()) {
                e.target.style.backgroundColor = "rgb(12, 99, 127)";
              }
            }}
          >
            + Add Item
          </button>
          {!canAddNewRow() && (
            <div
              style={{
                marginTop: "8px",
                fontSize: "12px",
                color: "#ff6b6b",
                fontStyle: "italic",
              }}
            >
              Please enter item names in all existing rows to add more items.
            </div>
          )}
          <div
            style={{
              marginTop: "8px",
              fontSize: "12px",
              color: "#666",
            }}
          >
            Total Items: {rows.length}
          </div>
        </div>
      </div>
    </div>
  );
};
export default DynamicTable;
