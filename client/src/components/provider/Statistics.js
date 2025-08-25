import React, { useState, useEffect } from 'react';
import ApiService from '../../services/api';

const Statistics = () => {
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    activeTasks: 0,
    totalEarnings: 0,
    averageRating: '0.0',
    totalReviews: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      setLoading(true);
      const response = await ApiService.getProviderStatistics();
      if (response.success) {
        setStats({
          totalTasks: response.statistics.totalTasks || 0,
          completedTasks: response.statistics.completedTasks || 0,
          activeTasks: response.statistics.activeTasks || 0,
          totalEarnings: response.statistics.totalEarnings || 0,
          averageRating: response.statistics.averageRating || '0.0',
          totalReviews: response.statistics.totalReviews || 0
        });
      } else {
        setError('Failed to load statistics');
      }
    } catch (error) {
      console.error('Error loading statistics:', error);
      setError(error.message || 'Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-600 p-4 rounded-lg text-center">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold mb-8">My Statistics</h2>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white rounded-lg shadow-md p-6 transition-shadow hover:shadow-lg">
          <h3 className="text-gray-500 text-sm uppercase tracking-wider">Total Tasks</h3>
          <p className="text-3xl font-bold mt-2">{stats?.totalTasks || 0}</p>
          <p className="text-sm text-gray-500 mt-2">{stats?.activeTasks || 0} active now</p>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6 transition-shadow hover:shadow-lg">
          <h3 className="text-gray-500 text-sm uppercase tracking-wider">Completed Tasks</h3>
          <p className="text-3xl font-bold mt-2">{stats?.completedTasks || 0}</p>
          <p className="text-sm text-gray-500 mt-2">
            {stats?.totalTasks > 0 
              ? `${((stats.completedTasks / stats.totalTasks) * 100).toFixed(1)}% completion rate`
              : 'No tasks yet'}
          </p>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6 transition-shadow hover:shadow-lg">
          <h3 className="text-gray-500 text-sm uppercase tracking-wider">Total Earnings</h3>
          <p className="text-3xl font-bold mt-2">{(stats?.totalEarnings || 0).toLocaleString()} XAF</p>
          <p className="text-sm text-gray-500 mt-2">Lifetime earnings</p>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6 transition-shadow hover:shadow-lg">
          <h3 className="text-gray-500 text-sm uppercase tracking-wider">Average Rating</h3>
          <div className="flex items-baseline mt-2">
            <p className="text-3xl font-bold">
              {typeof stats?.averageRating === 'string' ? stats.averageRating : (stats?.averageRating || 0).toFixed(1)}
            </p>
            <span className="text-yellow-400 ml-2 text-2xl">★</span>
          </div>
          <p className="text-sm text-gray-500 mt-2">From {stats?.totalReviews || 0} reviews</p>
        </div>
      </div>
    </div>
  );
};

export default Statistics;
