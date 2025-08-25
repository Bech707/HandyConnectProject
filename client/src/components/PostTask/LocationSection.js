import React from 'react';

const regions = [
  'Adamawa', 'Centre', 'East', 'Far North', 'Littoral',
  'North', 'Northwest', 'South', 'Southwest', 'West'
];

const LocationSection = ({ formData, errors, cities, handleInputChange }) => {
  return (
    <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-8 border border-yellow-100">
      <h2 className="text-2xl font-bold text-[rgb(6,41,70)] mb-6 flex items-center">
        <span className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center mr-3">
          <span className="text-white font-bold">2</span>
        </span>
        Location
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Region */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Region *
          </label>
          <select
            name="region"
            value={formData.region}
            onChange={handleInputChange}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-colors ${
              errors.region ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Select region</option>
            {regions.map(region => (
              <option key={region} value={region}>{region}</option>
            ))}
          </select>
          {errors.region && <p className="text-red-500 text-sm mt-1">{errors.region}</p>}
        </div>

        {/* City */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            City *
          </label>
          <select
            name="city"
            value={formData.city}
            onChange={handleInputChange}
            disabled={!formData.region}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-colors ${
              errors.city ? 'border-red-500' : 'border-gray-300'
            } ${!formData.region ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          >
            <option value="">Select city</option>
            {cities.map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
          {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city}</p>}
        </div>

        {/* Quarter */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Quarter *
          </label>
          <input
            type="text"
            name="quarter"
            value={formData.quarter}
            onChange={handleInputChange}
            placeholder="e.g., Bastos, Akwa"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-colors ${
              errors.quarter ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.quarter && <p className="text-red-500 text-sm mt-1">{errors.quarter}</p>}
        </div>
      </div>
    </div>
  );
};

export default LocationSection;
