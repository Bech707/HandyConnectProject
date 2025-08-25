import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Header from '../Header';
import Footer from '../Footer';
import TaskBrowser from './TaskBrowser';
import Statistics from './Statistics';
import RoleSwitcher from '../RoleSwitcher';

const ProviderDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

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
                  Find tasks and manage your service provider activities
                </p>
              </div>
            </div>

            {/* Role Switcher */}
            <RoleSwitcher />
          </div>
        </div>
      </section>

      {/* Quick Stats Bar */}
      <section className="py-8 bg-gradient-to-r from-blue-100 to-yellow-100 border-b border-gray-200">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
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
                <span className="text-white font-bold text-xl">💰</span>
              </div>
              <div className="text-left">
                <p className="text-2xl font-bold text-gray-900">150,000</p>
                <p className="text-sm text-gray-600">Total Earnings</p>
              </div>
            </div>
            <div className="flex items-center justify-center space-x-3">
              <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-xl">⭐</span>
              </div>
              <div className="text-left">
                <p className="text-2xl font-bold text-gray-900">4.9</p>
                <p className="text-sm text-gray-600">Rating</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold text-[rgb(6,41,70)] mb-8">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <button
              onClick={() => navigate('/provider/tasks/browse')}
              className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200 cursor-pointer"
            >
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <span className="text-2xl">🔍</span>
              </div>
              <h3 className="font-semibold text-lg mb-2">Browse Tasks</h3>
              <p className="text-gray-600 text-sm">Find new tasks in your area</p>
            </button>
            
            <button
              onClick={() => navigate('/provider/bookings')}
              className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200"
            >
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <span className="text-2xl">📅</span>
              </div>
              <h3 className="font-semibold text-lg mb-2">My Bookings</h3>
              <p className="text-gray-600 text-sm">View and manage your jobs</p>
            </button>
            
            <button
              onClick={() => navigate('/provider/messages')}
              className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200"
            >
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
                <span className="text-2xl">💬</span>
              </div>
              <h3 className="font-semibold text-lg mb-2">Messages</h3>
              <p className="text-gray-600 text-sm">Chat with your clients</p>
            </button>
            
            <button
              onClick={() => navigate('/provider/profile')}
              className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200"
            >
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                <span className="text-2xl">👤</span>
              </div>
              <h3 className="font-semibold text-lg mb-2">Profile</h3>
              <p className="text-gray-600 text-sm">Update your professional profile</p>
            </button>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <Statistics />
        </div>
      </section>

      {/* Available Tasks */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <TaskBrowser />
        </div>
      </section>

      <Footer />
    </>
  );
};

export default ProviderDashboard;
