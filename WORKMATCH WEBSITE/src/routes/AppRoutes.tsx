import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Home } from '../pages/Home';
import { About } from '../pages/About';
import { HowItWorks } from '../pages/HowItWorks';
import { Contact } from '../pages/Contact';
import { Login } from '../pages/Login';
import { Register } from '../pages/Register';
import { OtpVerification } from '../pages/OtpVerification';
import { ForgotPassword } from '../pages/ForgotPassword';
import { ResetPassword } from '../pages/ResetPassword';
import { CustomerDashboard } from '../pages/CustomerDashboard';
import { WorkerDashboard } from '../pages/WorkerDashboard';
import { Categories } from '../pages/Categories';
import { WorkerList } from '../pages/WorkerList';
import { WorkerProfile } from '../pages/WorkerProfile';
import { BookingCreate } from '../pages/BookingCreate';
import { MyBookings } from '../pages/MyBookings';
import { BookingDetails } from '../pages/BookingDetails';
import { Chat } from '../pages/Chat';
import { Notifications } from '../pages/Notifications';
import { Wallet } from '../pages/Wallet';
import { CustomerProfile } from '../pages/CustomerProfile';
import { CustomerJobs } from '../pages/CustomerJobs';
import { JobCreate } from '../pages/JobCreate';
import { WorkerJobs } from '../pages/WorkerJobs';
import { WorkerBookings } from '../pages/WorkerBookings';
import { WorkerEarnings } from '../pages/WorkerEarnings';
import { WorkerDocuments } from '../pages/WorkerDocuments';
import { AdminRoute } from '../components/AdminRoute';
import { AdminLogin } from '../pages/admin/AdminLogin';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { AdminCustomers } from '../pages/admin/AdminCustomers';
import { AdminWorkers } from '../pages/admin/AdminWorkers';
import { AdminKyc } from '../pages/admin/AdminKyc';
import { AdminJobs } from '../pages/admin/AdminJobs';
import { AdminBookings } from '../pages/admin/AdminBookings';
import { AdminPayments } from '../pages/admin/AdminPayments';
import { AdminReviews } from '../pages/admin/AdminReviews';
import { AdminComplaints } from '../pages/admin/AdminComplaints';
import { AdminNotifications } from '../pages/admin/AdminNotifications';
import { AdminLogs } from '../pages/admin/AdminLogs';
import { AdminSettings } from '../pages/admin/AdminSettings';

