import React from 'react';

const ScheduleSection = ({ formData, errors, handleInputChange }) => {
  return (
    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-8 border border-green-100">
      <h2 className="text-2xl font-bold text-[rgb(6,41,70)] mb-6 flex items-center">
        <span className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mr-3">
          <span className="text-white font-bold">3</span>
        </span>
        Schedule & Preferences
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Preferred Date */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Preferred Date *
          </label>
          <input
            type="date"
            name="preferredDate"
            value={formData.preferredDate}
            onChange={handleInputChange}
            min={new Date().toISOString().split('T')[0]}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${
              errors.preferredDate ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.preferredDate && <p className="text-red-500 text-sm mt-1">{errors.preferredDate}</p>}
        </div>

        {/* Preferred Time */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Preferred Time *
          </label>
          <input
            type="time"
            name="preferredTime"
            value={formData.preferredTime}
            onChange={handleInputChange}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${
              errors.preferredTime ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.preferredTime && <p className="text-red-500 text-sm mt-1">{errors.preferredTime}</p>}
        </div>

        {/* Inspection Needed */}
        <div className="md:col-span-2">
          <div className="flex items-start space-x-3">
            <input
              type="checkbox"
              id="inspectionNeeded"
              name="inspectionNeeded"
              checked={formData.inspectionNeeded}
              onChange={handleInputChange}
              className="mt-1 w-5 h-5 text-green-600 border-gray-300 rounded focus:ring-green-500"
            />
            <div>
              <label htmlFor="inspectionNeeded" className="text-sm font-semibold text-gray-700">
                Inspection needed before starting work
              </label>
              {formData.inspectionNeeded && (
                <p className="text-sm text-green-600 mt-1 bg-green-50 p-2 rounded border border-green-200">
                  ℹ️ Service provider may contact you to set an inspection fee.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScheduleSection;
