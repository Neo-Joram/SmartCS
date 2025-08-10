import { useContext } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import "./App.css";
import { AppContext } from "./appProvider";
import { ThemeProvider } from "./contexts/ThemeContext";
import {
  Approvals,
  Claim,
  Dashboard,
  DrClaim,
  DrHome,
  DrProfile,
  Feedbacks,
  Files,
  FileDemo,
  GiveFeedback,
  HospitalReports,
  Hospitals,
  HspDashboard,
  Overview,
  Reports,
  SecurityInfo,
  Settings,
  Users,
} from "./outlets";
import {
  AdminLayout,
  Authentication,
  DriverLayout,
  HospitalLayout,
  LandingPage,
} from "./screens";

function App() {
  const { auth, contextHolder } = useContext(AppContext);

  return (
    <ThemeProvider>
      <div className="App">
        {contextHolder}
        <Routes>
          {auth.isAuth && auth.role === "ADMIN" && (
            <Route path="/" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="home" element={<Dashboard />} />
              <Route path="users" element={<Users />} />
              <Route path="hospitals" element={<Hospitals />} />
              <Route path="claims" element={<Claim />} />
              <Route path="files" element={<Files />} />
              <Route path="file-demo" element={<FileDemo />} />
              <Route path="reports" element={<Reports />} />
              <Route path="feedbacks" element={<Feedbacks />} />
            </Route>
          )}

          {auth.isAuth && auth.role === "HOSPITAL" && (
            <Route path="/" element={<HospitalLayout />}>
              <Route index element={<HspDashboard />} />
              <Route path="home" element={<HspDashboard />} />
              <Route path="approvals" element={<Approvals />} />
              <Route path="reports" element={<HospitalReports />} />
            </Route>
          )}

          {auth.isAuth && auth.role === ("DRIVER" || "PASSENGER") && (
            <Route path="/" element={<DriverLayout />}>
              <Route index element={<DrHome />} />
              <Route path="home" element={<DrHome />} />
              <Route path="claims" element={<DrClaim />} />
              <Route path="profile" element={<DrProfile />}>
                <Route index element={<Overview />} />
                <Route path="Overview" element={<Overview />} />
                <Route path="security-info" element={<SecurityInfo />} />
                <Route path="settings" element={<Settings />} />
                <Route path="give-feedback" element={<GiveFeedback />} />
              </Route>
            </Route>
          )}

          {!auth.isAuth && <Route path="/" element={<LandingPage />} />}
          {!auth.isAuth && <Route path="/auth" element={<Authentication />} />}

          {!auth.isAuth && (
            <Route path="*" element={<Navigate to="/" replace />} />
          )}

          <Route path="*" element={"Not found"} />
        </Routes>
      </div>
    </ThemeProvider>
  );
}

export default App;
