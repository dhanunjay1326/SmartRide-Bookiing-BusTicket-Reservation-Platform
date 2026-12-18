import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { SocketProvider } from './context/SocketContext.jsx';
import CustomerLayout from './components/layout/CustomerLayout.jsx';
import DashboardLayout from './components/layout/DashboardLayout.jsx';
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import SearchResults from './pages/SearchResults.jsx';
import BusDetails from './pages/BusDetails.jsx';
import RoutesPage from './pages/Routes.jsx';
import SeatSelection from './pages/SeatSelection.jsx';
import Checkout from './pages/Checkout.jsx';
import BookingSuccess from './pages/BookingSuccess.jsx';
import MyBookings from './pages/MyBookings.jsx';
import BookingDetails from './pages/BookingDetails.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminBookings from './pages/admin/AdminBookings.jsx';
import AdminBuses from './pages/admin/AdminBuses.jsx';
import AdminOperators from './pages/admin/AdminOperators.jsx';
import AdminCustomers from './pages/admin/AdminCustomers.jsx';
import AdminPayments from './pages/admin/AdminPayments.jsx';
import OperatorDashboard from './pages/operator/OperatorDashboard.jsx';
import OperatorBookings from './pages/operator/OperatorBookings.jsx';
import OperatorBuses from './pages/operator/OperatorBuses.jsx';
import OperatorRides from './pages/operator/OperatorRides.jsx';
import OperatorEarnings from './pages/operator/OperatorEarnings.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<CustomerLayout />}>
        <Route index element={<Home />} />
        <Route path="search" element={<SearchResults />} />
        <Route path="buses/:id" element={<BusDetails />} />
        <Route path="routes" element={<RoutesPage />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />

        <Route path="seats/:rideId" element={<ProtectedRoute><SeatSelection /></ProtectedRoute>} />
        <Route path="checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
        <Route path="booking-success/:id" element={<ProtectedRoute><BookingSuccess /></ProtectedRoute>} />
        <Route path="bookings" element={<ProtectedRoute roles={['customer']}><MyBookings /></ProtectedRoute>} />
        <Route path="bookings/:id" element={<ProtectedRoute><BookingDetails /></ProtectedRoute>} />
        <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><DashboardLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="buses" element={<AdminBuses />} />
        <Route path="operators" element={<AdminOperators />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="payments" element={<AdminPayments />} />
      </Route>

      <Route path="/operator" element={<ProtectedRoute roles={['operator']}><DashboardLayout /></ProtectedRoute>}>
        <Route index element={<OperatorDashboard />} />
        <Route path="bookings" element={<OperatorBookings />} />
        <Route path="buses" element={<OperatorBuses />} />
        <Route path="rides" element={<OperatorRides />} />
        <Route path="earnings" element={<OperatorEarnings />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <SocketProvider>
            <ScrollToTop />
            <AppRoutes />
          </SocketProvider>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
