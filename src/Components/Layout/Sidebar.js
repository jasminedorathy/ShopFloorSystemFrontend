import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Home,
  ShoppingCart,
  BarChart3,
  Users,
  FileText,
  ChevronRight,
  X,
  Star,
  Plus,
  Building2,
  HandPlatter,
} from "lucide-react";
import logo from "../../Assets/logo.png";

const Sidebar = () => {
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeSubmenu, setActiveSubmenu] = useState(null);
  const [hoveredItem, setHoveredItem] = useState(null);

  const sidebarStyles = {
    "--sidebar-collapsed-width": "64px",
    "--sidebar-expanded-width": "300px",
    "--submenu-width": "320px",
  };

  const menuItems = [
    {
      id: "home",
      icon: Home,
      label: "Home",
      hasSubmenu: false,
    },
    {
      id: "System Users",
      icon: Users,
      label: "System Users",
      hasSubmenu: true,

      submenu: {
        title: "System Users",
        description: "Manage Users and Employees from here",
        exploreLink: "System Users Management",
        pages: [
          { icon: Building2, label: "Departments Overview", starred: true },
          {icon:Building2,label:"Role Management Overview",starred:true},
          { icon: Users, label: "Employees Overview", starred: true },
        ],
        actions: [
          { icon: Building2, label: "Create new Department", starred: true },
          {icon:Building2,label:"Create new Role",starred:true},
          { icon: Users, label: "Create new Employee", starred: true },
        ],
      },
    },

    {
      id: "cus",
      icon: HandPlatter,
      label: "Customers & Suppliers",
      hasSubmenu: true,
      submenu: {
        title: "CUSTOMERS",
        description: "Manage Customer and Supplier related processes here",
        exploreLink: "Explore Customers & Suppliers",
        pages: [
          { icon: FileText, label: "Customer Overview", starred: true },
          { icon: FileText, label: "Supplier Overview", starred: true },
          { icon: FileText, label: "PRF Overview", starred: true },
          {
            icon: FileText,
            label: "Purchase Order to Supplier Overview",
            starred: true,
          },
          {
            icon: FileText,
            label: "Purchase Order from Customer Overview",
            starred: true,
          },
        ],
        actions: [
          { icon: FileText, label: "Create new Customer", starred: true },
          { icon: FileText, label: "Create new Supplier", starred: true },
          { icon: FileText, label: "Create new PRF", starred: true },
          {
            icon: FileText,
            label: "Create new Purchase Order to Supplier",
            starred: true,
          },
          {
            icon: FileText,
            label: "Create new Purchase Order from Customer",
            starred: true,
          },
        ],
      },
    },

    {
      id: "sales-purchase",
      icon: ShoppingCart,
      label: "Sales & Marketing",
      hasSubmenu: true,
      submenu: {
        title: "Sales & Purchase",
        description: "Sales and Purchase related documents and transactions.",
        exploreLink: "Explore Sales & Purchase",
        pages: [
          {
            icon: FileText,
            label: "Enquiry Overview",
            starred: true,
          },
          { icon: FileText, label: "Assembly BOM Overview", starred: true },
          { icon: FileText, label: "MBOM Overview", starred: true },
          { icon: FileText, label: "Quotation overview", starred: true },
        ],
        actions: [
          {
            icon: FileText,
            label: "Register an enquiry request",
            starred: true,
          },
          { icon: FileText, label: "Review enquiry request", starred: true },
          { icon: FileText, label: "Create Quotation", starred: true },
        ],
      },
    },
    {
      id: "npd",
      icon: FileText,
      label: "NPD",
      hasSubmenu: true,
      submenu: {
        title: "NPD",
        description: "Manage NPD related processes here",
        exploreLink: "Explore NPD",
        pages: [
          { icon: FileText, label: "Assembly BOM Overview", starred: true },
          { icon: FileText, label: "MBOM Overview", starred: true },
          { icon: FileText, label: "Product Overview", starred: true },
          {
            icon: FileText,
            label: "Work Order to Supplier Overview",
            starred: true,
          },
          {
            icon: FileText,
            label: "Work Order From Customer Overview",
            starred: true,
          },
        ],
        actions: [
          { icon: FileText, label: "Create new BOM", starred: true },
          { icon: FileText, label: "Create new MBOM", starred: true },
          { icon: FileText, label: "Create new Product", starred: true },
          {
            icon: FileText,
            label: "Create new WorkOrderToSupplier",
            starred: true,
          },
          {
            icon: FileText,
            label: "Create new WorkOrderFromCustomer",
            starred: true,
          },
        ],
      },
    },
    {
      id: "Store",
      icon: ShoppingCart,
      label: "Store",
      hasSubmenu: true,
      submenu: {
        title: "Store",
        description: "Store related activity and documentation",
        exploreLink: "Explore Store",
        pages: [
          {
            icon: FileText,
            label: "Inventory Overview",
            starred: true,
          },
        ],
        actions: [
          {
            icon: FileText,
            label: "Goods Recieved Note",
            starred: true,
          },
          {
            icon: FileText,
            label: "Material Request Form",
            starred: true,
          },
          {
            icon: FileText,
            label: "Material Issue Voucher",
            starred: true,
          },
          { icon: FileText, label: "Delivery Challan", starred: true },
          { icon: FileText, label: "Shelf Life Item Tracker", starred: true },
        ],
      },
    },
  ];

  const handleMenuClick = (item) => {
    if (item.hasSubmenu) {
      if (!isExpanded) {
        setIsExpanded(true);
        setActiveSubmenu(item.id);
      } else if (activeSubmenu === item.id) {
        setActiveSubmenu(null);
      } else {
        setActiveSubmenu(item.id);
      }
    } else {
      if (item.id === "home") {
        navigate("/dashboard");
      }
      if (!isExpanded) {
        setIsExpanded(true);
      }
    }
  };

  const handleToggle = () => {
    setIsExpanded(!isExpanded);
    if (!isExpanded) {
      setActiveSubmenu(null);
    }
  };

  const closeSubmenu = () => {
    setActiveSubmenu(null);
  };

  const createMenuItem = (item) => {
    const IconComponent = item.icon;
    const isActive = activeSubmenu === item.id;
    const isHovered = hoveredItem === item.id;

    return (
      <div key={item.id} className="mb-1">
        <button
          onClick={() => handleMenuClick(item)}
          onMouseEnter={() => setHoveredItem(item.id)}
          onMouseLeave={() => setHoveredItem(null)}
          className={`menu-item w-100 d-flex align-items-center px-3 py-3 text-start rounded-lg position-relative overflow-hidden ${
            isActive
              ? "bg-gradient-teal shadow-lg scale-105 glow-effect"
              : isHovered
              ? "bg-gray-700 scale-102 shadow"
              : ""
          }`}
          style={{
            border: "none",
            backgroundColor: isActive
              ? "transparent"
              : isHovered
              ? "var(--gray-700)"
              : "transparent",
            transition: "all 0.3s ease",
            transform: isActive
              ? "scale(1.05)"
              : isHovered
              ? "scale(1.02)"
              : "scale(1)",
          }}
        >
          <div
            className={`position-absolute inset-0 bg-gradient-teal opacity-0 ${
              isHovered && !isActive ? "shimmer-effect animate-shimmer" : ""
            }`}
            style={{
              opacity: isHovered && !isActive ? 0.3 : 0,
              transition: "opacity 0.3s ease",
            }}
          />

          <IconComponent
            size={20}
            className={`flex-shrink-0 z-10 ${
              isActive
                ? "text-white animate-bounce-in"
                : isHovered
                ? "text-teal-400 scale-110"
                : "text-gray-300"
            }`}
            style={{
              transition: "all 0.3s ease",
              transform: isActive
                ? "scale(1)"
                : isHovered
                ? "scale(1.1)"
                : "scale(1)",
            }}
          />

          {isExpanded && (
            <>
              <span
                className={`ms-3 text-sm fw-medium z-10 ${
                  isActive
                    ? "text-white"
                    : isHovered
                    ? "text-white"
                    : "text-gray-200"
                }`}
                style={{ transition: "all 0.3s ease" }}
              >
                {item.label}
              </span>

              {item.hasSubmenu && (
                <ChevronRight
                  size={16}
                  className={`ms-auto z-10 ${
                    isActive
                      ? "rotate-90 text-white"
                      : isHovered
                      ? "text-teal-400 rotate-45"
                      : "text-gray-400"
                  }`}
                  style={{
                    transition: "all 0.3s ease",
                    transform: isActive
                      ? "rotate(90deg)"
                      : isHovered
                      ? "rotate(45deg) translateX(0.25rem)"
                      : "rotate(0deg)",
                  }}
                />
              )}
            </>
          )}

          {isActive && (
            <div
              className="position-absolute start-0 top-0 bottom-0 animate-fade-in"
              style={{
                width: "4px",
                backgroundColor: "white",
                borderRadius: "0 2px 2px 0",
              }}
            />
          )}

          {isHovered && !isActive && (
            <div
              className="position-absolute start-0 top-0 bottom-0"
              style={{
                width: "2px",
                backgroundColor: "var(--teal-400)",
                borderRadius: "0 2px 2px 0",
                transition: "all 0.3s ease",
              }}
            />
          )}
        </button>
      </div>
    );
  };

  const createSubmenuPage = (page, index) => {
    const PageIcon = page.icon;
    return (
      <div
        key={index}
        className="d-flex align-items-center p-3 rounded-lg text-decoration-none position-relative overflow-hidden animate-fade-in-up"
        style={{
          animationDelay: `${index * 50}ms`,
          transition: "all 0.3s ease",
          color: "var(--gray-200)",
          cursor: "pointer",
        }}
        onClick={() => {
          if (page.label === "Enquiry Overview") {
            navigate("/enquiryOverview");
            // handleToggle();
          } else if (page.label === "Assembly BOM Overview") {
            navigate("/BOM/Overview");
          } else if (page.label === "MBOM Overview") {
            navigate("/MBOM/Overview");
          } else if (page.label === "Employees Overview") {
            navigate("/employee");
          } else if (page.label === "Departments Overview") {
            navigate("/department");
          } else if (page.label === "Role Management Overview") {
            navigate("/role-management");
          }
          else if (page.label === "Quotation overview") {
            navigate("/quotation/overview");
          } else if (page.label === "Product Overview") {
            navigate("/product");
          } else if (page.label === "Product WorkOrder") {
            navigate("/work-order");
          } else if (page.label === "Customer Overview") {
            navigate("/customer");
          } else if (page.label === "Supplier Overview") {
            navigate("/supplier");
          } else if (page.label === "PRF Overview") {
            navigate("/purchase-request");
          } else if (page.label === "Purchase Order to Supplier Overview") {
            navigate("/purchase-order-to-supplier/overview");
          } else if (page.label === "Purchase Order from Customer Overview") {
            navigate("/purchase-order-from-customer/overview");
          } else if (page.label === "Work Order to Supplier Overview") {
            navigate("/WorkOrder-to-supplier/overview");
          } else if (page.label === "Work Order From Customer Overview") {
            navigate("/WorkOrder-from-customer/overview");
          } else if (page.onClick) {
            page.onClick();
          }
        }}
        onMouseEnter={(e) => {
          e.target.style.backgroundColor = "var(--gray-800)";
          e.target.style.color = "white";
          const pageIcon = e.target.querySelector(".page-icon");
          const pageText = e.target.querySelector(".page-text");
          const pageChevron = e.target.querySelector(".page-chevron");
          if (pageIcon) pageIcon.style.transform = "scale(1.1) rotate(12deg)";
          if (pageText) pageText.style.transform = "translateX(0.25rem)";
          if (pageChevron) {
            pageChevron.style.opacity = "1";
            pageChevron.style.transform = "translateX(0.5rem)";
          }
        }}
        onMouseLeave={(e) => {
          e.target.style.backgroundColor = "transparent";
          e.target.style.color = "var(--gray-200)";
          const pageIcon = e.target.querySelector(".page-icon");
          const pageText = e.target.querySelector(".page-text");
          const pageChevron = e.target.querySelector(".page-chevron");
          if (pageIcon) pageIcon.style.transform = "scale(1) rotate(0deg)";
          if (pageText) pageText.style.transform = "translateX(0)";
          if (pageChevron) {
            pageChevron.style.opacity = "0";
            pageChevron.style.transform = "translateX(0)";
          }
        }}
      >
        <PageIcon
          size={16}
          className="text-teal-400 page-icon z-10"
          style={{ transition: "all 0.3s ease" }}
        />
        <span
          className="text-sm flex-1 ms-3 page-text z-10"
          style={{ transition: "all 0.3s ease" }}
        >
          {page.label}
        </span>
        {/* {page.starred && (
          <Star
            size={12}
            className="text-yellow-400 fill-current animate-pulse z-10 me-2"
          />
        )} */}
        <ChevronRight
          size={12}
          className="text-gray-500 page-chevron z-10"
          style={{
            opacity: 0,
            transition: "all 0.3s ease",
          }}
        />
      </div>
    );
  };

  const createSubmenuAction = (action, index) => {
    const ActionIcon = action.icon;
    return (
      <div
        key={index}
        className="d-flex align-items-center p-3 rounded-lg text-decoration-none position-relative overflow-hidden animate-fade-in-up"
        style={{
          animationDelay: `${(index + 5) * 50}ms`,
          transition: "all 0.3s ease",
          color: "var(--gray-200)",
          cursor: "pointer",
        }}
        tabIndex={0}
        role="button"
        onClick={() => {
          if (action.label === "Create new BOM") {
            navigate("/BOM/Overview");
          } else if (action.label === "Create new MBOM") {
            navigate("/MBOM/Overview");
          } else if (action.label === "Create new Department") {
            navigate("/department");
          } else if (action.label === "Create new Employee") {
            navigate("/employee");
          } else if (action.label === "Create new Role") {
            navigate("/role-management");
          }

          else if (action.label === "Register an enquiry request") {
            navigate("/enquiryOverview");
          } else if (action.label === "Review enquiry request") {
            navigate("/enquiryOverview");
          } else if (action.label === "Create Quotation") {
            navigate("/quotation/overview");
          } else if (action.label === "Create new Customer") {
            navigate("/customer");
          } else if (action.label === "Create new Supplier") {
            navigate("/supplier");
          } else if (action.label === "Create new PRF") {
            navigate("/purchase-request");
          } else if (action.label === "Create new Purchase Order to Supplier") {
            navigate("/purchase-order-to-supplier/overview");
          } else if (action.label === "Create new Purchase Order from Customer") {
            navigate("/purchase-order-from-customer/overview");
          } else if (action.label === "Create new Product") {
            navigate("/product");
          } else if (action.label === "Create new WorkOrderToSupplier") {
            navigate("/WorkOrder-to-supplier/add-edit");
          } else if (action.label === "Create new WorkOrderFromCustomer") {
            navigate("/WorkOrder-from-customer/add-edit");
          } else if (action.label === "Goods Recieved Note") {
            navigate("/inward-form");
          } else if (action.label === "Material Request Form") {
            navigate("/stores/mrf");
          } else if (action.label === "Delivery Challan") {
            navigate("/stores/delivery-challan");

          }else if (action.label === "Material Issue Voucher") {
            navigate("/stores/miv");
          }else if (action.label === "Shelf Life Item Tracker") {
            navigate("/stores/shelf-life-tracking");
          }


           else if (action.onClick) {
            action.onClick();
          }
        }}
        onMouseEnter={(e) => {
          e.target.style.backgroundColor = "var(--gray-800)";
          e.target.style.color = "white";
          const actionPlus = e.target.querySelector(".action-plus");
          const actionIcon = e.target.querySelector(".action-icon");
          const actionText = e.target.querySelector(".action-text");
          if (actionPlus)
            actionPlus.style.transform = "scale(1.1) rotate(180deg)";
          if (actionIcon)
            actionIcon.style.transform = "scale(1.1) rotate(12deg)";
          if (actionText) actionText.style.transform = "translateX(0.25rem)";
        }}
        onMouseLeave={(e) => {
          e.target.style.backgroundColor = "transparent";
          e.target.style.color = "var(--gray-200)";
          const actionPlus = e.target.querySelector(".action-plus");
          const actionIcon = e.target.querySelector(".action-icon");
          const actionText = e.target.querySelector(".action-text");
          if (actionPlus) actionPlus.style.transform = "scale(1) rotate(0deg)";
          if (actionIcon) actionIcon.style.transform = "scale(1) rotate(0deg)";
          if (actionText) actionText.style.transform = "translateX(0)";
        }}
      >
        <div
          className="w-5 h-5 bg-green-500 rounded-full d-flex align-items-center justify-content-center action-plus z-10 glow-effect me-3"
          style={{
            transition: "all 0.3s ease",
            backgroundColor: "var(--green-500)",
          }}
        >
          <Plus size={12} className="text-white" />
        </div>
        <ActionIcon
          size={16}
          className="text-green-400 action-icon z-10 me-3"
          style={{ transition: "all 0.3s ease" }}
        />
        <span
          className="text-sm flex-1 action-text z-10"
          style={{ transition: "all 0.3s ease" }}
        >
          {action.label}
        </span>
        {/* {action.starred && (
          <Star
            size={12}
            className="text-yellow-400 fill-current animate-pulse z-10"
          />
        )} */}
      </div>
    );
  };

  return (
    <div
      className="d-flex min-vh-100 bg-gradient-primary"
      style={sidebarStyles}
    >
      {/* Mobile Overlay - Now works for both mobile and desktop */}
      {isExpanded && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100"
          onClick={() => {
            setIsExpanded(false);
            setActiveSubmenu(null);
          }}
          onTouchEnd={() => {
            setIsExpanded(false);
            setActiveSubmenu(null);
          }}
          style={{
            backgroundColor: "rgba(0, 0, 0, 0.3)",
            zIndex: 999,
            backdropFilter: "blur(2px)",
          }}
          role="button"
          tabIndex={0}
          aria-label="Close sidebar"
        />
      )}

      {/* Main Sidebar */}
      <div
        className={`sidebar-container ${
          isExpanded ? "sidebar-expanded" : "sidebar-collapsed"
        } position-absolute top-0 bottom-0 start-0 d-lg-block`}
        style={{
          width: isExpanded
            ? "var(--sidebar-expanded-width)"
            : "var(--sidebar-collapsed-width)",
          zIndex: 1001,
        }}
      >
        <div
          className={`d-flex align-items-center p-4 border-bottom border-gray-700 ${
            !isExpanded ? "justify-content-center" : "justify-content-between"
          }`}
        >
          <div className="d-flex align-items-center">
            {/* <button
              onClick={handleToggle}
              className="btn p-2 rounded-lg text-white hover-lift d-flex align-items-center justify-content-center"
              style={{
                backgroundColor: "transparent",
                border: "none",
                transition: "all 0.2s ease",
                width: "40px",
                height: "40px",
              }}
              aria-label={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
            > */}

            <img
              src={logo}
              alt="SFCS Logo"
              className="w-full h-full object-contain p-1"
              onClick={handleToggle}
              style={{ height: 50, width: 50 }}
            />

            {/* </button> */}
            {isExpanded && (
              <span
                className="fw-bold text-lg text-white ms-3 animate-fade-in"
                style={{ fontSize: "25px" }}
              >
                SFCS - Jigani
              </span>
            )}
          </div>
        </div>

        <nav className="mt-4 px-2">{menuItems.map(createMenuItem)}</nav>
      </div>

      {/* Submenu Panel - Now appears on LEFT */}
      {activeSubmenu && isExpanded && (
        <div
          className="submenu-panel animate-slide-in position-fixed top-0 bottom-0 d-lg-block bg-gray-900"
          style={{
            left: "var(--sidebar-expanded-width)",
            width: "var(--submenu-width)",
            zIndex: 1000,
            borderRight: "1px solid var(--gray-700)",
          }}
        >
          <div className="p-4 h-100 overflow-auto">
            <div className="d-flex align-items-center justify-content-between mb-4">
              <div className="d-flex align-items-center">
                <div className="w-8 h-8 bg-gradient-teal rounded-lg d-flex align-items-center justify-content-center me-3">
                  <FileText size={18} className="text-white" />
                </div>
                <h2 className="h5 fw-semibold text-white mb-0">
                  {
                    menuItems.find((item) => item.id === activeSubmenu)?.submenu
                      ?.title
                  }
                </h2>
              </div>
              <button
                onClick={closeSubmenu}
                className="btn p-2 rounded-lg text-white hover-lift"
                style={{
                  backgroundColor: "transparent",
                  border: "none",
                  transition: "all 0.2s ease",
                }}
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-gray-400 text-sm mb-4 leading-relaxed">
              {
                menuItems.find((item) => item.id === activeSubmenu)?.submenu
                  ?.description
              }
            </p>

            <div className="mb-4">
              <a
                className="text-teal-400 text-sm text-decoration-none d-flex align-items-center"
                style={{ transition: "all 0.2s ease" }}
                onMouseEnter={(e) => {
                  e.target.style.color = "var(--teal-500)";
                  const chevron = e.target.querySelector(".chevron");
                  if (chevron) chevron.style.transform = "translateX(0.25rem)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.color = "var(--teal-400)";
                  const chevron = e.target.querySelector(".chevron");
                  if (chevron) chevron.style.transform = "translateX(0)";
                }}
              >
                <span>
                  {
                    menuItems.find((item) => item.id === activeSubmenu)?.submenu
                      ?.exploreLink
                  }
                </span>
                <ChevronRight
                  size={14}
                  className="ms-2 chevron"
                  style={{ transition: "transform 0.2s ease" }}
                />
              </a>
            </div>

            <div className="mb-4">
              <h3 className="text-xs fw-semibold text-gray-400 mb-3 uppercase tracking-wider">
                PAGES
              </h3>
              <div className="space-y-1">
                {menuItems
                  .find((item) => item.id === activeSubmenu)
                  ?.submenu?.pages?.map(createSubmenuPage)}
              </div>
            </div>

            <div>
              <h3 className="text-xs fw-semibold text-gray-400 mb-3 uppercase tracking-wider">
                ACTIONS
              </h3>
              <div className="space-y-1">
                {menuItems
                  .find((item) => item.id === activeSubmenu)
                  ?.submenu?.actions?.map(createSubmenuAction)}
              </div>
            </div>
          </div>
        </div>
      )}

      <div
        className="flex-fill overflow-auto bg-gradient-primary"
        style={{
          marginLeft:
            activeSubmenu && isExpanded
              ? "calc(var(--sidebar-expanded-width) + var(--submenu-width))"
              : isExpanded
              ? "var(--sidebar-expanded-width)"
              : "var(--sidebar-collapsed-width)",
          transition: "margin-left 0.3s ease",
        }}
      ></div>
    </div>
  );
};

export default Sidebar;
