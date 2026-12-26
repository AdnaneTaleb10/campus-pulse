import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import ClientLayout from "./layouts/client/ClientLayout";

import Home from "./pages/client/Home";
import Events from "./pages/client/Events";
import EventDetails from "./pages/client/EventDetails";
import Apply from "./pages/client/Apply";

import AdminLogin from "./pages/client/Login";

function AdminDashboard() {
  return <h1 className="text-3xl font-bold text-primary">Admin Dashboard</h1>;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public website */}
        <Route element={<ClientLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route path="/apply" element={<Apply />} />
        </Route>

        {/* Admin */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
