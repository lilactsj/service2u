import React, { useState } from 'react';
import { MapPin, Star, DollarSign, Clock, Filter, Search } from 'lucide-react';

interface MapViewProps {
  onBookService: (service: any) => void;
  user?: any;
  onShowLogin?: () => void;
}

export function MapView({ onBookService, user, onShowLogin }: MapViewProps) {
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Mock provider data with locations
  const providers = [
    {
      id: 1,
      name: 'Sarah Johnson',
      service: 'House Cleaning',
      rating: 4.9,
      reviews: 127,
      price: '$25/hour',
      distance: '0.3 miles',
      lat: -36.8485,
      lng: 174.7633,
      availability: 'Available now',
      image: 'https://images.pexels.com/photos/3765114/pexels-photo-3765114.jpeg?auto=compress&cs=tinysrgb&w=150'
    },
    {
      id: 2,
      name: 'Mike Rodriguez',
      service: 'Handyman Services',
      rating: 4.8,
      reviews: 89,
      price: '$40/hour',
      distance: '0.5 miles',
      lat: -36.8520,
      lng: 174.7680,
      availability: 'Next day',
      image: 'https://images.pexels.com/photos/3785079/pexels-photo-3785079.jpeg?auto=compress&cs=tinysrgb&w=150'
    },
    {
      id: 3,
      name: 'Emily Chen',
      service: 'Personal Training',
      rating: 5.0,
      reviews: 64,
      price: '$60/session',
      distance: '0.7 miles',
      lat: -36.8450,
      lng: 174.7590,
      availability: 'Available now',
      image: 'https://images.pexels.com/photos/3768916/pexels-photo-3768916.jpeg?auto=compress&cs=tinysrgb&w=150'
    },
    {
      id: 4,
      name: 'David Thompson',
      service: 'Lawn Care',
      rating: 4.7,
      reviews: 112,
      price: '$35/hour',
      distance: '0.9 miles',
      lat: -36.8400,
      lng: 174.7700,
      availability: 'Tomorrow',
      image: 'https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&w=150'
    }
  ];

  const handleBookClick = (provider: any) => {
    if (!user) {
      if (onShowLogin) {
        onShowLogin();
      }
      return;
    }
    onBookService(provider);
  };

  return (
    <div className="py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Service Providers Near You</h1>
          <p className="text-lg text-gray-600">
            Find trusted service providers in your area with our interactive map
          </p>
        </div>

        {/* Search and Filter Bar */}
        <div className="mb-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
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
                <option value="all">All Services</option>
                <option value="cleaning">Cleaning</option>
                <option value="repair">Home Repair</option>
                <option value="fitness">Fitness</option>
                <option value="lawn">Lawn Care</option>
              </select>
              
              <button className="flex items-center px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <Filter className="h-5 w-5 mr-2" />
                Filters
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Map Area */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-[600px] relative overflow-hidden">
              {/* Mock Map Background */}
              <div className="absolute inset-0 bg-gradient-to-br from-green-100 to-blue-100">
                <div className="absolute inset-0 opacity-20">
                  <svg className="w-full h-full" viewBox="0 0 400 300">
                    {/* Mock map streets */}
                    <path d="M0,150 L400,150" stroke="#ccc" strokeWidth="2" />
                    <path d="M200,0 L200,300" stroke="#ccc" strokeWidth="2" />
                    <path d="M0,100 L400,100" stroke="#ddd" strokeWidth="1" />
                    <path d="M0,200 L400,200" stroke="#ddd" strokeWidth="1" />
                    <path d="M100,0 L100,300" stroke="#ddd" strokeWidth="1" />
                    <path d="M300,0 L300,300" stroke="#ddd" strokeWidth="1" />
                  </svg>
                </div>
              </div>

              {/* Provider Markers */}
              {providers.map((provider, index) => (
                <div
                  key={provider.id}
                  className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-200 ${
                    selectedProvider?.id === provider.id ? 'scale-110 z-10' : 'hover:scale-105'
                  }`}
                  style={{
                    left: `${25 + index * 20}%`,
                    top: `${30 + index * 15}%`
                  }}
                  onClick={() => setSelectedProvider(provider)}
                >
                  <div className={`relative ${
                    selectedProvider?.id === provider.id ? 'z-10' : ''
                  }`}>
                    <div className={`w-12 h-12 rounded-full border-4 overflow-hidden ${
                      selectedProvider?.id === provider.id 
                        ? 'border-blue-500 shadow-lg' 
                        : 'border-white shadow-md'
                    }`}>
                      <img
                        src={provider.image}
                        alt={provider.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      provider.availability === 'Available now' 
                        ? 'bg-green-500 text-white' 
                        : 'bg-yellow-500 text-white'
                    }`}>
                      {provider.rating}
                    </div>
                  </div>
                </div>
              ))}

              {/* Map Controls */}
              <div className="absolute top-4 right-4 flex flex-col space-y-2">
                <button className="bg-white p-2 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                  <span className="text-lg font-bold">+</span>
                </button>
                <button className="bg-white p-2 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                  <span className="text-lg font-bold">−</span>
                </button>
              </div>

              {/* Legend */}
              <div className="absolute bottom-4 left-4 bg-white p-3 rounded-lg shadow-md">
                <div className="text-xs font-semibold text-gray-700 mb-2">Legend</div>
                <div className="flex items-center space-x-4 text-xs">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-500 rounded-full mr-1"></div>
                    <span>Available</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full mr-1"></div>
                    <span>Busy</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Provider List */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">
              {providers.length} providers found
            </h3>
            
            {providers.map((provider) => (
              <div
                key={provider.id}
                className={`bg-white rounded-xl shadow-sm border p-4 cursor-pointer transition-all duration-200 ${
                  selectedProvider?.id === provider.id 
                    ? 'border-blue-500 shadow-md' 
                    : 'border-gray-200 hover:shadow-md'
                }`}
                onClick={() => setSelectedProvider(provider)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center">
                    <img
                      src={provider.image}
                      alt={provider.name}
                      className="w-10 h-10 rounded-full object-cover mr-3"
                    />
                    <div>
                      <h4 className="font-semibold text-gray-900">{provider.name}</h4>
                      <p className="text-sm text-gray-600">{provider.service}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="ml-1 text-sm font-medium">{provider.rating}</span>
                    </div>
                    <p className="text-xs text-gray-500">({provider.reviews})</p>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center text-gray-500">
                      <MapPin className="h-4 w-4 mr-1" />
                      {provider.distance}
                    </div>
                    <span className="font-semibold text-blue-600">{provider.price}</span>
                  </div>
                  
                  <div className="flex items-center text-sm">
                    <Clock className="h-4 w-4 mr-1 text-gray-500" />
                    <span className={`${
                      provider.availability === 'Available now' 
                        ? 'text-green-600 font-medium' 
                        : 'text-gray-600'
                    }`}>
                      {provider.availability}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBookClick(provider);
                    }}
                    className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                      !user 
                        ? 'bg-gray-300 text-gray-600 cursor-not-allowed' 
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                    disabled={!user}
                  >
                    {!user ? 'Sign In to Book' : 'Book Now'}
                  </button>
                  <button 
                    onClick={(e) => e.stopPropagation()}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                  >
                    Message
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}