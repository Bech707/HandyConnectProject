import React from 'react';
import { usePostTaskForm } from '../hooks/usePostTaskForm';
import Header from './Header';
import Footer from './Footer';
import TaskDetailsSection from './PostTask/TaskDetailsSection';
import LocationSection from './PostTask/LocationSection';
import ScheduleSection from './PostTask/ScheduleSection';
import AttachmentsSection from './PostTask/AttachmentsSection';
import SuccessScreen from './PostTask/SuccessScreen';

const PostTask = () => {
  const {
    formData,
    loading,
    errors,
    categories,
    cities,
    showSuccess,
    handleInputChange,
    handleFileUpload,
    removeAttachment,
    handleSubmit,
    checkFormValidity
  } = usePostTaskForm();

  if (showSuccess) {
    return <SuccessScreen />;
  }

  return (
    <>
      <Header />
      
      {/* Hero Section */}
      <section className="py-12 bg-gradient-to-br from-blue-50 to-yellow-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-[rgb(6,41,70)] mb-4">Post a Task</h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Describe your service needs and get competitive offers from verified providers in Cameroon
            </p>
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSubmit} className="space-y-8">
              
              {/* Task Details Section */}
              <TaskDetailsSection 
                formData={formData}
                errors={errors}
                categories={categories}
                handleInputChange={handleInputChange}
              />

              {/* Location Section */}
              <LocationSection 
                formData={formData}
                errors={errors}
                cities={cities}
                handleInputChange={handleInputChange}
              />

              {/* Schedule & Preferences Section */}
              <ScheduleSection 
                formData={formData}
                errors={errors}
                handleInputChange={handleInputChange}
              />

              {/* Attachments Section */}
              <AttachmentsSection 
                formData={formData}
                handleFileUpload={handleFileUpload}
                removeAttachment={removeAttachment}
              />

              {/* Submit Button */}
              <div className="text-center pt-8">
                {errors.submit && (
                  <p className="text-red-500 text-sm mb-4">{errors.submit}</p>
                )}
                <button
                  type="submit"
                  disabled={!checkFormValidity || loading}
                  className={`px-12 py-4 rounded-lg font-semibold text-lg transition-all duration-200 ${
                    checkFormValidity && !loading
                      ? 'bg-gradient-to-r from-[rgb(6,41,70)] to-blue-700 text-white hover:from-blue-700 hover:to-[rgb(6,41,70)] shadow-lg hover:shadow-xl'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Posting Task...</span>
                    </div>
                  ) : (
                    'Post Task'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
};

export default PostTask;
