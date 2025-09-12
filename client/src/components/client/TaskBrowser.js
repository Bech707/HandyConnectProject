import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ApiService from '../../services/api';

const TaskBrowserClient = () => {
  const [availableTasks, setAvailableTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadAvailableTasks();
  }, []);

  const loadAvailableTasks = async () => {
    try {
      setLoading(true);
      const response = await ApiService.getTasks();
      console.log("client tasks" ,response.tasks);
        console.log(response);
        
      if (response.success) {
        setAvailableTasks(response.tasks);
      } else {
        setError('Failed to load available tasks');
      }
    } catch (error) {
      setError(error.message || 'Failed to load available tasks');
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

  console.log(availableTasks);
  
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Available Tasks</h2>
      
      {availableTasks.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">No available tasks at the moment.</p>
          <p className="text-gray-500 mt-2">Check back later for new opportunities!</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {availableTasks.map((task) => (
            <div key={task._id} className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-semibold mb-2">{task.title}</h3>
              <p className="text-gray-600 mb-4">{task.description}</p>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Budget:</span>
                  <span className="font-medium">
                    {task.budgetRange.min} - {task.budgetRange.max} {task.budgetRange.currency}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Location:</span>
                  <span className="font-medium">{task.location.city}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Category:</span>
                  <span className="font-medium">{task.category.name}</span>
                </div>
              </div>
              <button
                onClick={() => navigate(`/task/detail/${task._id}`)}
                className="mt-4 w-full bg-blue-50 text-blue-600 px-4 py-2 rounded hover:bg-blue-100"
              >
                View Details
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TaskBrowserClient;
