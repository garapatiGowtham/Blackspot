import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import FieldOfficerDashboard from './pages/FieldOfficerDashboard';
import PublicDashboard from './pages/PublicDashboard';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" />;
  }

  return children;
};

// Dashboard Router - redirects to appropriate dashboard based on role
const DashboardRouter = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  switch (user.role) {
    case 'admin':
      return <Navigate to="/admin" />;
    case 'field_officer':
      return <Navigate to="/field-officer" />;
    case 'public':
      return <Navigate to="/public" />;
    default:
      return <Navigate to="/login" />;
  }
};

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <div className="App">
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Dashboard Router */}
              <Route path="/" element={<DashboardRouter />} />
              
              {/* Protected Routes */}
              <Route
                path="/admin/*"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              
              <Route
                path="/field-officer/*"
                element={
                  <ProtectedRoute allowedRoles={['field_officer']}>
                    <FieldOfficerDashboard />
                  </ProtectedRoute>
                }
              />
              
              <Route
                path="/public/*"
                element={
                  <ProtectedRoute allowedRoles={['public']}>
                    <PublicDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Unauthorized */}
              <Route 
                path="/unauthorized" 
                element={
                  <div style={{ textAlign: 'center', marginTop: '100px' }}>
                    <h1>Access Denied</h1>
                    <p>You don't have permission to access this page.</p>
                  </div>
                } 
              />

              {/* 404 */}
              <Route 
                path="*" 
                element={
                  <div style={{ textAlign: 'center', marginTop: '100px' }}>
                    <h1>404 - Page Not Found</h1>
                  </div>
                } 
              />
            </Routes>
            
            <ToastContainer
              position="top-right"
              autoClose={3000}
              hideProgressBar={false}
              newestOnTop
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
            />
          </div>
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
