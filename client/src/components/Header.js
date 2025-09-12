import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Header = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-[rgb(6,41,70)] text-white shadow-lg sticky top-0 z-50">
      <div className="px-4 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
            <img 
              src="/handy logo.png" 
              alt="HandyConnect Logo" 
              className="h-10 w-auto"
            />
            <span className="text-2xl font-bold text-white">HandyConnect</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-white hover:text-[#FFCA28] transition-colors font-medium">
              Home
            </Link>
            {/* <Link to="/providers" className="text-white hover:text-[#FFCA28] transition-colors font-medium">
              Find Providers
            </Link> */}
            <Link to="/tasks" className="text-white hover:text-[#FFCA28] transition-colors font-medium">
              Browse Tasks
            </Link>
            
            {isAuthenticated ? (
              <div className="flex items-center space-x-6">
                <Link to="/client/bookings" className="text-white hover:text-[#FFCA28] transition-colors font-medium">
                  Bookings
                </Link>

                <Link to="/dashboard" className="text-white hover:text-[#FFCA28] transition-colors font-medium">
                  Dashboard
                </Link>
                {/* <Link to="/messages" className="text-white hover:text-[#FFCA28] transition-colors font-medium">
                  Messages
                </Link>
                <Link to="/profile" className="text-white hover:text-[#FFCA28] transition-colors font-medium">
                  Profile
                </Link>
                <Link to="/settings" className="text-white hover:text-[#FFCA28] transition-colors font-medium">
                  Settings
                </Link> */}
                <button
                  onClick={logout}
                  className="bg-[#FFCA28] text-[rgb(6,41,70)] px-4 py-2 rounded-lg font-semibold hover:bg-yellow-300 transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="text-white hover:text-[#FFCA28] transition-colors font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-[#FFCA28] text-[rgb(6,41,70)] px-4 py-2 rounded-lg font-semibold hover:bg-yellow-300 transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </nav>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-white hover:text-[#FFCA28] transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-blue-800">
            <div className="flex flex-col space-y-4">
              <Link to="/" className="text-white hover:text-[#FFCA28] transition-colors font-medium">
                Home
              </Link>
              <Link to="/providers" className="text-white hover:text-[#FFCA28] transition-colors font-medium">
                Find Providers
              </Link>
              <Link to="/tasks" className="text-white hover:text-[#FFCA28] transition-colors font-medium">
                Browse Tasks
              </Link>
              
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" className="text-white hover:text-[#FFCA28] transition-colors font-medium">
                    Dashboard
                  </Link>
                  {/* <Link to="/messages" className="text-white hover:text-[#FFCA28] transition-colors font-medium">
                    Messages
                  </Link>
                  <Link to="/profile" className="text-white hover:text-[#FFCA28] transition-colors font-medium">
                    Profile
                  </Link>
                  <Link to="/settings" className="text-white hover:text-[#FFCA28] transition-colors font-medium">
                    Settings
                  </Link> */}
                  <button
                    onClick={logout}
                    className="bg-[#FFCA28] text-[rgb(6,41,70)] px-4 py-2 rounded-lg font-semibold hover:bg-yellow-300 transition-colors text-left"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-white hover:text-[#FFCA28] transition-colors font-medium"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="bg-[#FFCA28] text-[rgb(6,41,70)] px-4 py-2 rounded-lg font-semibold hover:bg-yellow-300 transition-colors text-left"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
