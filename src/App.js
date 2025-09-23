

import "./App.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./Routes/ProtectedRoute";
import PublicRoute from "./Routes/PublicRoute";
import Login from "./Pages/Login/Login";
import Dashboard from "./Pages/Dashboard/Dashboard";
import { Layout } from "./Components/Layout";
import { useAuth } from "./Auth/AuthforJWT";
import CustomerManagement from "./Components/Customer";

import EmployeeManagement from "./Components/Employee";

import SupplierManagement from "./Components/Supplier";
import PurchaseRequestManagement from "./Components/PurchaseRequest";
import PurchaseOrderManagement from "./Components/PurchaseOrder";


// Import Layout CSS
import "./Styles/Layout.css";
import RegisterOverview from "./Pages/RegisterEnquiry/EnquiryOverview";
import DepartmentPage from "./Pages/Department/Department";

import "./index.css";

import ProductOverview from "./Pages/Product/ProductOverview";
import QuotationOverview from "./Pages/Quotations/QuotationsOverview";
import NewQuotation from "./Pages/Quotations/NewQuotation";
import ExcelParser from "./Pages/Excel/ExcelParser";

import PDFTemplate from "./Components/Quotations/PdfTemplate";
import EditQuotation from "./Pages/Quotations/EditQuotation";
import PurchaseOrderOverview from "./Pages/PurchaseOrderFromCustomer/Overview";
import NewPurchaseOrder from "./Pages/PurchaseOrderFromCustomer/New";
import EditPurchaseOrder from "./Pages/PurchaseOrderFromCustomer/Edit";



import ExternalWorkOrder from "./Components/ServiceWorkOrder";
import InternalWorkOrder from "./Components/ProductWorkOrder";
import AssemblyBOMManagement from "./Pages/Excel/AssemblyBOMManagment";

import WorkOrderFromCustomerOverview from "./Pages/WorkOrderFromCustomer/Overview";
import WorkOrderFromCustomerAddEdit from "./Pages/WorkOrderFromCustomer/AddEdit";
import WorkOrderFromCustomerPdf from "./Pages/WorkOrderFromCustomer/pdf";


import EditWorkOrderToSupplier from "./Pages/WorkOrderToSupplier/Edit";
import WorkOrderToSupplierOverview from "./Pages/WorkOrderToSupplier/Overview";
import NewWorkOrderToSupplier from "./Pages/WorkOrderToSupplier/New";
import WorkOrderToSupplierPDFTemplate from "./Pages/WorkOrderToSupplier/pdf";


import InwardForm from "./Components/Stores/InwardForm";
import Mrf from "./Components/Stores/Mrf";
import DeliveryChallan from "./Components/Stores/deliveryChallan";
import MIVManagement from "./Components/Stores/Miv";
import ShelfLifeItemTracker from "./Components/Stores/ShelfLifeItemTracker";
import RoleManagement from "./Components/Roles/";



import { ThemeProvider } from "./Contexts/ThemeContext";
import "./Styles/Theme.css";

