import React from 'react';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'statistics', label: 'Statistics', icon: '📊' },
    { id: 'providers', label: 'Service Providers', icon: '👨‍�' },
    { id: 'clients', label: 'Clients', icon: '�' },
    { id: 'categories', label: 'Categories', icon: '�' },
    { id: 'tasks', label: 'Tasks', icon: '✓' }
  ];

  return (
    <div className="w-64 bg-white shadow-lg">
      <div className="p-6 bg-[#FFCA28]">
        <h2 className="text-xl font-bold text-white">Admin Dashboard</h2>
      </div>
      
      <nav className="mt-6">
        <div className="px-4 space-y-2">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center w-full px-4 py-3 rounded-lg transition-colors ${
                activeTab === item.id
                  ? 'bg-[#FFCA28] bg-opacity-10 text-[#FFCA28]'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <span className="mr-3">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;
