import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const RoleSwitcher = () => {
  const { user, switchRole } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState(null);

  console.log('Current user:', user);
  console.log('User roles:', user?.roles);
  console.log('Current role:', user?.currentRole);

  // Check if user is a provider (they can switch roles)
  const isProvider = user?.roles?.includes('provider');

  const handleSwitch = async (role) => {
    if (isLoading) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const success = await switchRole(role);
      if (success) {
        if (role === 'provider') {
          navigate('/provider/dashboard');
        } else if (role === 'client') {
          navigate('/client/dashboard');
        }
      }
    } catch (error) {
      console.error('Error switching role:', error);
      setError(error.message || 'Failed to switch role. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Only show role switcher if user is a provider
  if (!isProvider) {
    return null;
  }

  return (
    <div className="flex flex-col items-center justify-center max-w-md mx-auto mt-8">
      <div className="flex items-center justify-center space-x-2 bg-white rounded-lg p-2 shadow-md w-full border">
        <button
          onClick={() => handleSwitch('client')}
          disabled={isLoading}
          className={`px-6 py-3 rounded-md text-sm font-medium transition-all duration-200 ${
            user?.currentRole === 'client' 
              ? 'bg-[rgb(6,41,70)] text-white shadow-md' 
              : 'text-gray-600 hover:bg-gray-100'
          } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isLoading ? 'Switching...' : 'Switch to Client View'}
        </button>
        <button
          onClick={() => handleSwitch('provider')}
          disabled={isLoading}
          className={`px-6 py-3 rounded-md text-sm font-medium transition-all duration-200 ${
            user?.currentRole === 'provider' 
              ? 'bg-[rgb(6,41,70)] text-white shadow-md' 
              : 'text-gray-600 hover:bg-gray-100'
          } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isLoading ? 'Switching...' : 'Switch to Provider View'}
        </button>
      </div>
      {error && (
        <div className="mt-2 text-red-600 text-sm text-center">
          {error}
        </div>
      )}
    </div>
  );
};

export default RoleSwitcher;
