import React from 'react';
import { useAuth } from '../../contexts/AuthContext';

const Settings = () => {
  const { user } = useAuth();
  
  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-6">Provider Settings</h2>
        
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4">Notifications</h3>
            <div className="space-y-3">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="emailNotifications"
                  className="mr-3"
                  defaultChecked
                />
                <label htmlFor="emailNotifications">Email Notifications</label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="smsNotifications"
                  className="mr-3"
                  defaultChecked
                />
                <label htmlFor="smsNotifications">SMS Notifications</label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="pushNotifications"
                  className="mr-3"
                  defaultChecked
                />
                <label htmlFor="pushNotifications">Push Notifications</label>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Privacy</h3>
            <div className="space-y-3">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="profileVisibility"
                  className="mr-3"
                  defaultChecked
                />
                <label htmlFor="profileVisibility">Public Profile</label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="locationSharing"
                  className="mr-3"
                  defaultChecked
                />
                <label htmlFor="locationSharing">Share Location</label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="availability"
                  className="mr-3"
                  defaultChecked
                />
                <label htmlFor="availability">Show Availability Status</label>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Business Settings</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-gray-700 mb-2">Auto-Accept Tasks</label>
                <select className="w-full p-2 border rounded">
                  <option value="manual">Manual Review</option>
                  <option value="auto">Auto-Accept</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-700 mb-2">Payment Method</label>
                <select className="w-full p-2 border rounded">
                  <option value="mtn">MTN Mobile Money</option>
                  <option value="orange">Orange Money</option>
                  <option value="bank">Bank Transfer</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Language & Region</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-gray-700 mb-2">Language</label>
                <select className="w-full p-2 border rounded">
                  <option value="en">English</option>
                  <option value="fr">Français</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-700 mb-2">Time Zone</label>
                <select className="w-full p-2 border rounded">
                  <option value="UTC">UTC</option>
                  <option value="UTC+1">UTC+1</option>
                </select>
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
            >
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
