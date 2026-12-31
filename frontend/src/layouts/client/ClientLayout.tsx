import { Outlet } from "react-router-dom";
import Footer from "../../components/Footer";
import Navbar from "../../components/Navbar";


function ClientLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50 font-sans text-slate-900 antialiased">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default ClientLayout;
