import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiService from '../../services/api';

const TaskDetailOwnerPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [proposals, setProposals] = useState([]);
  const [task, setTask] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  useEffect(() => {
    async function getTask() {
      try {
        const response = await apiService.getTask(id);
        if (response.success) {
          setTask(response.task);
          setProposals(response.task.applications);
        }
      } catch (e) {
        console.error("Failed to fetch task:", e);
      }
    }
    getTask();
  }, [id]);

  const handleStatusChange = async (proposalId, newStatus) => {
    try {
      // Optimistically update the UI
      setProposals((prev) =>
        prev.map((proposal) =>
          proposal._id === proposalId
            ? { ...proposal, status: newStatus }
            : proposal
        )
      );
      // Send the update to the API
      await apiService.updateProposalStatus(proposalId, newStatus);
    } catch (e) {
      console.error("Failed to update proposal status:", e);
      // Revert the UI state on error if needed
    }
  };

  const handleDeleteTask = async () => {
    if (window.confirm("Are you sure you want to delete this task? This action cannot be undone.")) {
      setIsDeleting(true);
      try {
        await apiService.deleteTask(id);
        navigate('/client'); // Redirect to a relevant page after deletion
      } catch (e) {
        console.error("Failed to delete task:", e);
        setIsDeleting(false); // Re-enable the button on failure
        alert("Failed to delete the task. Please try again.");
      }
    }
  };

  const handleTaskStatusUpdate = async (newStatus) => {
    setIsUpdatingStatus(true);
    try {
      const response = await apiService.updateTask(id, { status: newStatus });
      if (response.success) {
        setTask(prev => ({ ...prev, status: newStatus }));
        alert(`Task status updated to: ${newStatus}`);
      }
    } catch (e) {
      console.error("Failed to update task status:", e);
      alert("Failed to update task status. Please try again.");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  if (!task) {
    return <div className="text-center py-20 text-gray-500">Loading task...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      {/* Task Detail Card */}
      <div className="bg-white shadow-lg rounded-lg p-8 mb-10">
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-3xl font-bold">{task.title}</h1>
          <div className="flex items-center space-x-2">
            <span
              className={`inline-block px-3 py-1 rounded-full text-sm font-semibold capitalize ${
                task.status === 'open'
                  ? 'bg-blue-100 text-blue-700'
                  : task.status === 'completed'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {task.status}
            </span>
            <button
              onClick={handleDeleteTask}
              disabled={isDeleting}
              className="px-4 py-2 bg-red-50 text-red-600 rounded-md hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isDeleting ? 'Deleting...' : 'Delete Task'}
            </button>
          </div>
        </div>
        <p className="text-gray-700 mb-6">{task.description}</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
          <div className="flex justify-between">
            <span className="text-gray-500">Budget:</span>
            <span className="font-medium">
              {task.budgetRange.min} - {task.budgetRange.max} {task.budgetRange.currency}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Location:</span>
            <span className="font-medium">{task.location.city}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Category:</span>
            <span className="font-medium">{task.category.name}</span>
          </div>
        </div>
      </div>

      {/* Task Status Update Section */}
      {/* <div className="bg-white shadow-lg rounded-lg p-8 mb-10">
        <h2 className="text-2xl font-semibold mb-4">Update Task Status</h2>
        <div className="flex items-center space-x-4">
          <span className="text-gray-700">Set task status to:</span>
          <select
            value={task.status}
            onChange={(e) => handleTaskStatusUpdate(e.target.value)}
            disabled={isUpdatingStatus}
            className="block w-48 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="open">Open</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          {isUpdatingStatus && <span className="text-sm text-gray-500">Updating...</span>}
        </div>
      </div> */}
      
      {/* Proposals Table */}
      <div className="bg-white shadow-md rounded-lg p-8">
        <h2 className="text-2xl font-semibold mb-6">Proposals</h2>
        {proposals.length === 0 ? (
          <div className="text-gray-500">No one has applied for this task yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-gray-100 text-left">
                  <th className="px-4 py-3 font-medium text-gray-600">User</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Price</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Message</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Status</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {proposals.map((proposal) => (
                  <tr key={proposal._id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3">{proposal.user?.name || 'N/A'}</td>
                    <td className="px-4 py-3">
                      {proposal.proposedPrice} {task.budgetRange.currency}
                    </td>
                    <td className="px-4 py-3">{proposal.message}</td>
                    <td className="px-4 py-3 capitalize">
                      <span
                        className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                          proposal.status === 'accepted'
                            ? 'bg-green-100 text-green-700'
                            : proposal.status === 'rejected'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {proposal.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 space-x-2">
                      <button
                        onClick={() => handleStatusChange(proposal._id, 'accepted')}
                        disabled={proposal.status === 'accepted'}
                        className="text-green-600 hover:text-green-800 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleStatusChange(proposal._id, 'rejected')}
                        disabled={proposal.status === 'rejected'}
                        className="text-red-600 hover:text-red-800 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskDetailOwnerPage;