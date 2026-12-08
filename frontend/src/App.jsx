import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import BookAppointmentPage from "./pages/BookAppointmentPage";
import MyAppointmentsPage from "./pages/MyAppointmentsPage";

const DoctorPanel = lazy(() => import("./pages/DoctorPanel"));

function AppRoutes() {
  const { token, role } = useAuth();
  return (
    <div className="app-shell">
      {token && <NavBar />}
      <main className={token ? "app-main" : "auth-main"}>
        <Routes>
          <Route path="/" element={token ? <Navigate to={role === "doctor" ? "/doctor" : "/book"} replace /> : <LoginPage />} />
          <Route path="/book" element={<ProtectedRoute allowedRole="patient"><BookAppointmentPage /></ProtectedRoute>} />
          <Route path="/my-appointments" element={<ProtectedRoute allowedRole="patient"><MyAppointmentsPage /></ProtectedRoute>} />
          <Route path="/doctor" element={<ProtectedRoute allowedRole="doctor"><Suspense fallback={<div className="page-wrap"><div className="skeleton large" /></div>}><DoctorPanel /></Suspense></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
export default function App() {
  return <AuthProvider><BrowserRouter><AppRoutes /></BrowserRouter></AuthProvider>;
}
