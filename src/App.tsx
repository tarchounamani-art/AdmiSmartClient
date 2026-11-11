//import React from "react";
import { Routes, Route } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Admin_Dashboard from "./pages/dashboard/admin/Admin_Dashboard";
import Candidat_Dashboard from "./pages/dashboard/candidat/Candidat_Dashboard";
import "./i18n/i18n";  // Import the i18n configuration
import PrivateRoute from "./components/PrivateRoute";
import Unauthorized from "./pages/Unauthorized";
import Terms from "./pages/terms";
import Privacy from "./pages/Privacy";


function App() {
  return (
    <>


      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        {/* Admin routes */}
        <Route element={<PrivateRoute allowedRoles={["ADMIN"]} />}>
          <Route path="/admin" element={<Admin_Dashboard />} />
        </Route>
        {/* Candidat routes */}
        <Route element={<PrivateRoute allowedRoles={["CANDIDAT"]} />}>
          <Route path="/candidat" element={<Candidat_Dashboard />} />
        </Route>

        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
      </Routes>


      <ToastContainer position="top-right" autoClose={500} />
    </>
  );
}

export default App; 