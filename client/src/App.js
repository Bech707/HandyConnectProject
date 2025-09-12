import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import Register from './components/Register';
import Home from './components/Home';
import ClientDashboard from './components/client/ClientDashboard';
import ProviderDashboard from './components/provider/ProviderDashboard';
import AdminDashboard from './components/admin/AdminDashboard';
import TaskBrowser from './components/client/TaskBrowser';
import PostTask from './components/client/PostTask';
import ClientBookingsList from './components/client/BookingsList';
import ProviderBookingsList from './components/provider/BookingsList';
import ClientProfile from './components/client/Profile';
import ProviderProfile from './components/provider/Profile';
import ProviderManagement from './components/admin/ProviderManagement';
import ClientManagement from './components/admin/ClientManagement';
import TaskManagement from './components/admin/TaskManagement';
import CategoryManagement from './components/admin/CategoryManagement';
import Statistics from './components/admin/Statistics';
import './App.css';
import TaskBrowserClient from './components/client/TaskBrowser';
import TaskDetail from './components/TaskDetail';
import TaskDetailOwnerPage from './components/client/ClientTaskDetail';

// Loading Spinner Component
const LoadingSpinner = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
      <p className="mt-4 text-gray-600">Loading...</p>
    </div>
  </div>
);

// Protected Route Component
const ProtectedRoute = ({ children, requireAdmin, requireProvider }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const token = localStorage.getItem('token');
  
  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated || !token) {
    return <Navigate to="/login" replace />;
  }

  // Check for admin requirement
  if (requireAdmin && user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  // Check for provider requirement
  if (requireProvider && user?.role !== 'provider') {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

// Dashboard Redirect Component
const DashboardRedirect = () => {
  const { user } = useAuth();

  if (user?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }
  if (user?.role === 'provider') {
    return <Navigate to="/provider" replace />;
  }
  return <Navigate to="/client" replace />;
};

// Public Route Component (redirect if authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }
  
  if (isAuthenticated) {
    // Redirect admin users to admin dashboard
    if (user?.role === 'admin') {
      return <Navigate to="/admin" replace />;
    }
    // Redirect regular users to main dashboard
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Main App Component
function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route 
              path="/login" 
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              } 
            />
            <Route 
              path="/register" 
              element={
                <PublicRoute>
                  <Register />
                </PublicRoute>
              } 
            />

            
            <Route path='tasks' element={<TaskBrowserClient/>} />
            <Route path='task/detail/:id' element={<TaskDetail/>} />

            <Route path="/provider" element={<ProtectedRoute requireProvider={true}><ProviderDashboard /></ProtectedRoute>}>
              <Route index element={<ProviderDashboard />} />
              <Route path="dashboard" element={<ProviderDashboard />} />
              <Route path="tasks/browse" element={<TaskBrowser />} />
              <Route path="profile" element={<ProviderProfile />} />
              <Route path="bookings" element={<ProviderBookingsList />} />
              <Route path="messages" element={<div>Messages</div>} />
              <Route path="settings" element={<div>Settings</div>} />
            </Route>

            <Route path="/client">
              <Route path="" element={<ProtectedRoute><ClientDashboard /></ProtectedRoute>} />
              <Route path="dashboard" element={<ProtectedRoute><ClientDashboard /></ProtectedRoute>} />
              <Route path="post-task" element={<ProtectedRoute><PostTask /></ProtectedRoute>} />
              <Route path="profile" element={<ProtectedRoute><ClientProfile /></ProtectedRoute>} />
              <Route path="bookings" element={<ProtectedRoute><ClientBookingsList /></ProtectedRoute>} />
              <Route path="tasks/:id" element={<TaskDetailOwnerPage/>} />
              
              {/* <Route path="messages" element={<ProtectedRoute><div>Messages</div></ProtectedRoute>} />
              <Route path="settings" element={<ProtectedRoute><div>Settings</div></ProtectedRoute>} /> */}
              {/* <Route path="tasks/browse" element={<TaskBrowserClient />} /> */}

            </Route>

            <Route path="/admin" element={<ProtectedRoute requireAdmin={true}><AdminDashboard /></ProtectedRoute>}>
              <Route index element={<AdminDashboard />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="providers" element={<ProviderManagement />} />
              <Route path="clients" element={<ClientManagement />} />
              <Route path="tasks" element={<TaskManagement />} />
              <Route path="categories" element={<CategoryManagement />} />
              <Route path="statistics" element={<Statistics />} />
              <Route path="settings" element={<div>Settings</div>} />
            </Route>

            {/* Redirect /dashboard to appropriate dashboard based on role */}
            <Route path="/dashboard" element={<DashboardRedirect />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
