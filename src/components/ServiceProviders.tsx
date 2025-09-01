import React, { useState } from 'react';
import { Star, MapPin, Clock, Shield, Filter, Search } from 'lucide-react';
import { ChatModal } from './ChatModal';
import { SERVICE_CATEGORIES } from '../data/categories';

interface ServiceProvidersProps {
  onBookService?: (service: any) => void;
  isHomePage?: boolean;
  user?: any;
  onShowLogin?: () => void;
}

export function ServiceProviders({ onBookService, isHomePage, user, onShowLogin }: ServiceProvidersProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [providerType, setProviderType] = useState('all');
  const [sortBy, setSortBy] = useState('rating');
  const [showChat, setShowChat] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(null);

  const handleBookClick = (provider: any) => {
    if (!user) {
      if (onShowLogin) {
        onShowLogin();
      } else {
        alert('Please sign in to book services');
      }
      return;
    }
    if (user.role === 'provider') {
      alert('Providers cannot book services. Switch to client account to book services.');
      return;
    }
    if (onBookService) {
      onBookService(provider);
    }
  };

  const handleMessageClick = (provider: any) => {
    if (!user) {
      if (onShowLogin) {
        onShowLogin();
      } else {
        alert('Please sign in to message providers');
      }
      return;
    }
    setSelectedProvider(provider);
    setShowChat(true);
  };

  const providers = [
    {
      id: 1,
      name: 'Sarah Johnson',
      service: 'Cleaning',
      specificService: 'House Cleaning',
      rating: 4.9,
      reviews: 127,
      distance: '0.3 miles',
      price: '$25/hour',
      availability: 'Available now',
      verified: true,
      professional: true,
      incorporated: true,
      insured: true,
      certified: true,
      backgroundCheck: true,
      addressVerified: true,
      certifications: ['Licensed', 'Insured'],
      image: 'https://images.pexels.com/photos/3765114/pexels-photo-3765114.jpeg?auto=compress&cs=tinysrgb&w=150',
      description: 'Professional house cleaning with eco-friendly products',
      responseTime: '< 1 hour',
      completedJobs: 203
    },
    {
      id: 2,
      name: 'Mike Rodriguez',
      service: 'Home Repair',
      specificService: 'Handyman Services',
      rating: 4.8,
      reviews: 89,
      distance: '0.5 miles',
      price: '$40/hour',
      availability: 'Next day',
      verified: true,
      professional: true,
      incorporated: true,
      insured: true,
      certified: true,
      backgroundCheck: true,
      addressVerified: true,
      certifications: ['Licensed Contractor', 'Bonded'],
      image: 'https://images.pexels.com/photos/3785079/pexels-photo-3785079.jpeg?auto=compress&cs=tinysrgb&w=150',
      description: 'Home repairs, installations, and maintenance',
      responseTime: '< 2 hours',
      completedJobs: 156
    },
    {
      id: 3,
      name: 'Emily Chen',
      service: 'Fitness',
      specificService: 'Personal Training',
      rating: 5.0,
      reviews: 64,
      distance: '0.7 miles',
      price: '$60/session',
      availability: 'Available now',
      verified: true,
      professional: true,
      incorporated: false,
      insured: true,
      certified: true,
      backgroundCheck: true,
      addressVerified: true,
      certifications: ['NASM Certified', 'CPR Certified'],
      image: 'https://images.pexels.com/photos/3768916/pexels-photo-3768916.jpeg?auto=compress&cs=tinysrgb&w=150',
      description: 'Certified fitness trainer specializing in weight loss',
      responseTime: '< 30 min',
      completedJobs: 98
    },
    {
      id: 4,
      name: 'David Thompson',
      service: 'Lawn Care',
      specificService: 'Lawn Maintenance',
      rating: 4.7,
      reviews: 112,
      distance: '0.9 miles',
      price: '$35/hour',
      availability: 'Tomorrow',
      verified: true,
      professional: false,
      certifications: [],
      image: 'https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&w=150',
      description: 'Complete lawn maintenance and landscaping',
      responseTime: '< 3 hours',
      completedJobs: 187
    },
    {
      id: 5,
      name: 'Lisa Park',
      service: 'Pet Care',
      specificService: 'Dog Walking',
      rating: 4.9,
      reviews: 156,
      distance: '0.4 miles',
      price: '$20/walk',
      availability: 'Available now',
      verified: true,
      professional: false,
      certifications: [],
      image: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=150',
      description: 'Reliable pet care with lots of love and attention',
      responseTime: '< 15 min',
      completedJobs: 245
    },
    {
      id: 6,
      name: 'James Wilson',
      service: 'Tutoring',
      specificService: 'Math Tutoring',
      rating: 4.8,
      reviews: 73,
      distance: '0.6 miles',
      price: '$45/hour',
      availability: 'Weekends',
      verified: true,
      professional: true,
      incorporated: false,
      insured: true,
      certified: true,
      backgroundCheck: true,
      addressVerified: true,
      certifications: ['Masters in Education', 'State Certified'],
      image: 'https://images.pexels.com/photos/3769114/pexels-photo-3769114.jpeg?auto=compress&cs=tinysrgb&w=150',
      description: 'Math and science tutoring for all grade levels',
      responseTime: '< 1 hour',
      completedJobs: 124
    }
  ];

  const categories = ['all', ...SERVICE_CATEGORIES.map(cat => cat.id)];

  const filteredProviders = providers.filter(provider => {
    const matchesSearch = provider.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         provider.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         provider.specificService.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || 
                           provider.service.toLowerCase().includes(selectedCategory.toLowerCase()) ||
                           SERVICE_CATEGORIES.find(cat => cat.id === selectedCategory)?.name === provider.service;
    const matchesType = providerType === 'all' || 
      (providerType === 'professional' && provider.professional) ||
      (providerType === 'amateur' && !provider.professional);
    return matchesSearch && matchesCategory && matchesType;
  });

  const displayedProviders = isHomePage ? providers.slice(0, 3) : filteredProviders;

  return (
    <section className={`${isHomePage ? 'py-16 bg-gray-50' : 'py-8'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            {isHomePage ? 'Featured Service Providers' : 'Find Service Providers'}
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Connect with verified professionals in your neighborhood
          </p>
        </div>

        {!isHomePage && (
          <div className="mb-8 space-y-4">
            {/* Search and Filter Bar */}
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search services or providers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div className="flex gap-4">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Categories</option>
                  {SERVICE_CATEGORIES.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
                
                <select
                  value={providerType}
                  onChange={(e) => setProviderType(e.target.value)}
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Providers</option>
                  <option value="professional">Professionals</option>
                  <option value="amateur">Community Helpers</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="rating">Highest Rated</option>
                  <option value="distance">Nearest</option>
                  <option value="price">Lowest Price</option>
                  <option value="availability">Available Now</option>
                </select>
              </div>
            </div>

            {/* Quick Filters */}
            <div className="flex flex-wrap gap-2">
              <button className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                Available Now
              </button>
              <button className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                &lt; 1 mile
              </button>
              <button className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                Top Rated
              </button>
              <button className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">
                Same Day
              </button>
              <button 
                onClick={() => setProviderType('professional')}
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  providerType === 'professional' 
                    ? 'bg-indigo-100 text-indigo-700' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Professionals Only
              </button>
              <button 
                onClick={() => setProviderType('amateur')}
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  providerType === 'amateur' 
                    ? 'bg-teal-100 text-teal-700' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Community Helpers
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedProviders.map((provider) => (
            <div key={provider.id} className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-lg transition-shadow duration-200">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <img
                      src={provider.image}
                      alt={provider.name}
                      className="w-12 h-12 rounded-full object-cover mr-3"
                    />
                    <div>
                      <h3 className="font-semibold text-gray-900 flex items-center">
                        {provider.name}
                        {provider.verified && (
                          <Shield className="h-4 w-4 text-green-500 ml-1" />
                        )}
                        {provider.professional && (
                          <span 
                            className="ml-2 px-2 py-0.5 bg-indigo-100 text-indigo-700 text-xs rounded-full font-medium cursor-help relative group"
                            title="Professional Provider"
                          >
                            PRO
                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
                              <div className="text-center">
                                <div className="font-semibold mb-1">Professional Verified</div>
                                <div className="space-y-1">
                                  {provider.incorporated && <div>✓ Incorporated</div>}
                                  {provider.insured && <div>✓ Insured</div>}
                                  {provider.certified && <div>✓ Certified</div>}
                                  {provider.backgroundCheck && <div>✓ Background Check</div>}
                                </div>
                              </div>
                              <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                            </div>
                          </span>
                        )}
                      </h3>
                      <p className="text-sm text-gray-600">{provider.specificService || provider.service}</p>
                      {provider.certifications.length > 0 && (
                        <p className="text-xs text-gray-500 mt-1">
                          {provider.certifications.join(' • ')}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="ml-1 text-sm font-medium">{provider.rating}</span>
                    </div>
                    <p className="text-xs text-gray-500">({provider.reviews} reviews)</p>
                  </div>
                </div>

                <p className="text-sm text-gray-600 mb-4">{provider.description}</p>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center text-gray-500">
                      <MapPin className="h-4 w-4 mr-1" />
                      {provider.distance}
                    </div>
                    <span className="font-semibold text-blue-600">{provider.price}</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center text-gray-500">
                      <Clock className="h-4 w-4 mr-1" />
                      {provider.availability || 'Available now'}
                    </div>
                    <span className="text-gray-500">⚡ {provider.responseTime}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleBookClick(provider)}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                      !user 
                        ? 'bg-gray-300 text-gray-600 cursor-not-allowed' 
                        : user.role === 'provider'
                        ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                    disabled={!user || user.role === 'provider'}
                  >
                    {!user ? 'Sign In to Book' : user.role === 'provider' ? 'Switch to Client' : 'Book Now'}
                  </button>
                  <button 
                    onClick={() => handleMessageClick(provider)}
                    className={`px-4 py-2 border border-gray-300 rounded-lg font-medium transition-colors ${
                      !user ? 'cursor-not-allowed bg-gray-100' : 'hover:bg-gray-50'
                    }`}
                    disabled={!user}
                  >
                    {!user ? 'Sign In' : 'Message'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {isHomePage && (
          <div className="text-center mt-8">
            <button className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
              View All Providers
            </button>
          </div>
        )}
      </div>
      
      <ChatModal
        isOpen={showChat}
        onClose={() => setShowChat(false)}
        currentUser={user}
        otherUser={selectedProvider}
      />
    </section>
  );
}