import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Header from '../Header';
import Footer from '../Footer';
import TasksList from './TasksList';
import RoleSwitcher from '../RoleSwitcher';

const ClientDashboard = () => {
  const { user, logout, isAuthenticated, switchRole } = useAuth();
  const navigate = useNavigate();

  // Check if user has multiple roles
  const hasMultipleRoles = user?.roles?.length > 1;
  const isProvider = user?.roles?.includes('provider') || user?.roles?.includes('approved_provider');
  const isAdmin = user?.roles?.includes('admin');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated || !user) {
    return (
      <div className={`min-h-screen flex items-center justify-center bg-gray-50`}>
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[rgb(6,41,70)]"></div>
      </div>
    );
  }

  const handleSwitchToProvider = async () => {
    try {
      const success = await switchRole('provider');
      if (success) {
        navigate('/provider/dashboard');
      }
    } catch (error) {
      console.error('Error switching to provider role:', error);
    }
  };

  return (
    <>
      <Header />
      
      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-br from-blue-50 to-yellow-50">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="flex items-center justify-center mb-6">
              <div className="w-20 h-20 bg-[#FFCA28] rounded-full flex items-center justify-center mr-6 shadow-lg">
                <span className="text-[rgb(6,41,70)] font-bold text-3xl">
                  {user?.name?.charAt(0) || 'U'}
                </span>
              </div>
              <div className="text-left">
                <h1 className="text-4xl font-bold text-[rgb(6,41,70)] mb-2">
                  Welcome back, {user?.name?.split(' ')[0] || 'User'}!
                </h1>
                <p className="text-gray-600 text-lg">
                  Ready to manage your HandyConnect activities?
                </p>
              </div>
            </div>

            {/* Role Switcher */}
            {/* <RoleSwitcher /> */}
          </div>
        </div>
      </section>

      {/* Quick Stats Bar */}
      <section className="py-8 bg-gradient-to-r from-blue-100 to-yellow-100 border-b border-gray-200">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="flex items-center justify-center space-x-3">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-xl">📋</span>
              </div>
              <div className="text-left">
                <p className="text-2xl font-bold text-gray-900">2</p>
                <p className="text-sm text-gray-600">Active Bookings</p>
              </div>
            </div>
            <div className="flex items-center justify-center space-x-3">
              <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-xl">💰</span>
              </div>
              <div className="text-left">
                <p className="text-2xl font-bold text-gray-900">45,000</p>
                <p className="text-sm text-gray-600">FCFA in Escrow</p>
              </div>
            </div>
            <div className="flex items-center justify-center space-x-3">
              <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-xl">⭐</span>
              </div>
              <div className="text-left">
                <p className="text-2xl font-bold text-gray-900">4.8</p>
                <p className="text-sm text-gray-600">Your Rating</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions Section */}
      <section className="py-16 bg-gradient-to-br from-gray-50 via-blue-50 to-yellow-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className={`text-3xl font-bold mb-4 text-[rgb(6,41,70)]`}>
              Quick Actions
            </h2>
            <p className={`text-lg text-gray-600`}>
              What would you like to do today?
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Link
              to="/client/post-task"
              className={`group p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 bg-white hover:bg-blue-50`}
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-200 transition-colors">
                  <span className="text-blue-600 font-bold text-2xl">📝</span>
                </div>
                <h3 className={`text-xl font-semibold mb-2 text-[rgb(6,41,70)]`}>
                  Post a Task
                </h3>
                <p className={`text-gray-600`}>
                  Create a new task and find service providers
                </p>
              </div>
            </Link>

            <Link
              to="/client/bookings"
              className={`group p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 bg-white hover:bg-blue-50`}
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-green-200 transition-colors">
                  <span className="text-green-600 font-bold text-2xl">📅</span>
                </div>
                <h3 className={`text-xl font-semibold mb-2 text-[rgb(6,41,70)]`}>
                  My Bookings
                </h3>
                <p className={`text-gray-600`}>
                  View and manage your scheduled tasks
                </p>
              </div>
            </Link>

            <Link
              to="/client/messages"
              className={`group p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 bg-white hover:bg-blue-50`}
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-yellow-200 transition-colors">
                  <span className="text-yellow-600 font-bold text-2xl">💬</span>
                </div>
                <h3 className={`text-xl font-semibold mb-2 text-[rgb(6,41,70)]`}>
                  Messages
                </h3>
                <p className={`text-gray-600`}>
                  Chat with your service providers
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Active Tasks Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="mb-10">
            <h2 className={`text-3xl font-bold mb-4 text-[rgb(6,41,70)]`}>
              Active Tasks
            </h2>
            <p className={`text-lg text-gray-600`}>
              Your current tasks and their status
            </p>
          </div>
          <TasksList />
        </div>
      </section>

      <Footer />
    </>
  );
}

export default ClientDashboard;
