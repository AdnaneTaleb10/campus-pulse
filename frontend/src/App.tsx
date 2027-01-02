import { lazy, Suspense, type ReactNode } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import LoadState from "./components/shared/LoadState";
import PageErrorBoundary from "./components/shared/PageErrorBoundary";
import { ToastProvider } from "./components/shared/Toast";

import ClientLayout from "./layouts/client/ClientLayout";

// Most visitors arrive here, so it comes with the first download.
import Home from "./pages/client/Home";

// Every other page is downloaded when it is opened.
const ClientEvents = lazy(() => import("./pages/client/C_Events"));
const EventDetails = lazy(() => import("./pages/client/EventDetails"));
const Apply = lazy(() => import("./pages/client/Apply"));
const AdminLogin = lazy(() => import("./pages/client/Login"));

const AdminLayout = lazy(() => import("./layouts/admin/AdminLayout"));
const Departments = lazy(() => import("./pages/admin/Departments"));
const DepartmentDetails = lazy(() => import("./pages/admin/DepartmentDetails"));
const DepartmentEvents = lazy(() => import("./pages/admin/DepartmentEvents"));
const Members = lazy(() => import("./pages/admin/Members"));
const AdminEvents = lazy(() => import("./pages/admin/A_Events"));
const Applications = lazy(() => import("./pages/admin/Applications"));
const ActivityLogs = lazy(() => import("./pages/admin/ActivityLogs"));
const Dashboard = lazy(() => import("./pages/admin/Dashboard"));

function PageLoader({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();

  return (
    <PageErrorBoundary resetKey={pathname}>
      <Suspense
        fallback={
          <LoadState error="" onRetry={() => window.location.reload()} />
        }
      >
        {children}
      </Suspense>
    </PageErrorBoundary>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <PageLoader>
            <Routes>
              {/* Public website */}
              <Route element={<ClientLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/events" element={<ClientEvents />} />
                <Route path="/events/:id" element={<EventDetails />} />
                <Route path="/apply" element={<Apply />} />
              </Route>

              {/* Admin authentication */}
              <Route path="/admin/login" element={<AdminLogin />} />

              {/* Admin */}
              <Route path="/admin" element={<AdminLayout />}>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="departments" element={<Departments />} />
                <Route path="departments/:id" element={<DepartmentDetails />} />
                <Route
                  path="departments/:id/events"
                  element={<DepartmentEvents />}
                />
                <Route path="members" element={<Members />} />
                <Route path="events" element={<AdminEvents />} />
                <Route path="applications" element={<Applications />} />
                <Route path="activity-logs" element={<ActivityLogs />} />
              </Route>

              {/* Unknown routes */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </PageLoader>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
