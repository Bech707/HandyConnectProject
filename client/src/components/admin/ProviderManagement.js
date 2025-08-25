import React, { useState, useEffect } from 'react';
import ApiService from '../../services/api';

const ProviderManagement = () => {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [stats, setStats] = useState({
    totalProviders: 0,
    totalClients: 0,
    totalTasks: 0,
    totalCategories: 0,
    pendingProviders: 0,
    completedTasks: 0,
    taskCompletionRate: 0,
    recentTasks: []
  });

  useEffect(() => {
    loadProviders();
  }, []);

  const loadProviders = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Fetching providers...');
      const response = await ApiService.getProviders();
      console.log('Providers response:', response);
      if (response.success) {
        setProviders(response.providers);
      } else {
        setError(response.message || 'Failed to load providers');
      }
    } catch (error) {
      console.error('Error in loadProviders:', error);
      setError(
        error.message || 
        'Failed to load providers. Please check your connection and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (providerId, newStatus) => {
    try {
      const response = await ApiService.updateProviderStatus(providerId, newStatus);
      if (response.success) {
        setProviders(providers.map(provider => 
          provider._id === providerId 
            ? { ...provider, status: newStatus }
            : provider
        ));
      }
    } catch (error) {
      console.error('Failed to update provider status:', error);
    }
  };

  const filteredProviders = selectedStatus === 'all' 
    ? providers 
    : providers.filter(provider => provider.status === selectedStatus);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FFCA28]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-500 p-4">
        {error}
        <button 
          onClick={loadProviders}
          className="ml-4 text-[#FFCA28] hover:text-[#FFB300]"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Filters */}
      <div className="p-4 border-b">
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCA28]"
        >
          <option value="all">All Providers</option>
          <option value="verification_pending">Pending Verification</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Providers List */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Provider
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Location
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Categories
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredProviders.map(provider => (
              <tr key={provider._id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    {(() => {
                      // Debug logging
                      console.log('Provider data:', {
                        name: provider.name,
                        profilePicture: provider.profilePicture,
                        profilePictureUrl: provider.profilePictureUrl
                      });

                      const pictureUrl = provider.profilePicture || provider.profilePictureUrl;
                      const fullUrl = pictureUrl ? ApiService.getFileUrl(pictureUrl) : null;
                      
                      console.log('Profile picture URL:', {
                        original: pictureUrl,
                        processed: fullUrl
                      });

                      return pictureUrl ? (
                        <img 
                          src={fullUrl}
                          alt={`${provider.name}'s profile`}
                          className="h-10 w-10 rounded-full object-cover"
                          onError={(e) => {
                            console.log('Image load error for:', fullUrl);
                            e.target.onerror = null;
                            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(provider.name)}&background=random`;
                          }}
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-500">{provider.name[0]}</span>
                        </div>
                      );
                    })()}
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        {provider.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {provider.email}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {provider.location.city}
                  </div>
                  <div className="text-sm text-gray-500">
                    {provider.location.region}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-1">
                    {provider.categories && provider.categories.length > 0 ? (
                      provider.categories.map((category) => {
                        console.log('Rendering category:', category);
                        return (
                          <span 
                            key={category._id}
                            className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800 flex items-center gap-1"
                          >
                            {category.icon && <span>{category.icon}</span>}
                            <span>{category.name || 'Unnamed Category'}</span>
                          </span>
                        );
                      })
                    ) : (
                      <span className="text-gray-500">No categories</span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    provider.status === 'approved' 
                      ? 'bg-green-100 text-green-800'
                      : provider.status === 'rejected'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {provider.status.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  {provider.status === 'verification_pending' && (
                    <div className="space-x-2">
                      <button
                        onClick={() => handleStatusChange(provider._id, 'approved')}
                        className="text-green-600 hover:text-green-900"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleStatusChange(provider._id, 'rejected')}
                        className="text-red-600 hover:text-red-900"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                  {provider.status === 'rejected' && (
                    <button
                      onClick={() => handleStatusChange(provider._id, 'approved')}
                      className="text-green-600 hover:text-green-900"
                    >
                      Approve
                    </button>
                  )}
                  {provider.status === 'approved' && (
                    <button
                      onClick={() => handleStatusChange(provider._id, 'rejected')}
                      className="text-red-600 hover:text-red-900"
                    >
                      Suspend
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProviderManagement;
