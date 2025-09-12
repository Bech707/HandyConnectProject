import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ApiService from '../services/api';

const Register = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: 'client',
    location: {
      region: '',
      city: '',
      quarter: ''
    },
    idDocumentType: '',
    idDocumentUrl: '',
    profilePictureUrl: '',
    categories: [],
    certificates: [],
    bio: ''
  });
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const { register, isLoading } = useAuth();

  // Cameroon regions and cities
  const cameroonRegions = {
    'Adamawa': ['Ngaoundéré', 'Tibati', 'Tignère', 'Banyo', 'Meiganga'],
    'Centre': ['Yaoundé', 'Mbalmayo', 'Obala', 'Akonolinga', 'Bafia'],
    'East': ['Bertoua', 'Batouri', 'Abong-Mbang', 'Yokadouma', 'Moloundou'],
    'Far North': ['Maroua', 'Garoua', 'Mokolo', 'Kousséri', 'Yagoua'],
    'Littoral': ['Douala', 'Nkongsamba', 'Edéa', 'Kribi', 'Limbé'],
    'North': ['Garoua', 'Ngaoundéré', 'Poli', 'Tcholliré', 'Rey Bouba'],
    'Northwest': ['Bamenda', 'Kumbo', 'Wum', 'Ndop', 'Mbengwi'],
    'South': ['Ebolowa', 'Sangmélima', 'Kribi', 'Campo', 'Ambam'],
    'Southwest': ['Buea', 'Limbe', 'Kumba', 'Mamfe', 'Tiko'],
    'West': ['Bafoussam', 'Dschang', 'Mbouda', 'Bandjoun', 'Foumban']
  };

  // Load categories on component mount
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await ApiService.getCategories();
        if (response.success) {
          setCategories(response.categories);
        }
      } catch (error) {
        console.error('Failed to load categories:', error);
      }
    };
    loadCategories();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleCategoryChange = (categoryId) => {
    setFormData(prev => ({
      ...prev,
      categories: prev.categories.includes(categoryId)
        ? prev.categories.filter(id => id !== categoryId)
        : [...prev.categories, categoryId]
    }));
  };

  const formatPhoneNumber = (phone) => {
    // Remove all non-digits
    const cleaned = phone.replace(/\D/g, '');
    
    // If starts with 237, remove it (country code)
    const withoutCountryCode = cleaned.startsWith('237') ? cleaned.slice(3) : cleaned;
    
    // Format as XXX XXX XXX
    if (withoutCountryCode.length >= 6) {
      return withoutCountryCode.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3');
    } else if (withoutCountryCode.length >= 3) {
      return withoutCountryCode.replace(/(\d{3})(\d{0,3})/, '$1 $2');
    }
    return withoutCountryCode;
  };

  const handlePhoneChange = (e) => {
    const formatted = formatPhoneNumber(e.target.value);
    setFormData(prev => ({ ...prev, phone: formatted }));
  };

  const validateStep = (step) => {
    switch (step) {
      case 1:
        if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
          setError('Please fill in all required fields');
          return false;
        }
        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match');
          return false;
        }
        if (formData.password.length < 6) {
          setError('Password must be at least 6 characters long');
          return false;
        }
        break;
      case 2:
        if (!formData.location.region || !formData.location.city || !formData.location.quarter) {
          setError('Please provide complete location information');
          return false;
        }
        break;
      case 3:
        if (!formData.idDocumentType || !formData.idDocumentUrl) {
          setError('Please upload your ID document');
          return false;
        }
        break;
      case 4:
        if (formData.role === 'provider' && formData.categories.length === 0) {
          setError('Please select at least one service category');
          return false;
        }
        break;
    }
    setError(null);
    return true;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => prev - 1);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep(currentStep)) return;

    const result = await register(formData);
    if (!result.success) {
      setError(result.message);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="mt-1 block w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCA28]"
                placeholder="Enter your full name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="mt-1 block w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCA28]"
                placeholder="Enter your email"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Password</label>
              <div className="mt-1 relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="block w-full px-3 py-3 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCA28]"
                  placeholder="Create a password"
                  required
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {showPassword ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    )}
                  </svg>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className="mt-1 block w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCA28]"
                placeholder="Confirm your password"
                required
              />
            </div>

            {/* <div>
              <label className="block text-sm font-medium text-gray-700">Account Type</label>
              <div className="mt-2 space-y-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="role"
                    value="client"
                    checked={formData.role === 'client'}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-[#FFCA28] focus:ring-[#FFCA28]"
                  />
                  <span className="ml-2 text-sm text-gray-700">Client - I need services</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="role"
                    value="provider"
                    checked={formData.role === 'provider'}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-[#FFCA28] focus:ring-[#FFCA28]"
                  />
                  <span className="ml-2 text-sm text-gray-700">Service Provider - I offer services</span>
                </label>
              </div>
            </div> */}
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handlePhoneChange}
                className="mt-1 block w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCA28]"
                placeholder="XXX XXX XXX"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Region</label>
              <select
                name="location.region"
                value={formData.location.region}
                onChange={handleInputChange}
                className="mt-1 block w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCA28]"
                required
              >
                <option value="">Select Region</option>
                {Object.keys(cameroonRegions).map(region => (
                  <option key={region} value={region}>{region}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">City</label>
              <select
                name="location.city"
                value={formData.location.city}
                onChange={handleInputChange}
                className="mt-1 block w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCA28]"
                required
                disabled={!formData.location.region}
              >
                <option value="">Select City</option>
                {formData.location.region && cameroonRegions[formData.location.region]?.map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Quarter/Neighborhood</label>
              <input
                type="text"
                name="location.quarter"
                value={formData.location.quarter}
                onChange={handleInputChange}
                className="mt-1 block w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCA28]"
                placeholder="Enter your quarter or neighborhood"
                required
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">ID Document Type</label>
              <select
                name="idDocumentType"
                value={formData.idDocumentType}
                onChange={handleInputChange}
                className="mt-1 block w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCA28]"
                required
              >
                <option value="">Select ID Type</option>
                <option value="National ID">National ID Card</option>
                <option value="Passport">Passport</option>
                <option value="Driver's License">Driver's License</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Upload ID Document</label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg">
                <div className="space-y-1 text-center">
                  <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div className="flex text-sm text-gray-600">
                    <label className="relative cursor-pointer bg-white rounded-md font-medium text-[rgb(6,41,70)] hover:text-blue-800 focus-within:outline-none">
                      <span>Upload a file</span>
                      <input
                        type="file"
                        className="sr-only"
                        accept="image/*,.pdf"
                        onChange={(e) => {
                          // Simulate file upload - in real app, upload to server/cloud
                          if (e.target.files[0]) {
                            setFormData(prev => ({
                              ...prev,
                              idDocumentUrl: `uploaded_${e.target.files[0].name}`
                            }));
                          }
                        }}
                      />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-gray-500">PNG, JPG, PDF up to 10MB</p>
                  {formData.idDocumentUrl && (
                    <p className="text-sm text-green-600">✓ File uploaded: {formData.idDocumentUrl}</p>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Profile Picture (Optional)</label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg">
                <div className="space-y-1 text-center">
                  <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div className="flex text-sm text-gray-600">
                    <label className="relative cursor-pointer bg-white rounded-md font-medium text-[rgb(6,41,70)] hover:text-blue-800">
                      <span>Upload profile picture</span>
                      <input
                        type="file"
                        className="sr-only"
                        accept="image/*"
                        onChange={(e) => {
                          if (e.target.files[0]) {
                            setFormData(prev => ({
                              ...prev,
                              profilePictureUrl: `uploaded_${e.target.files[0].name}`
                            }));
                          }
                        }}
                      />
                    </label>
                  </div>
                  {formData.profilePictureUrl && (
                    <p className="text-sm text-green-600">✓ Profile picture uploaded</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            {formData.role === 'provider' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Select Service Categories
                  </label>
                  <div className="grid grid-cols-2 gap-3 max-h-60 overflow-y-auto">
                    {categories.length === 0 ? (
                      <div className="col-span-2 text-center py-4">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FFCA28] mx-auto"></div>
                        <p className="mt-2 text-sm text-gray-600">Loading categories...</p>
                      </div>
                    ) : categories.map(category => (
                      <label key={category._id} className="flex items-center p-3 border rounded-lg hover:bg-gray-50">
                        <input
                          type="checkbox"
                          checked={formData.categories.includes(category._id)}
                          onChange={() => handleCategoryChange(category._id)}
                          className="h-4 w-4 text-[#FFCA28] focus:ring-[#FFCA28] border-gray-300 rounded"
                        />
                        <div className="ml-3">
                          <span className="text-sm font-medium text-gray-700">{category.name}</span>
                          {category.description && (
                            <p className="text-xs text-gray-500">{category.description}</p>
                          )}
                        </div>
                      </label>
                    ))}
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    {formData.categories.length} categories selected
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Professional Bio</label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleInputChange}
                    rows={4}
                    className="mt-1 block w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFCA28]"
                    placeholder="Tell clients about your experience and services..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Certificates (Optional)</label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg">
                    <div className="space-y-1 text-center">
                      <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <div className="flex text-sm text-gray-600">
                        <label className="relative cursor-pointer bg-white rounded-md font-medium text-[rgb(6,41,70)] hover:text-blue-800">
                          <span>Upload certificates</span>
                          <input
                            type="file"
                            className="sr-only"
                            multiple
                            accept="image/*,.pdf"
                            onChange={(e) => {
                              const files = Array.from(e.target.files);
                              setFormData(prev => ({
                                ...prev,
                                certificates: files.map(file => `uploaded_${file.name}`)
                              }));
                            }}
                          />
                        </label>
                      </div>
                      <p className="text-xs text-gray-500">Upload professional certificates or qualifications</p>
                      {formData.certificates.length > 0 && (
                        <p className="text-sm text-green-600">✓ {formData.certificates.length} certificate(s) uploaded</p>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}

            {formData.role === 'client' && (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Ready to Register!</h3>
                <p className="text-gray-600">Click "Complete Registration" to create your client account.</p>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 1: return 'Personal Information';
      case 2: return 'Location & Contact';
      case 3: return 'Identity Verification';
      case 4: return formData.role === 'provider' ? 'Professional Details' : 'Complete Registration';
      default: return '';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center">
            <div className="w-12 h-12 bg-[#FFCA28] rounded-xl flex items-center justify-center">
              <span className="text-[rgb(6,41,70)] font-bold text-2xl">H</span>
            </div>
          </div>
          <h2 className="mt-6 text-3xl font-bold text-[rgb(6,41,70)]">
            Join HandyConnect
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Step {currentStep} of 4: {getStepTitle()}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-[#FFCA28] h-2 rounded-full transition-all duration-300"
            style={{ width: `${(currentStep / 4) * 100}%` }}
          ></div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {renderStep()}

          {/* Navigation Buttons */}
          <div className="flex justify-between space-x-4">
            {currentStep > 1 && (
              <button
                type="button"
                onClick={prevStep}
                className="flex-1 py-3 px-4 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFCA28]"
              >
                Previous
              </button>
            )}
            
            {currentStep < 4 ? (
              <button
                type="button"
                onClick={nextStep}
                className="flex-1 py-3 px-4 border border-transparent rounded-lg text-sm font-medium text-[rgb(6,41,70)] bg-[#FFCA28] hover:bg-yellow-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFCA28]"
              >
                Next
              </button>
            ) : (
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 py-3 px-4 border border-transparent rounded-lg text-sm font-medium text-[rgb(6,41,70)] bg-[#FFCA28] hover:bg-yellow-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FFCA28] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Creating Account...' : 'Complete Registration'}
              </button>
            )}
          </div>
        </form>

        <div className="text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-[rgb(6,41,70)] hover:text-blue-800">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
