import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Header from './Header';
import Footer from './Footer';

const Dashboard = () => {
  const { user, logout, isAuthenticated, switchRole } = useAuth();
  const navigate = useNavigate();
  const [currentRole, setCurrentRole] = useState(user?.role || 'client');

  // Check if user has multiple roles
  const hasMultipleRoles = user?.roles?.length > 1;
  const isProvider = user?.roles?.includes('provider') || user?.roles?.includes('approved_provider');
  const isAdmin = user?.roles?.includes('admin');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const handleRoleSwitch = async (role) => {
    try {
      const switched = await switchRole(role);
      if (switched) {
        setCurrentRole(role);
      }
    } catch (error) {
      console.error('Error switching role:', error);
    }
  };

  if (!isAuthenticated || !user) {
    return (
      <div className={`min-h-screen flex items-center justify-center bg-gray-50`}>
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[rgb(6,41,70)]"></div>
      </div>
    );
  }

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

            {/* Role Toggle */}
            {hasMultipleRoles && (
              <div className="flex items-center justify-center space-x-2 bg-white rounded-lg p-2 shadow-md max-w-md mx-auto mt-8 border">
                <button
                  onClick={() => handleRoleSwitch('client')}
                  className={`px-6 py-3 rounded-md text-sm font-medium transition-all duration-200 ${
                    currentRole === 'client' 
                      ? 'bg-[rgb(6,41,70)] text-white shadow-md' 
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Client View
                </button>
                {isProvider && (
                  <button
                    onClick={() => handleRoleSwitch('provider')}
                    className={`px-6 py-3 rounded-md text-sm font-medium transition-all duration-200 ${
                      currentRole === 'provider' 
                        ? 'bg-[rgb(6,41,70)] text-white shadow-md' 
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    Provider View
                  </button>
                )}
                {isAdmin && (
                  <button
                    onClick={() => handleRoleSwitch('admin')}
                    className={`px-6 py-3 rounded-md text-sm font-medium transition-all duration-200 ${
                      currentRole === 'admin' 
                        ? 'bg-[rgb(6,41,70)] text-white shadow-md' 
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    Admin View
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Quick Stats Bar */}
      <section className="py-8 bg-gradient-to-r from-blue-100 to-yellow-100 border-b border-gray-200">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            {currentRole === 'client' && (
              <>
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
              </>
            )}

            {currentRole === 'provider' && (
              <>
                <div className="flex items-center justify-center space-x-3">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-xl">🔧</span>
                  </div>
                  <div className="text-left">
                    <p className="text-2xl font-bold text-gray-900">3</p>
                    <p className="text-sm text-gray-600">Active Jobs</p>
                  </div>
                </div>
                <div className="flex items-center justify-center space-x-3">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-xl">💵</span>
                  </div>
                  <div className="text-left">
                    <p className="text-2xl font-bold text-gray-900">125,000</p>
                    <p className="text-sm text-gray-600">FCFA Pending</p>
                  </div>
                </div>
                <div className="flex items-center justify-center space-x-3">
                  <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-xl">📈</span>
                  </div>
                  <div className="text-left">
                    <p className="text-2xl font-bold text-gray-900">4.9</p>
                    <p className="text-sm text-gray-600">Provider Rating</p>
                  </div>
                </div>
              </>
            )}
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
            {currentRole === 'client' && (
              <>
                <Link
                  to="/dashboard/find-services"
                  className={`group p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 bg-white hover:bg-blue-50`}
                >
                  <div className="text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-200 transition-colors">
                      <span className="text-blue-600 font-bold text-2xl">🔍</span>
                    </div>
                    <h3 className={`text-xl font-semibold mb-2 text-[rgb(6,41,70)]`}>
                      Find Services
                    </h3>
                    <p className={`text-gray-600`}>
                      Browse and book trusted service providers
                    </p>
                  </div>
                </Link>

                <Link
                  to="/dashboard/post-task"
                  className={`group p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 bg-white hover:bg-yellow-50`}
                >
                  <div className="text-center">
                    <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-yellow-200 transition-colors">
                      <span className="text-yellow-600 font-bold text-2xl">📝</span>
                    </div>
                    <h3 className={`text-xl font-semibold mb-2 text-[rgb(6,41,70)]`}>
                      Post a Task
                    </h3>
                    <p className={`text-gray-600`}>
                      Describe your needs and get offers
                    </p>
                  </div>
                </Link>

                <Link
                  to="/dashboard/bookings"
                  className={`group p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 bg-white hover:bg-green-50`}
                >
                  <div className="text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-green-200 transition-colors">
                      <span className="text-green-600 font-bold text-2xl">📋</span>
                    </div>
                    <h3 className={`text-xl font-semibold mb-2 text-[rgb(6,41,70)]`}>
                      My Bookings
                    </h3>
                    <p className={`text-gray-600`}>
                      Track your service bookings
                    </p>
                  </div>
                </Link>
              </>
            )}

            {currentRole === 'provider' && (
              <>
                <Link
                  to="/dashboard/applications"
                  className={`group p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 bg-white hover:bg-blue-50`}
                >
                  <div className="text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-200 transition-colors">
                      <span className="text-blue-600 font-bold text-2xl">📄</span>
                    </div>
                    <h3 className={`text-xl font-semibold mb-2 text-[rgb(6,41,70)]`}>
                      Applications
                    </h3>
                    <p className={`text-gray-600`}>
                      View tasks you've applied to
                    </p>
                  </div>
                </Link>

                <Link
                  to="/dashboard/bookings"
                  className={`group p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 bg-white hover:bg-green-50`}
                >
                  <div className="text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-green-200 transition-colors">
                      <span className="text-green-600 font-bold text-2xl">🔧</span>
                    </div>
                    <h3 className={`text-xl font-semibold mb-2 text-[rgb(6,41,70)]`}>
                      My Jobs
                    </h3>
                    <p className={`text-gray-600`}>
                      Manage your active jobs
                    </p>
                  </div>
                </Link>

                <Link
                  to="/dashboard/earnings"
                  className={`group p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 bg-white hover:bg-purple-50`}
                >
                  <div className="text-center">
                    <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-purple-200 transition-colors">
                      <span className="text-purple-600 font-bold text-2xl">💰</span>
                    </div>
                    <h3 className={`text-xl font-semibold mb-2 text-[rgb(6,41,70)]`}>
                      Earnings
                    </h3>
                    <p className={`text-gray-600`}>
                      View earnings and payouts
                    </p>
                  </div>
                </Link>
              </>
            )}

            {/* Common Actions */}
            <Link
              to="/dashboard/messages"
              className={`group p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 bg-white hover:bg-indigo-50`}
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-indigo-200 transition-colors">
                  <span className="text-indigo-600 font-bold text-2xl">💬</span>
                </div>
                <h3 className={`text-xl font-semibold mb-2 text-[rgb(6,41,70)]`}>
                  Messages
                </h3>
                <p className={`text-gray-600`}>
                  Chat with clients and providers
                </p>
              </div>
            </Link>

            <Link
              to="/dashboard/settings"
              className={`group p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 bg-white hover:bg-gray-50`}
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-gray-200 transition-colors">
                  <span className="text-gray-600 font-bold text-2xl">⚙️</span>
                </div>
                <h3 className={`text-xl font-semibold mb-2 text-[rgb(6,41,70)]`}>
                  Settings
                </h3>
                <p className={`text-gray-600`}>
                  Manage your account and preferences
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Activity Section */}
      <section className={`py-16 bg-white`}>
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className={`text-3xl font-bold mb-4 text-[rgb(6,41,70)]`}>
              Recent Activity
            </h2>
            <p className={`text-lg text-gray-600`}>
              Stay updated with your latest activities
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className={`rounded-xl shadow-md overflow-hidden bg-gray-50`}>
              <div className="divide-y divide-gray-200">
                <div className="p-6 flex items-center space-x-4">
                  <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                    <span className="text-yellow-600 font-bold">⏳</span>
                  </div>
                  <div className="flex-1">
                    <h4 className={`font-semibold text-gray-900`}>
                      Plumbing repair booking awaiting confirmation
                    </h4>
                    <p className={`text-sm text-gray-600`}>
                      2 hours ago • Yaoundé, Centre
                    </p>
                  </div>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    Pending
                  </span>
                </div>

                <div className="p-6 flex items-center space-x-4">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-600 font-bold">✅</span>
                  </div>
                  <div className="flex-1">
                    <h4 className={`font-semibold text-gray-900`}>
                      House cleaning service completed
                    </h4>
                    <p className={`text-sm text-gray-600`}>
                      1 day ago • Douala, Littoral
                    </p>
                  </div>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Completed
                  </span>
                </div>

                <div className="p-6 flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-bold">💬</span>
                  </div>
                  <div className="flex-1">
                    <h4 className={`font-semibold text-gray-900`}>
                      New message from provider
                    </h4>
                    <p className={`text-sm text-gray-600`}>
                      3 days ago • Electrical work inquiry
                    </p>
                  </div>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Message
                  </span>
                </div>
              </div>
            </div>

            <div className="text-center mt-8">
              <Link
                to="/dashboard/activity"
                className={`inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md transition-colors text-[rgb(6,41,70)] hover:text-blue-800`}
              >
                View All Activity
                <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
};

export default Dashboard;