const AppRoutes = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Default route → redirect based on authentication */}
      <Route
        path="/"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Public login route */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      {/* Protected dashboard route with Layout */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Protected production routes with Layout */}

      {/* Nested production routes */}

      <Route
        path="/customer"
        element={
          <ProtectedRoute>
            <Layout>
              <CustomerManagement />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/supplier"
        element={
          <ProtectedRoute>
            <Layout>
              <SupplierManagement />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/excel"
        element={
          <ProtectedRoute>
            <Layout>
              <ExcelParser />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/purchase-request"
        element={
          <ProtectedRoute>
            <Layout>
              <PurchaseRequestManagement />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/purchase-order-from-customer/overview"
        element={
          <ProtectedRoute>
            <Layout>
              <PurchaseOrderManagement />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/enquiryOverview"
        element={
          <ProtectedRoute>
            <Layout>
              <RegisterOverview></RegisterOverview>
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/employee"

        element={
          <ProtectedRoute>
            <Layout>
              <EmployeeManagement />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/department"
        element={
          <ProtectedRoute>
            <Layout>
              <DepartmentPage></DepartmentPage>
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/BOM/overview"
        element={
          <ProtectedRoute>
            <Layout>
              <AssemblyBOMManagement />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/MBOM/overview"
        element={
          <ProtectedRoute>
            <Layout>
              <ExcelParser />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/product"
        element={
          <ProtectedRoute>
            <Layout>
              <ProductOverview></ProductOverview>
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/quotation/overview"
        element={
          <ProtectedRoute>
            <Layout>
              <QuotationOverview></QuotationOverview>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/quotation/create"
        element={
          <ProtectedRoute>
            <Layout>
              <NewQuotation></NewQuotation>
              {/* <PDFTemplate></PDFTemplate> */}
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/quotation/edit"
        element={
          <ProtectedRoute>
            <Layout>
              <EditQuotation></EditQuotation>
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/external-work-order"
        element={
          <ProtectedRoute>
            <Layout>
              <ExternalWorkOrder />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/internal-work-order"
        element={
          <ProtectedRoute>
            <Layout>
              <InternalWorkOrder />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/purchase-order-to-supplier/overview"
        element={
          <ProtectedRoute>
            <Layout>
              <PurchaseOrderOverview></PurchaseOrderOverview>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/purchase-order-to-supplier/create"
        element={
          <ProtectedRoute>
            <Layout>
              <NewPurchaseOrder></NewPurchaseOrder>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/purchase-order-to-supplier/edit"
        element={
          <ProtectedRoute>
            <Layout>
              <EditPurchaseOrder />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/WorkOrder-from-customer/overview"
        element={
          <ProtectedRoute>
            <Layout>
              <WorkOrderFromCustomerOverview />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/WorkOrder-from-customer/add-edit"
        element={   
          <ProtectedRoute>
            <Layout>
              <WorkOrderFromCustomerAddEdit />  
            </Layout>
          </ProtectedRoute>
        }
      />  

      <Route
        path="/WorkOrder-from-customer/pdf"
        element={
          <ProtectedRoute>
            <Layout>
              <WorkOrderFromCustomerPdf />
            </Layout>
          </ProtectedRoute>
        }
      />

       <Route
        path="/WorkOrder-to-supplier/edit"
        element={
          <ProtectedRoute>
            <Layout>
              < EditWorkOrderToSupplier />
            </Layout>
          </ProtectedRoute>
        }
      />

        <Route
        path="/WorkOrder-to-supplier/Overview"
        element={
          <ProtectedRoute>
            <Layout>
              <WorkOrderToSupplierOverview />
            </Layout>
          </ProtectedRoute>
        }
      />
bbbb <Route
        path="/WorkOrder-to-supplier/New"
        element={
          <ProtectedRoute>
            <Layout>
              <NewWorkOrderToSupplier/>
            </Layout>
          </ProtectedRoute>
        }
      />


      <Route
        path="/WorkOrder-to-supplier/pdf"
        element={
          <ProtectedRoute>
            <Layout>
              <WorkOrderToSupplierPDFTemplate/>
            </Layout>
          </ProtectedRoute>
        }
      />

 
       {/* <Route
        path="/WorkOrder-to-supplier/WorkOrderToSupplierPage"
        element={
          <ProtectedRoute>
            <Layout>
              <WorkOrderToSupplierPage/>
            </Layout>
          </ProtectedRoute>
        }
      /> */}


      <Route
        path="/inward-form"
        element={
          <ProtectedRoute>
            <Layout>
              <InwardForm />
            </Layout>
          </ProtectedRoute>
        }
      />  

      <Route
        path="/stores/mrf"
        element={
          <ProtectedRoute>
            <Layout>
              <Mrf />
            </Layout>
          </ProtectedRoute>
        }
      />    

      <Route
        path="/stores/delivery-challan"
        element={
          <ProtectedRoute>
            <Layout>
              <DeliveryChallan />
            </Layout>
          </ProtectedRoute>
        }
      />    
      <Route
        path="/stores/miv"
        element={
          <ProtectedRoute>
            <Layout>
              <MIVManagement />
            </Layout>
          </ProtectedRoute>
        }
      />    
      <Route
        path="/stores/shelf-life-tracking"
        element={
          <ProtectedRoute>
            <Layout>
              <ShelfLifeItemTracker />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/role-management"
        element={
          <ProtectedRoute>
            <Layout>
              <RoleManagement />
            </Layout>
          </ProtectedRoute>
        }
      />    
   

      {/* Protected inventory routes with Layout */}

      {/* Protected reports routes with Layout */}

      {/* Fallback route → redirect based on authentication */}
      <Route
        path="*"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AppRoutes />
    </ThemeProvider>
  );
}

export default App;
