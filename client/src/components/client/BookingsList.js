// import React, { useState, useEffect } from 'react';
// import ApiService from '../../services/api';

// const BookingsList = () => {
//   const [bookings, setBookings] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     loadBookings();
//   }, []);

//   const loadBookings = async () => {
//     try {
//       setLoading(true);
//       const response = await ApiService.getMyBookings();
//       if (true || 'response.success') {
//         setBookings([] || 'response.bookings');
//       } else {
//         setError('Failed to load bookings');
//       }
//     } catch (error) {
//       setError(error.message || 'Failed to load bookings');
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (loading) {
//     return <div className="loading-spinner">Loading...</div>;
//   }

//   if (error) {
//     return <div className="error-message">{error}</div>;
//   }

//   return (
//     <div className="space-y-6">
//       <h2 className="text-2xl font-bold">My Bookings</h2>
      
//       {bookings.length === 0 ? (
//         <div className="text-center py-8">
//           <p className="text-gray-500">You don't have any bookings yet.</p>
//         </div>
//       ) : (
//         <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
//           {bookings.map((booking) => (
//             <div key={booking._id} className="bg-white rounded-lg shadow-md p-6">
//               <h3 className="text-xl font-semibold mb-2">{booking.task.title}</h3>
//               <div className="space-y-2">
//                 <div className="flex justify-between text-sm">
//                   <span className="text-gray-500">Provider:</span>
//                   <span className="font-medium">{booking.provider.name}</span>
//                 </div>
//                 <div className="flex justify-between text-sm">
//                   <span className="text-gray-500">Status:</span>
//                   <span className={`font-medium ${
//                     booking.status === 'completed' ? 'text-green-600' :
//                     booking.status === 'in_progress' ? 'text-blue-600' :
//                     'text-yellow-600'
//                   }`}>
//                     {booking.status.replace('_', ' ').toUpperCase()}
//                   </span>
//                 </div>
//                 <div className="flex justify-between text-sm">
//                   <span className="text-gray-500">Date:</span>
//                   <span className="font-medium">
//                     {new Date(booking.date).toLocaleDateString()}
//                   </span>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// export default BookingsList;

import React, { useState, useEffect } from 'react';
import apiService from '../../services/api';

const MyApplicationsPage = () => {
  const [userApplications, setUserApplications] = useState([]);

  // console.log(userApplications);
  async function getMyBookings(){
    try{
      const response = await apiService.getMyBookings()
      
      if(response.success){
        setUserApplications(response.applications)
      }
    } 
    catch(e){

    }
  }

  useEffect(()=>{
    getMyBookings()
  },[0])

  const handleWithdraw =async(taskId ,proposalId) => {
    // Optional: Show confirmation before withdrawal
    setUserApplications((prev) =>
      prev.filter((app) => app._id !== taskId)
    );

    // Optional: call API to remove the application
    // await withdrawProposal(proposalId)
    await apiService.removeApplication(proposalId)
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-6">My Applications</h1>

      {userApplications.length === 0 ? (
        <div className="text-gray-500 text-center">You haven't applied to any tasks yet.</div>
      ) : (
        <div className="overflow-x-auto bg-white shadow-md rounded-lg">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="px-4 py-3 font-medium text-gray-600">Task</th>
                <th className="px-4 py-3 font-medium text-gray-600">Category</th>
                <th className="px-4 py-3 font-medium text-gray-600">Location</th>
                <th className="px-4 py-3 font-medium text-gray-600">Price</th>
                <th className="px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {userApplications.map((proposal) => (
                <tr key={proposal._id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{proposal.title}</td>
                  <td className="px-4 py-3">{proposal.category.name}</td>
                  <td className="px-4 py-3">{proposal.location.city}</td>
                  <td className="px-4 py-3">
                    {proposal.proposedPrice} {proposal.budgetRange.currency}
                  </td>
                  <td className="px-4 py-3 capitalize">
                    <span
                      className={`inline-block px-2 py-1 rounded-full text-xs ${
                        proposal.applications[0].status === 'accepted'
                          ? 'bg-green-100 text-green-700'
                          : proposal.applications[0].status === 'rejected'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {proposal.applications[0].status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleWithdraw( proposal._id,proposal.applications[0]._id)}
                      className="text-red-600 hover:text-red-800 text-sm"
                      disabled={proposal.applications[0].status === 'accepted' || proposal.applications[0].status === 'rejected' }
                    >
                      Withdraw
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyApplicationsPage;
 