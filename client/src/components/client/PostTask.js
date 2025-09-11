import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import ApiService from '../../services/api';
import Header from '../Header';
import Footer from '../Footer';

const PostTask = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    location: {
      region: '',
      city: '',
      quarter: ''
    },
    budgetRange: {
      min: '',
      max: '',
      currency: 'XAF'
    },
    preferredDate: '',
    urgency: 'medium',
    attachments: []
  });

  // UI state
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [categories, setCategories] = useState([]);
  const [cities, setCities] = useState([]);
  const [showSuccess, setShowSuccess] = useState(false);

  // Cameroon regions
  const regions = [
    'Adamawa', 'Centre', 'East', 'Far North', 'Littoral',
    'North', 'Northwest', 'South', 'Southwest', 'West'
  ];

  // Cities by region (simplified - would come from API)
  const citiesByRegion = {
    'Centre': ['Yaoundé', 'Mbalmayo', 'Obala', 'Mfou', 'Akonolinga'],
    'Littoral': ['Douala', 'Edea', 'Nkongsamba', 'Loum', 'Mbanga'],
    'West': ['Bafoussam', 'Dschang', 'Mbouda', 'Bandjoun', 'Foumban'],
    'Northwest': ['Bamenda', 'Kumbo', 'Wum', 'Ndop', 'Mbengwi'],
    'Southwest': ['Buea', 'Limbe', 'Kumba', 'Mamfe', 'Tiko'],
    'North': ['Garoua', 'Maroua', 'Ngaoundéré', 'Guider', 'Mokolo'],
    'Far North': ['Maroua', 'Kousseri', 'Mora', 'Yagoua', 'Kaélé'],
    'Adamawa': ['Ngaoundéré', 'Meiganga', 'Tibati', 'Banyo', 'Tignère'],
    'East': ['Bertoua', 'Batouri', 'Abong-Mbang', 'Yokadouma', 'Moloundou'],
    'South': ['Ebolowa', 'Kribi', 'Sangmélima', 'Ambam', 'Djoum']
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await ApiService.getCategories();
        if (response.categories) {
          setCategories(response.categories.map(cat => ({name:cat.name ,_id:cat._id})));
        } else {
          setErrors(prev => ({
            ...prev,
            submit: 'Failed to load categories. Please try again.'
          }));
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
        setErrors(prev => ({
          ...prev,
          submit: 'Failed to load categories. Please try again.'
        }));
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    // Update cities when region changes
    if (formData.location.region) {
      setCities(citiesByRegion[formData.location.region] || []);
      // setFormData(prev => ({ ...prev, city: '' })); // Reset city when region changes
    }
  }, [formData.location.region]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Handle nested objects (location and budgetRange)
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    setFormData(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...files]
    }));
  };

  const removeAttachment = (index) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) newErrors.title = 'Task title is required';
    if (!formData.category) newErrors.category = 'Category is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.location.region) newErrors.region = 'Region is required';
    if (!formData.location.city) newErrors.city = 'City is required';
    if (!formData.location.quarter.trim()) newErrors.quarter = 'Quarter is required';
    if (!formData.preferredDate) newErrors.preferredDate = 'Preferred date is required';
    if (!formData.preferredTime) newErrors.preferredTime = 'Preferred time is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    
    try {
      // Create FormData for file upload
      const submitData = new FormData();
      // Validate required fields
      if (!formData.title || !formData.description || !formData.category ||
          !formData.location.region || !formData.location.city || !formData.location.quarter ||
          !formData.budgetRange.min || !formData.budgetRange.max || !formData.preferredDate) {
        throw new Error('Please fill in all required fields');
      }

      // Add basic fields
      submitData.append('title', formData.title);
      submitData.append('description', formData.description);
      submitData.append('category', formData.category);
      
      // Add location fields
      submitData.append('region', formData.location.region);
      submitData.append('city', formData.location.city);
      submitData.append('quarter', formData.location.quarter);
      
      // Add budget fields
      submitData.append('budgetMin', formData.budgetRange.min);
      submitData.append('budgetMax', formData.budgetRange.max);
      submitData.append('currency', formData.budgetRange.currency || 'XAF');
      
      // Add date and urgency
      submitData.append('preferredDate', formData.preferredDate);
      submitData.append('urgency', formData.urgency || 'medium');
      
      // Add attachments
      if (formData.attachments && formData.attachments.length > 0) {
        formData.attachments.forEach(file => {
          submitData.append('attachments', file);
        });
      }
      
      // Add user ID
      submitData.append('clientId', user._id);
      
      // Send the task data to the server
      const response = await ApiService.createTask(submitData);
      
      if (response.success) {
        setShowSuccess(true);
        setTimeout(() => {
          navigate('/dashboard/bookings');
        }, 2000);
      } else {
        throw new Error(response.message || 'Failed to create task');
      }
      
    } catch (error) {
      console.error('Error creating task:', error);
      setErrors({ submit: 'Failed to create task. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = () => {
    const { title, description, category, location, budgetRange, preferredDate } = formData;
    
    return (
      title?.trim() && 
      description?.trim() && 
      category &&
      location?.region &&
      location?.city &&
      location?.quarter?.trim() &&
      budgetRange?.min &&
      budgetRange?.max &&
      preferredDate
    );
  };
// console.log(categories);

  if (showSuccess) {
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
              
              {/* Task Details */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100">
                <h2 className="text-2xl font-bold text-[rgb(6,41,70)] mb-6 flex items-center">
                  <span className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3">
                    <span className="text-white font-bold">1</span>
                  </span>
                  Task Details
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Task Title */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Task Title *
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="e.g., Fix leaking kitchen faucet"
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                        errors.title ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Category *
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                        errors.category ? 'border-red-500' : 'border-gray-300'
                      }`}
                    >
                      <option value="">Select a category</option>
                      {categories.map(category => (
                        <option key={category._id} value={category._id}>{category.name}</option>
                      ))}
                    </select>
                    {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category}</p>}
                  </div>

                  {/* Budget */}
                  <div className='flex'>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Budget (Min)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-3 text-gray-500">FCFA</span>
                        <input
                          type="number"
                          name="budgetRange.min"
                          value={formData.budgetRange.min}
                          onChange={handleInputChange}
                          placeholder="0"
                          className="w-full pl-16 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Budget (Max)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-3 text-gray-500">FCFA</span>
                        <input
                          type="number"
                          name="budgetRange.max"
                          value={formData.budgetRange.max}
                          onChange={handleInputChange}
                          placeholder="0"
                          className="w-full pl-16 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Description *
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows={4}
                      placeholder="Provide detailed description of the task, including any specific requirements..."
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors resize-none ${
                        errors.description ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
                  </div>
                </div>
              </div>

              {/* Location */}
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
                      name="location.region"
                      value={formData.location.region}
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
                      name="location.city"
                      value={formData.location.city}
                      onChange={handleInputChange}
                      disabled={!formData.location.region}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-colors ${
                        errors.city ? 'border-red-500' : 'border-gray-300'
                      } ${!formData.location.region ? 'bg-gray-100 cursor-not-allowed' : ''}`}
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
                      name="location.quarter"
                      value={formData.location.quarter}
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

              {/* Schedule & Preferences */}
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

              {/* Attachments */}
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 border border-purple-100">
                <h2 className="text-2xl font-bold text-[rgb(6,41,70)] mb-6 flex items-center">
                  <span className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center mr-3">
                    <span className="text-white font-bold">4</span>
                  </span>
                  Attachments (Optional)
                </h2>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Upload Images or Documents
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-400 transition-colors">
                    <input
                      type="file"
                      multiple
                      accept="image/*,.pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="file-upload"
                    />
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-purple-600 text-2xl">📎</span>
                      </div>
                      <p className="text-gray-600 mb-2">Click to upload files</p>
                      <p className="text-sm text-gray-500">Images (PNG, JPG) or PDF files</p>
                    </label>
                  </div>
                  
                  {/* Uploaded Files */}
                  {formData.attachments.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {formData.attachments.map((file, index) => (
                        <div key={index} className="flex items-center justify-between bg-white p-3 rounded-lg border">
                          <div className="flex items-center space-x-3">
                            <span className="text-purple-600">📄</span>
                            <span className="text-sm text-gray-700">{file.name}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeAttachment(index)}
                            className="text-red-500 hover:text-red-700 transition-colors"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <div className="text-center pt-8">
                {errors.submit && (
                  <p className="text-red-500 text-sm mb-4">{errors.submit}</p>
                )}
                <button
                  type="submit"
                  disabled={!isFormValid() || loading}
                  className={`px-12 py-4 rounded-lg font-semibold text-lg transition-all duration-200 ${
                    isFormValid() && !loading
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
