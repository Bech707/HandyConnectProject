import React from 'react';
import Header from '../Header';
import Footer from '../Footer';

const SuccessScreen = () => {
  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-white text-4xl">✅</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Task Posted Successfully!</h2>
          <p className="text-gray-600 mb-6">
            Your task has been posted and service providers will start applying soon.
          </p>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[rgb(6,41,70)] mx-auto"></div>
          <p className="text-sm text-gray-500 mt-4">Redirecting to your bookings...</p>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default SuccessScreen;
