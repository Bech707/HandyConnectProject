import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ApiService from '../../services/api';

const TasksList = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const response = await ApiService.getMyTasks();
      if (response.success && Array.isArray(response.tasks)) {
        setTasks(response.tasks);
      } else {
        setTasks([]); // Set empty array as fallback
        setError(response.message || 'Failed to load tasks');
      }
    } catch (error) {
      setTasks([]); // Set empty array on error
      setError(error.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      {loading ? (
        <div className="text-center py-10">
          <p className="text-lg text-gray-600">Loading tasks...</p>
        </div>
      ) : error ? (
        <div className="text-center py-10">
          <p className="text-lg text-red-500">{error}</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-lg text-gray-600 mb-4">You haven't posted any tasks yet.</p>
          <button
            onClick={() => navigate('/client/post-task')}
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
          >
            Post Your First Task
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tasks.map((task) => (
            <div
              key={task._id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-200"
            >
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">{task.title}</h3>
                  <p className="text-gray-600 line-clamp-2">{task.description}</p>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <div className="space-x-2">
                    <span className="text-gray-500">Budget:</span>
                    <span className="font-medium">
                      {task.budgetRange ? `${task.budgetRange.min} - ${task.budgetRange.max} ${task.budgetRange.currency}` : task.budget ? `${task.budget} FCFA` : 'Not specified'}
                    </span>
                  </div>
                  <div className="space-x-2">
                    <span className="text-gray-500">Status:</span>
                    <span className={`font-medium ${
                      task.status === 'completed' ? 'text-green-600' :
                      task.status === 'in_progress' ? 'text-blue-600' :
                      'text-yellow-600'
                    }`}>
                      {task.status?.replace('_', ' ').toUpperCase() || 'PENDING'}
                    </span>
                  </div>
                </div>
                <div className="text-sm space-x-2">
                  <span className="text-gray-500">Location:</span>
                  <span className="font-medium">{task.location?.city || 'Not specified'}</span>
                </div>
              </div>
              <button
                onClick={() => navigate(`/client/tasks/${task._id}`)}
                className="mt-4 w-full bg-blue-50 text-blue-600 px-4 py-2 rounded-md hover:bg-blue-100 transition-colors duration-200 font-medium"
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

export default TasksList;