export const AppRoutes = () => {
  const { user, role } = useAuth();

  return (
    <Routes>
      {/* 1. PUBLIC WEBSITE ROUTES (BEFORE LOGIN) */}
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/how-it-works" element={<HowItWorks />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/categories" element={<Categories />} />
      <Route path="/workers" element={<WorkerList />} />
      <Route path="/workers/:id" element={<WorkerProfile />} />
      <Route path="/jobs" element={<WorkerJobs />} />

      {/* 2. PUBLIC AUTH ROUTES */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/otp-verification" element={<OtpVerification />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* 3. CUSTOMER PORTAL ROUTES (AFTER LOGIN AS CUSTOMER) */}
      {user && role === 'customer' ? (
        <>
          <Route path="/customer/dashboard" element={<CustomerDashboard />} />
          <Route path="/customer/profile" element={<CustomerProfile />} />
          <Route path="/customer/bookings" element={<MyBookings />} />
          <Route path="/customer/jobs" element={<CustomerJobs />} />
          <Route path="/customer/jobs/create" element={<JobCreate />} />
          <Route path="/jobs/create" element={<JobCreate />} />
          <Route path="/bookings/create/:workerId" element={<BookingCreate />} />
          <Route path="/bookings/create" element={<BookingCreate />} />
          <Route path="/booking/:id" element={<BookingDetails />} />
          <Route path="/customer/bookings/:id" element={<BookingDetails />} />
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route path="/bookings" element={<MyBookings />} />
          <Route path="/customer/chat" element={<Chat />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/customer/notifications" element={<Notifications />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/customer/wallet" element={<Wallet />} />
          <Route path="/wallet" element={<Wallet />} />
          <Route path="/profile" element={<CustomerProfile />} />
          {/* Prevent customer from accessing worker portal */}
          <Route path="/worker/*" element={<Navigate to="/customer/dashboard" replace />} />
        </>
      ) : user && role === 'worker' ? (
        /* 4. WORKER PORTAL ROUTES (AFTER LOGIN AS WORKER) */
        <>
          <Route path="/worker/dashboard" element={<WorkerDashboard />} />
          <Route path="/worker/jobs" element={<WorkerJobs />} />
          <Route path="/worker/applications" element={<WorkerJobs />} />
          <Route path="/worker/bookings" element={<WorkerBookings />} />
          <Route path="/worker/earnings" element={<WorkerEarnings />} />
          <Route path="/worker/profile" element={<WorkerProfile />} />
          <Route path="/worker/kyc" element={<WorkerDocuments />} />
          <Route path="/worker/documents" element={<WorkerDocuments />} />
          <Route path="/worker/chat" element={<Chat />} />
          <Route path="/worker/notifications" element={<Notifications />} />
          {/* Prevent worker from accessing customer portal */}
          <Route path="/customer/*" element={<Navigate to="/worker/dashboard" replace />} />
        </>
      ) : user && role === 'admin' ? (
        /* 5. ADMIN PORTAL ROUTES (AFTER LOGIN AS ADMIN) */
        <>
          <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/customers" element={<AdminRoute><AdminCustomers /></AdminRoute>} />
          <Route path="/admin/workers" element={<AdminRoute><AdminWorkers /></AdminRoute>} />
          <Route path="/admin/kyc" element={<AdminRoute><AdminKyc /></AdminRoute>} />
          <Route path="/admin/jobs" element={<AdminRoute><AdminJobs /></AdminRoute>} />
          <Route path="/admin/bookings" element={<AdminRoute><AdminBookings /></AdminRoute>} />
          <Route path="/admin/payments" element={<AdminRoute><AdminPayments /></AdminRoute>} />
          <Route path="/admin/reviews" element={<AdminRoute><AdminReviews /></AdminRoute>} />
          <Route path="/admin/complaints" element={<AdminRoute><AdminComplaints /></AdminRoute>} />
          <Route path="/admin/notifications" element={<AdminRoute><AdminNotifications /></AdminRoute>} />
          <Route path="/admin/logs" element={<AdminRoute><AdminLogs /></AdminRoute>} />
          <Route path="/admin/settings" element={<AdminRoute><AdminSettings /></AdminRoute>} />
          {/* Prevent admin from accessing customer/worker portals */}
          <Route path="/customer/*" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/worker/*" element={<Navigate to="/admin/dashboard" replace />} />
        </>
      ) : (
        /* 6. UNAUTHENTICATED VISITOR REDIRECT FOR PROTECTED PORTAL ROUTES */
        <>
          <Route path="/customer/*" element={<Navigate to="/login" replace />} />
          <Route path="/worker/*" element={<Navigate to="/login" replace />} />
          <Route path="/admin/*" element={<Navigate to="/admin/login" replace />} />
          <Route path="/my-bookings" element={<Navigate to="/login" replace />} />
          <Route path="/bookings/*" element={<Navigate to="/login" replace />} />
          <Route path="/booking/*" element={<Navigate to="/login" replace />} />
          <Route path="/wallet" element={<Navigate to="/login" replace />} />
          <Route path="/chat" element={<Navigate to="/login" replace />} />
          <Route path="/notifications" element={<Navigate to="/login" replace />} />
          <Route path="/profile" element={<Navigate to="/login" replace />} />
          <Route path="/jobs/create" element={<Navigate to="/login" replace />} />
        </>
      )}

      {/* Fallback to Home if unknown route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
