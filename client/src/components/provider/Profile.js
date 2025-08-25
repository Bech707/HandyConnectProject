import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import ApiService from '../../services/api';

const Profile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    bio: '',
    hourlyRate: '',
    categories: [],
    location: {
      region: '',
      city: '',
      quarter: ''
    },
    workingHours: {
      start: '',
      end: ''
    },
    availableDays: []
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await ApiService.getProviderProfile();
      if (response.success) {
        setProfile(response.profile);
        setFormData({
          name: response.profile.name,
          phone: response.profile.phone,
          email: response.profile.email,
          bio: response.profile.bio,
          hourlyRate: response.profile.hourlyRate,
          categories: response.profile.categories,
          location: response.profile.location,
          workingHours: response.profile.workingHours,
          availableDays: response.profile.availableDays
        });
      } else {
        setError('Failed to load profile');
      }
    } catch (error) {
      setError(error.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else if (type === 'checkbox') {
      if (checked) {
        setFormData(prev => ({
          ...prev,
          availableDays: [...prev.availableDays, value]
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          availableDays: prev.availableDays.filter(day => day !== value)
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await ApiService.updateProviderProfile(formData);
      if (response.success) {
        setProfile(response.profile);
        setEditMode(false);
      }
    } catch (error) {
      setError(error.message || 'Failed to update profile');
    }
  };

  if (loading) {
    return <div className="loading-spinner">Loading...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Provider Profile</h2>
          <button
            onClick={() => setEditMode(!editMode)}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            {editMode ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>

        {editMode ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-700 mb-2">Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Phone</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Bio</label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                className="w-full p-2 border rounded"
                rows="4"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Hourly Rate (XAF)</label>
              <input
                type="number"
                name="hourlyRate"
                value={formData.hourlyRate}
                onChange={handleChange}
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Region</label>
              <input
                type="text"
                name="location.region"
                value={formData.location.region}
                onChange={handleChange}
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">City</label>
              <input
                type="text"
                name="location.city"
                value={formData.location.city}
                onChange={handleChange}
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Quarter</label>
              <input
                type="text"
                name="location.quarter"
                value={formData.location.quarter}
                onChange={handleChange}
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Working Hours</label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-600">Start</label>
                  <input
                    type="time"
                    name="workingHours.start"
                    value={formData.workingHours.start}
                    onChange={handleChange}
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600">End</label>
                  <input
                    type="time"
                    name="workingHours.end"
                    value={formData.workingHours.end}
                    onChange={handleChange}
                    className="w-full p-2 border rounded"
                  />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Available Days</label>
              <div className="grid grid-cols-2 gap-2">
                {days.map(day => (
                  <div key={day} className="flex items-center">
                    <input
                      type="checkbox"
                      id={day}
                      name="availableDays"
                      value={day}
                      checked={formData.availableDays.includes(day)}
                      onChange={handleChange}
                      className="mr-2"
                    />
                    <label htmlFor={day}>{day}</label>
                  </div>
                ))}
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-green-500 text-white py-2 rounded hover:bg-green-600"
            >
              Save Changes
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-gray-500">Name</label>
              <p className="font-medium">{profile.name}</p>
            </div>
            <div>
              <label className="block text-gray-500">Phone</label>
              <p className="font-medium">{profile.phone}</p>
            </div>
            <div>
              <label className="block text-gray-500">Email</label>
              <p className="font-medium">{profile.email}</p>
            </div>
            <div>
              <label className="block text-gray-500">Bio</label>
              <p className="font-medium">{profile.bio}</p>
            </div>
            <div>
              <label className="block text-gray-500">Hourly Rate</label>
              <p className="font-medium">{profile.hourlyRate} XAF</p>
            </div>
            <div>
              <label className="block text-gray-500">Location</label>
              <p className="font-medium">
                {profile.location.quarter}, {profile.location.city}, {profile.location.region}
              </p>
            </div>
            <div>
              <label className="block text-gray-500">Working Hours</label>
              <p className="font-medium">
                {profile.workingHours.start} - {profile.workingHours.end}
              </p>
            </div>
            <div>
              <label className="block text-gray-500">Available Days</label>
              <p className="font-medium">{profile.availableDays.join(', ')}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
