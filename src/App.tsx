//import React from "react";
import { Navigate, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Main, { LandingPage } from "./pages/client/main";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./i18n/i18n";  // Import the i18n configuration
import PrivateRoute from "./components/PrivateRoute";
import Unauthorized from "./pages/Unauthorized";
import Terms from "./pages/terms";
import Privacy from "./pages/Privacy";
import ConfigLangTest from "./pages/dashboard/admin/configs/ConfigLangTest";
import ConfigMainTest from "./pages/dashboard/admin/configs/ConfigMainTest";
import Dashboard from "./pages/dashboard/Dashboard";
import { AdminLanding } from "./pages/dashboard/admin/AdminLanding";
import CreateConfig from "./pages/dashboard/admin/configs/CreateLangConfig";
import CreateMainConfig from "./pages/dashboard/admin/configs/CreateMainConfig";
import ProgramManager from "./pages/dashboard/admin/configs/ProgramManager";
import ProfilePage from "./pages/dashboard/candidat/Profile/ProfilePage";
import LangTest from "./pages/dashboard/candidat/langTest/LangTest";
import BeginLangtest from "./pages/dashboard/candidat/langTest/BeginLangtest";
import TakeLangTest from "./pages/dashboard/candidat/langTest/TakeLangTest";
import MainTestDeviceCheck from "./pages/dashboard/candidat/mainTest/MainTestDeviceCheck";
import BeginMainTest from "./pages/dashboard/candidat/mainTest/BeginMainTest";
import MainTestSession from "./pages/dashboard/candidat/mainTest/MainTestSession";
import MainTestHistory from "./pages/dashboard/candidat/mainTest/MainTestHistory";
import MainTestEvaluationDetail from "./pages/dashboard/shared/MainTestEvaluationDetail";
import MainTestEvaluationLookup from "./pages/dashboard/shared/MainTestEvaluationLookup";


function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Main />}>
          <Route index element={<LandingPage />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Login />} />
        </Route>
        <Route path="/unauthorized" element={<Unauthorized />} />
        {/* Admin routes */}
        <Route path="/admin" element={<PrivateRoute allowedRoles={["ADMIN"]} />}>
          <Route element={<Dashboard role="ADMIN" />}>
            <Route index element={<AdminLanding />} />
            <Route path="configs/lang" element={<ConfigLangTest />} />
            <Route path="configs/lang/add" element={<CreateConfig />} />
            <Route path="configs/main" element={<ConfigMainTest />} />
            <Route path="configs/main/add" element={<CreateMainConfig />} />
            <Route path="configs/programs" element={<ProgramManager />} />
            <Route path="main-test-evaluations" element={<MainTestEvaluationLookup />} />
            <Route path="main-test-evaluations/:sessionId" element={<MainTestEvaluationDetail />} />
          </Route>
        </Route>
        {/* Candidat routes */}
        <Route path="/candidat" element={<PrivateRoute allowedRoles={["CANDIDAT"]} />}>
          <Route element={<Dashboard role="CANDIDAT" />}>
            <Route index element={<Navigate to="profile" replace />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="lang-test" element={<LangTest />} />
            <Route path="begin-lang-test" element={<BeginLangtest />} />
            <Route path="lang-test-session/:sessionId" element={<TakeLangTest />} />
            <Route path="main-test/device-check" element={<MainTestDeviceCheck />} />
            <Route path="main-test/device-check/:sessionId" element={<MainTestDeviceCheck />} />
            <Route path="begin-main-test" element={<BeginMainTest />} />
            <Route path="main-test-session/:sessionId" element={<MainTestSession />} />
            <Route path="main-test-history" element={<MainTestHistory />} />
            <Route path="main-test-history/:sessionId" element={<MainTestHistory />} />
            <Route path="main-test-evaluation/:sessionId" element={<MainTestEvaluationDetail />} />
          </Route>
        </Route>
        <Route path="/jury" element={<PrivateRoute allowedRoles={["JURY"]} />}>
          <Route element={<Dashboard role="JURY" />}>
            <Route index element={<Navigate to="evaluations" replace />} />
            <Route path="evaluations" element={<MainTestEvaluationLookup />} />
            <Route path="evaluations/:sessionId" element={<MainTestEvaluationDetail />} />
          </Route>
        </Route>

        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
      </Routes>


      <ToastContainer position="top-right" autoClose={500} />
    </>
  );
}

export default App; 