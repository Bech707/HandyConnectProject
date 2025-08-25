import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import ApiService from '../services/api';

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await ApiService.getCategories();
        if (response.success) {
          setCategories(response.categories);
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
        setCategories([
          { name: 'Plumbing', icon: '🔧' },
          { name: 'Electrical', icon: '⚡' },
          { name: 'Carpentry', icon: '🔨' },
          { name: 'Cleaning', icon: '🧽' },
          { name: 'Painting', icon: '🎨' },
          { name: 'Gardening', icon: '🌱' }
        ]);
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  const regions = ['Adamawa', 'Centre', 'East', 'Far North', 'Littoral', 'North', 'Northwest', 'South', 'Southwest', 'West'];

  return (
    <>
      <Header />
      
      {/* Hero Section */}
      <section className="text-white py-20 relative overflow-hidden min-h-[600px]" style={{
        backgroundImage: `url('/handy hero.png')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}>
        <div className="absolute inset-0 bg-[rgb(6,41,70)] bg-opacity-70"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Connect with <br />
              <span className="text-[#FFCA28]">Trusted Service Providers</span> <br />
              in Cameroon
            </h1>
            <p className="text-lg md:text-xl text-blue-100 mb-10 max-w-3xl mx-auto">
              From plumbers to tailors, find verified professionals for all your needs. 
              Quality service, guaranteed satisfaction.
            </p>

            {/* Search Bar */}
            <div className="bg-white rounded-2xl p-6 shadow-2xl max-w-4xl mx-auto mb-8">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    placeholder="What service do you need?"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#FFCA28] focus:border-transparent text-gray-800 text-lg"
                  />
                </div>
                <div className="md:w-64 relative">
                  <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <select
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                    className="w-full pl-10 pr-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#FFCA28] focus:border-transparent text-gray-800 text-lg appearance-none"
                  >
                    <option value="">Location in Cameroon</option>
                    {regions.map(region => (
                      <option key={region} value={region}>{region}</option>
                    ))}
                  </select>
                </div>
                <button className="bg-[#FFCA28] text-[rgb(6,41,70)] px-8 py-4 rounded-xl font-bold text-lg hover:bg-yellow-300 transition-colors whitespace-nowrap">
                  Find Services
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-white py-8 border-b border-gray-200">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-[rgb(6,41,70)] mb-2">2,500+</div>
              <div className="text-gray-600">Verified Providers</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-[rgb(6,41,70)] mb-2">50+</div>
              <div className="text-gray-600">Service Categories</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-[rgb(6,41,70)] mb-2">4.8/5</div>
              <div className="text-gray-600">Average Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* Two Ways to Get Service */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[rgb(6,41,70)] mb-4">
              Two Ways to Get Service
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Choose the approach that works best for you
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* Browse Providers */}
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-[#FFCA28] rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-[rgb(6,41,70)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-[rgb(6,41,70)] mb-2">Browse Providers</h3>
                <p className="text-gray-600">Find and contact service providers directly</p>
              </div>
              
              <ul className="space-y-3 mb-8">
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-gray-700">View profiles and ratings</span>
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-gray-700">Compare prices and services</span>
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-gray-700">Book instantly</span>
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-gray-700">Direct communication</span>
                </li>
              </ul>
              
              <Link
                to="/providers"
                className="block w-full bg-[rgb(6,41,70)] text-white text-center py-3 rounded-xl font-semibold hover:bg-blue-900 transition-colors"
              >
                Browse Providers
              </Link>
            </div>

            {/* Post a Task */}
            <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-[#FFCA28] rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-[rgb(6,41,70)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-[rgb(6,41,70)] mb-2">Post a Service Request</h3>
                <p className="text-gray-600">Let providers come to you with offers</p>
              </div>
              
              <ul className="space-y-3 mb-8">
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-gray-700">Describe your needs</span>
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-gray-700">Receive multiple offers</span>
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-gray-700">Choose the best offer</span>
                </li>
                <li className="flex items-center">
                  <svg className="w-5 h-5 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-gray-700">Negotiate terms</span>
                </li>
              </ul>
              
              <Link
                to="/client/post-task"
                className="block w-full bg-[#FFCA28] text-[rgb(6,41,70)] text-center py-3 rounded-xl font-semibold hover:bg-yellow-300 transition-colors"
              >
                Post a Request
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Service Categories */}
      <section className="py-16 bg-blue-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[rgb(6,41,70)] mb-4">
              Popular Service Categories
            </h2>
            <p className="text-gray-600 text-lg">
              Discover the most requested services in your area
            </p>
          </div>

          {loadingCategories ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[rgb(6,41,70)]"></div>
              <p className="mt-2 text-gray-600">Loading categories...</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {categories.slice(0, 12).map((category, index) => (
                <Link
                  key={index}
                  to={`/providers?category=${encodeURIComponent(category.name)}`}
                  className="bg-white hover:bg-[#FFCA28] hover:bg-opacity-20 rounded-xl p-6 text-center transition-all duration-300 group shadow-sm"
                >
                  <div className="text-4xl mb-3">{category.icon}</div>
                  <h3 className="font-semibold text-[rgb(6,41,70)] group-hover:text-[rgb(6,41,70)]">
                    {category.name}
                  </h3>
                </Link>
              ))}
            </div>
          )}

          <div className="text-center mt-8">
            <Link
              to="/categories"
              className="inline-flex items-center text-[rgb(6,41,70)] font-semibold hover:text-blue-800 transition-colors"
            >
              View All Categories
              <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Service Requests */}
      <section className="py-16 bg-yellow-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[rgb(6,41,70)] mb-4">
              Recent Service Requests
            </h2>
            <p className="text-gray-600 text-lg">
              See what services people are looking for in your area
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {/* Sample Request 1 */}
            <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-[#FFCA28] rounded-full flex items-center justify-center mr-3">
                    <span className="text-[rgb(6,41,70)] font-bold">🔧</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-[rgb(6,41,70)]">Plumbing Repair</h3>
                    <p className="text-sm text-gray-500">Posted 2 hours ago</p>
                  </div>
                </div>
                <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">Open</span>
              </div>
              <p className="text-gray-600 mb-4">Need urgent plumbing repair for kitchen sink leak in Yaoundé.</p>
              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <span>📍 Yaoundé, Centre</span>
                <span>💰 15,000 - 25,000 FCFA</span>
              </div>
              <button className="w-full bg-[rgb(6,41,70)] text-white py-2 rounded-lg font-semibold hover:bg-blue-900 transition-colors">
                Apply Now
              </button>
            </div>

            {/* Sample Request 2 */}
            <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-[#FFCA28] rounded-full flex items-center justify-center mr-3">
                    <span className="text-[rgb(6,41,70)] font-bold">🧽</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-[rgb(6,41,70)]">House Cleaning</h3>
                    <p className="text-sm text-gray-500">Posted 5 hours ago</p>
                  </div>
                </div>
                <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">3 Offers</span>
              </div>
              <p className="text-gray-600 mb-4">Weekly house cleaning service needed for 3-bedroom apartment.</p>
              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <span>📍 Douala, Littoral</span>
                <span>💰 20,000 - 30,000 FCFA</span>
              </div>
              <button className="w-full bg-[rgb(6,41,70)] text-white py-2 rounded-lg font-semibold hover:bg-blue-900 transition-colors">
                Apply Now
              </button>
            </div>

            {/* Sample Request 3 */}
            <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-[#FFCA28] rounded-full flex items-center justify-center mr-3">
                    <span className="text-[rgb(6,41,70)] font-bold">⚡</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-[rgb(6,41,70)]">Electrical Work</h3>
                    <p className="text-sm text-gray-500">Posted 1 day ago</p>
                  </div>
                </div>
                <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">In Progress</span>
              </div>
              <p className="text-gray-600 mb-4">Installation of ceiling fans and electrical outlets in new office.</p>
              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <span>📍 Bamenda, Northwest</span>
                <span>💰 40,000 - 60,000 FCFA</span>
              </div>
              <button className="w-full bg-gray-400 text-white py-2 rounded-lg font-semibold cursor-not-allowed" disabled>
                In Progress
              </button>
            </div>
          </div>

          <div className="text-center mt-8">
            <Link
              to="/tasks"
              className="inline-flex items-center text-[rgb(6,41,70)] font-semibold hover:text-blue-800 transition-colors"
            >
              View All Requests
              <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-blue-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[rgb(6,41,70)] mb-4">
              Why Choose HandyConnect?
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              We make it easy and safe to connect with trusted service providers
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-[#FFCA28] rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-[rgb(6,41,70)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-[rgb(6,41,70)] mb-2">Verified Providers</h3>
              <p className="text-gray-600">All service providers are verified with ID and background checks</p>
            </div>

            {/* Feature 2 */}
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-[#FFCA28] rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-[rgb(6,41,70)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-[rgb(6,41,70)] mb-2">Local Coverage</h3>
              <p className="text-gray-600">Find services in all 10 regions of Cameroon, from Yaoundé to Maroua</p>
            </div>

            {/* Feature 3 */}
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-[#FFCA28] rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-[rgb(6,41,70)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-[rgb(6,41,70)] mb-2">Secure Payments</h3>
              <p className="text-gray-600">Escrow payment system ensures safe transactions for both clients and providers</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-gray-50 py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[rgb(6,41,70)] mb-4">
              How It Works
            </h2>
            <p className="text-gray-600 text-lg">
              Getting the help you need is simple and straightforward
            </p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-8">
            {/* Step 1 */}
            <div className="text-center">
              <div className="w-12 h-12 bg-[#FFCA28] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-[rgb(6,41,70)] font-bold text-xl">1</span>
              </div>
              <h3 className="text-lg font-semibold text-[rgb(6,41,70)] mb-2">Post Your Job</h3>
              <p className="text-gray-600">Describe what you need and your location</p>
            </div>

            {/* Step 2 */}
            <div className="text-center">
              <div className="w-12 h-12 bg-[#FFCA28] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-[rgb(6,41,70)] font-bold text-xl">2</span>
              </div>
              <h3 className="text-lg font-semibold text-[rgb(6,41,70)] mb-2">Get Proposals</h3>
              <p className="text-gray-600">Receive offers from qualified providers</p>
            </div>

            {/* Step 3 */}
            <div className="text-center">
              <div className="w-12 h-12 bg-[#FFCA28] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-[rgb(6,41,70)] font-bold text-xl">3</span>
              </div>
              <h3 className="text-lg font-semibold text-[rgb(6,41,70)] mb-2">Choose & Negotiate</h3>
              <p className="text-gray-600">Select the best provider and agree on terms</p>
            </div>

            {/* Step 4 */}
            <div className="text-center">
              <div className="w-12 h-12 bg-[#FFCA28] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-[rgb(6,41,70)] font-bold text-xl">4</span>
              </div>
              <h3 className="text-lg font-semibold text-[rgb(6,41,70)] mb-2">Pay & Review</h3>
              <p className="text-gray-600">Pay securely and leave a review</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
};

export default Home;
