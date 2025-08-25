import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import ApiService from '../../services/api';
import Sidebar from './Sidebar';
import ProviderManagement from './ProviderManagement';
import CategoryManagement from './CategoryManagement';
import Statistics from './Statistics';
import TaskManagement from './TaskManagement';
import ClientManagement from './ClientManagement';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('providers');
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Verify user is admin
  useEffect(() => {
    if (user?.role !== 'admin') {
      window.location.href = '/';
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FFCA28]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'providers':
        return <ProviderManagement />;
      case 'clients':
        return <ClientManagement />;
      case 'categories':
        return <CategoryManagement />;
      case 'statistics':
        return <Statistics />;
      case 'tasks':
        return <TaskManagement />;
      default:
        return <ProviderManagement />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <div className="flex-1 overflow-x-hidden overflow-y-auto">
        <main className="p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-semibold text-gray-800">
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Management
            </h1>
            <p className="text-gray-600">
              Manage and monitor {activeTab} in your marketplace
            </p>
          </div>
          
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
