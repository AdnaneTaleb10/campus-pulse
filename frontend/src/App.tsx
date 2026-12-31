
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import ClientLayout from "./layouts/client/ClientLayout";

import Home from "./pages/client/Home";
import ClientEvents from "./pages/client/C_Events";
import EventDetails from "./pages/client/EventDetails";
import Apply from "./pages/client/Apply";
import AdminLogin from "./pages/client/Login";

import Departments from "./pages/admin/Departments";
import DepartmentDetails from "./pages/admin/DepartmentDetails";
import DepartmentEvents from "./pages/admin/DepartmentEvents";
import Members from "./pages/admin/Members";
import AdminEvents from "./pages/admin/A_Events";
import Applications from "./pages/admin/Applications";
import ActivityLogs from "./pages/admin/ActivityLogs";
import Dashboard from "./pages/admin/Dashboard";

import AdminLayout from "./layouts/admin/AdminLayout";

function App() {
  return (
      <BrowserRouter>
        <Routes>

          {/* Public website */}
          <Route element={<ClientLayout />}>
            <Route
                path="/"
                element={<Home />}
            />

            <Route
                path="/events"
                element={<ClientEvents />}
            />

            <Route
                path="/events/:id"
                element={<EventDetails />}
            />

            <Route
                path="/apply"
                element={<Apply />}
            />
          </Route>

          {/* Admin authentication */}
          <Route
              path="/admin/login"
              element={<AdminLogin />}
          />

          {/* Admin */}
          <Route
              path="/admin"
              element={<AdminLayout />}
          >

            <Route
                path="dashboard"
                element={<Dashboard />}
            />

            {/* Departments */}
            <Route
                path="departments"
                element={<Departments />}
            />

            <Route
                path="departments/:id"
                element={<DepartmentDetails />}
            />

            <Route
                path="departments/:id/events"
                element={<DepartmentEvents />}
            />

            {/* Members */}
            <Route
                path="members"
                element={<Members />}
            />

            {/* Events */}
            <Route
                path="events"
                element={<AdminEvents />}
            />

            {/* Applications */}
            <Route
                path="applications"
                element={<Applications />}
            />

            {/* Activity Logs */}
            <Route
                path="activity-logs"
                element={<ActivityLogs />}
            />
          </Route>

          {/* Unknown routes */}
          <Route
              path="*"
              element={<Navigate to="/" replace />}
          />

        </Routes>
      </BrowserRouter>
  );
}

export default App;