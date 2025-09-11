// import React, { useState, useEffect } from 'react';
// import ApiService from '../../services/api';
// import {
//   BarChart, Bar,
//   PieChart, Pie,
//   LineChart, Line,
//   XAxis, YAxis,
//   CartesianGrid,
//   Tooltip,
//   Legend,
//   ResponsiveContainer,
//   Cell
// } from 'recharts';

// const Statistics = () => {
//   const [stats, setStats] = useState({
//     totalProviders: 0,
//     totalClients: 0,
//     totalTasks: 0,
//     totalCategories: 0,
//     pendingProviders: 0,
//     completedTasks: 0,
//     taskCompletionRate: 0,
//     recentTasks: []
//   });
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     loadStatistics();
//   }, []);

//   const loadStatistics = async () => {
//     try {
//       setLoading(true);
//       const response = await ApiService.getAdminStatistics();
//       if (response && response.success && response.statistics) {
//         setStats(response.statistics);
//       } else {
//         setError('Failed to load statistics');
//       }
//     } catch (error) {
//       console.error('Statistics error:', error);
//       setError(error.message || 'Failed to load statistics');
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (loading) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FFCA28]" />
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="text-center text-red-500 p-4">
//         {error}
//         <button 
//           onClick={loadStatistics}
//           className="ml-4 text-[#FFCA28] hover:text-[#FFB300]"
//         >
//           Try again
//         </button>
//       </div>
//     );
//   }

//   const COLORS = ['#FFCA28', 'rgb(6,41,70)', '#2196F3', '#F44336'];

//   return (
//     <div className="space-y-6">
//       {/* Charts Section */}
//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//         {/* User Distribution Chart */}
//         <div className="bg-white p-6 rounded-lg shadow">
//           <h3 className="text-lg font-semibold text-gray-800 mb-4">User Distribution</h3>
//           <ResponsiveContainer width="100%" height={300}>
//             <PieChart>
//               <Pie
//                 data={[
//                   { name: 'Providers', value: stats.totalProviders },
//                   { name: 'Clients', value: stats.totalClients },
//                 ]}
//                 cx="50%"
//                 cy="50%"
//                 labelLine={false}
//                 outerRadius={100}
//                 fill="#8884d8"
//                 dataKey="value"
//                 label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
//               >
//                 {[0, 1].map((entry, index) => (
//                   <Cell key={`cell-${index}`} fill={COLORS[index]} />
//                 ))}
//               </Pie>
//               <Tooltip />
//               <Legend />
//             </PieChart>
//           </ResponsiveContainer>
//         </div>

//         {/* Task Completion Chart */}
//         <div className="bg-white p-6 rounded-lg shadow">
//           <h3 className="text-lg font-semibold text-gray-800 mb-4">Task Status</h3>
//           <ResponsiveContainer width="100%" height={300}>
//             <BarChart
//               data={[
//                 { name: 'Total Tasks', count: stats.totalTasks },
//                 { name: 'Completed', count: stats.completedTasks },
//                 { name: 'Pending', count: stats.totalTasks - stats.completedTasks },
//               ]}
//               margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
//             >
//               <CartesianGrid strokeDasharray="3 3" />
//               <XAxis dataKey="name" />
//               <YAxis />
//               <Tooltip />
//               <Legend />
//               <Bar dataKey="count" fill="#FFCA28" />
//             </BarChart>
//           </ResponsiveContainer>
//         </div>
//       </div>

//       {/* Statistics Cards */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//         {/* Users Statistics */}
//         <div className="bg-white p-6 rounded-lg shadow">
//           <h3 className="text-lg font-semibold text-gray-800 mb-4">Users Overview</h3>
//           <div className="space-y-3">
//             <div className="flex justify-between items-center">
//               <span className="text-gray-600">Service Providers</span>
//               <span className="text-2xl font-bold text-[#FFCA28]">{stats.totalProviders}</span>
//             </div>
//             <div className="flex justify-between items-center">
//               <span className="text-gray-600">Total Clients</span>
//               <span className="text-gray-800">{stats.totalClients}</span>
//             </div>
//             <div className="flex justify-between items-center">
//               <span className="text-gray-600">Pending Verification</span>
//               <span className="text-yellow-600">{stats.pendingProviders}</span>
//             </div>
//           </div>
//         </div>

//         {/* Tasks Statistics */}
//         <div className="bg-white p-6 rounded-lg shadow">
//           <h3 className="text-lg font-semibold text-gray-800 mb-4">Tasks Overview</h3>
//           <div className="space-y-3">
//             <div className="flex justify-between items-center">
//               <span className="text-gray-600">Total Tasks</span>
//               <span className="text-2xl font-bold text-[#FFCA28]">{stats.totalTasks}</span>
//             </div>
//             <div className="flex justify-between items-center">
//               <span className="text-gray-600">Completed Tasks</span>
//               <span className="text-green-600">{stats.completedTasks}</span>
//             </div>
//             <div className="flex justify-between items-center">
//               <span className="text-gray-600">Completion Rate</span>
//               <span className="text-blue-600">{stats.taskCompletionRate}%</span>
//             </div>
//           </div>
//         </div>

//         {/* Categories Statistics */}
//         <div className="bg-white p-6 rounded-lg shadow">
//           <h3 className="text-lg font-semibold text-gray-800 mb-4">Categories</h3>
//           <div className="space-y-3">
//             <div className="flex justify-between items-center">
//               <span className="text-gray-600">Active Categories</span>
//               <span className="text-2xl font-bold text-[#FFCA28]">{stats.totalCategories}</span>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Recent Tasks Table */}
//       {stats.recentTasks && stats.recentTasks.length > 0 && (
//         <div className="bg-white rounded-lg shadow">
//           <div className="px-6 py-4 border-b">
//             <h3 className="text-lg font-semibold text-gray-800">Recent Tasks</h3>
//           </div>
//           <div className="overflow-x-auto">
//             <table className="min-w-full divide-y divide-gray-200">
//               <thead className="bg-gray-50">
//                 <tr>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Task Title
//                   </th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Client
//                   </th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Provider
//                   </th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Status
//                   </th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Date
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white divide-y divide-gray-200">
//                 {stats.recentTasks.map((task) => (
//                   <tr key={task._id}>
//                     <td className="px-6 py-4 whitespace-nowrap">
//                       <div className="text-sm font-medium text-gray-900">{task.title}</div>
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap">
//                       <div className="text-sm text-gray-900">{task.client}</div>
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap">
//                       <div className="text-sm text-gray-900">{task.provider}</div>
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap">
//                       <span className={`px-2 py-1 text-xs rounded-full ${
//                         task.status === 'completed'
//                           ? 'bg-green-100 text-green-800'
//                           : task.status === 'in_progress'
//                           ? 'bg-blue-100 text-blue-800'
//                           : 'bg-yellow-100 text-yellow-800'
//                       }`}>
//                         {task.status.replace('_', ' ').toUpperCase()}
//                       </span>
//                     </td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                       {new Date(task.createdAt).toLocaleDateString()}
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Statistics;