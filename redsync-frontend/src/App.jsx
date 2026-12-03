import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import AuthLayout from './components/layout/AuthLayout'
import DashboardLayout from './components/layout/DashboardLayout'
import ProtectedRoute from './components/layout/ProtectedRoute'
import Welcome from './pages/Welcome'
import Home from './pages/Home'
import ComingSoon from './pages/ComingSoon'
import LoginChooser from './pages/auth/LoginChooser'
import DonorLogin from './pages/auth/DonorLogin'
import HospitalLogin from './pages/auth/HospitalLogin'
import DonorRegister from './pages/auth/DonorRegister'
import HospitalRegister from './pages/auth/HospitalRegister'
import HospitalForgotPassword from './pages/auth/HospitalForgotPassword'
import DonorDashboard from './pages/donor/DonorDashboard'
import DonorProfile from './pages/donor/DonorProfile'
import DonorRequests from './pages/donor/DonorRequests'
import DonorCamps from './pages/donor/DonorCamps'
import DonorHistory from './pages/donor/DonorHistory'
import HospitalDashboard from './pages/hospital/HospitalDashboard'
import HospitalStock from './pages/hospital/HospitalStock'
import HospitalCamps from './pages/hospital/HospitalCamps'
import HospitalRequests from './pages/hospital/HospitalRequests'
import AdminLayout from './components/layout/AdminLayout'
import AdminLogin from './pages/auth/AdminLogin'
import AdminApplications from './pages/admin/AdminApplications'

export default function App() {
  return (
    <Routes>
      {/* First page: no navbar */}
      <Route path="/" element={<Welcome />} />

      {/* Login and registration pages: no navbar */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginChooser />} />
        <Route path="/login/donor" element={<DonorLogin />} />
        <Route path="/login/hospital" element={<HospitalLogin />} />
        <Route path="/forgot-password" element={<HospitalForgotPassword />} />
        <Route path="/register/donor" element={<DonorRegister />} />
        <Route path="/register/hospital" element={<HospitalRegister />} />
        <Route path="/admin/login" element={<AdminLogin />} />
      </Route>

      {/* Admin pages (not linked from the public site) */}
      <Route element={<ProtectedRoute role="admin" />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminApplications />} />
          <Route path="/admin/applications" element={<AdminApplications />} />
          <Route path="/admin/*" element={<AdminApplications />} />
        </Route>
      </Route>

      {/* Donor pages: donor dashboard navbar */}
      <Route element={<ProtectedRoute role="donor" />}>
        <Route element={<DashboardLayout role="donor" />}>
          <Route path="/donor/dashboard" element={<DonorDashboard />} />
          <Route path="/donor/requests" element={<DonorRequests />} />
          <Route path="/donor/camps" element={<DonorCamps />} />
          <Route path="/donor/history" element={<DonorHistory />} />
          <Route path="/donor/profile" element={<DonorProfile />} />
          <Route path="/donor/alerts" element={<DonorProfile />} />
          <Route path="/donor/*" element={<ComingSoon />} />
        </Route>
      </Route>

      {/* Hospital pages: hospital dashboard navbar */}
      <Route element={<ProtectedRoute role="hospital" />}>
        <Route element={<DashboardLayout role="hospital" />}>
          <Route path="/hospital/dashboard" element={<HospitalDashboard />} />
          <Route path="/hospital/stock" element={<HospitalStock />} />
          <Route path="/hospital/camps" element={<HospitalCamps />} />
          <Route path="/hospital/requests" element={<HospitalRequests />} />
          <Route path="/hospital/*" element={<ComingSoon />} />
        </Route>
      </Route>

      {/* Public pages */}
      <Route element={<Layout />}>
        <Route path="/home" element={<Home />} />
        <Route path="*" element={<ComingSoon />} />
      </Route>
    </Routes>
  )
}