import React, { useState, useEffect } from 'react';
import ApiService from '../../services/api';

const TaskRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadTaskRequests();
  }, []);

  const loadTaskRequests = async () => {
    try {
      setLoading(true);
      const response = await ApiService.getProviderTaskRequests();
      if (response.success) {
        setRequests(response.requests);
      } else {
        setError('Failed to load task requests');
      }
    } catch (error) {
      setError(error.message || 'Failed to load task requests');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading-spinner">Loading...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Task Requests</h2>
      {requests.length === 0 ? (
        <div className="text-gray-500">No task requests available.</div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {requests.map((request) => (
            <div key={request._id} className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-semibold mb-2">{request.title}</h3>
              <p className="text-gray-600 mb-4">{request.description}</p>
              <div className="flex justify-between items-center">
                <span className="text-blue-600 font-medium">
                  Budget: {request.budgetRange.min} - {request.budgetRange.max} {request.budgetRange.currency}
                </span>
                <button className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TaskRequests;
