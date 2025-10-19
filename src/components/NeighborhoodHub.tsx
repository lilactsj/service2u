import React, { useState } from 'react';
import { Users, MessageSquare, Calendar, MapPin, Star, Plus, Search, Filter } from 'lucide-react';

export function NeighborhoodHub() {
  const [activeTab, setActiveTab] = useState('community');
  const [searchTerm, setSearchTerm] = useState('');

  // Mock community data
  const communityPosts = [
    {
      id: 1,
      author: 'Sarah M.',
      avatar: 'https://images.pexels.com/photos/3765114/pexels-photo-3765114.jpeg?auto=compress&cs=tinysrgb&w=50',
      content: 'Looking for recommendations for a reliable house cleaner in the Ponsonby area. Any suggestions?',
      timestamp: '2 hours ago',
      likes: 12,
      comments: 8,
      category: 'recommendation'
    },
    {
      id: 2,
      author: 'Mike J.',
      avatar: 'https://images.pexels.com/photos/3785079/pexels-photo-3785079.jpeg?auto=compress&cs=tinysrgb&w=50',
      content: 'Just had an amazing experience with David Thompson for lawn care. Highly recommend! Professional and affordable.',
      timestamp: '4 hours ago',
      likes: 18,
      comments: 5,
      category: 'review'
    },
    {
      id: 3,
      author: 'Lisa C.',
      avatar: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=50',
      content: 'Organizing a neighborhood cleanup this Saturday at 9 AM. Meet at the community center. Bring gloves!',
      timestamp: '6 hours ago',
      likes: 25,
      comments: 12,
      category: 'event'
    }
  ];

  const localEvents = [
    {
      id: 1,
      title: 'Community Garden Workshop',
      date: '2024-01-20',
      time: '10:00 AM',
      location: 'Ponsonby Community Center',
      attendees: 24,
      description: 'Learn sustainable gardening techniques with local experts'
    },
    {
      id: 2,
      title: 'Neighborhood Safety Meeting',
      date: '2024-01-22',
      time: '7:00 PM',
      location: 'Local Library',
      attendees: 18,
      description: 'Discuss community safety initiatives and crime prevention'
    },
    {
      id: 3,
      title: 'Local Business Showcase',
      date: '2024-01-25',
      time: '2:00 PM',
      location: 'Town Square',
      attendees: 45,
      description: 'Meet local service providers and small business owners'
    }
  ];

  const topProviders = [
    {
      id: 1,
      name: 'Sarah Johnson',
      service: 'House Cleaning',
      rating: 4.9,
      reviews: 127,
      image: 'https://images.pexels.com/photos/3765114/pexels-photo-3765114.jpeg?auto=compress&cs=tinysrgb&w=50'
    },
    {
      id: 2,
      name: 'Mike Rodriguez',
      service: 'Handyman',
      rating: 4.8,
      reviews: 89,
      image: 'https://images.pexels.com/photos/3785079/pexels-photo-3785079.jpeg?auto=compress&cs=tinysrgb&w=50'
    },
    {
      id: 3,
      name: 'Emily Chen',
      service: 'Personal Training',
      rating: 5.0,
      reviews: 64,
      image: 'https://images.pexels.com/photos/3768916/pexels-photo-3768916.jpeg?auto=compress&cs=tinysrgb&w=50'
    }
  ];

  const tabs = [
    { id: 'community', label: 'Community Feed', icon: MessageSquare },
    { id: 'events', label: 'Local Events', icon: Calendar },
    { id: 'providers', label: 'Top Providers', icon: Star }
  ];

  return (
    <div className="py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Neighborhood Hub</h1>
          <p className="text-lg text-gray-600">
            Connect with your local community, discover events, and find trusted service providers
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="h-5 w-5 mr-2" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Search and Filter */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center space-x-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder={`Search ${activeTab}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <button className="flex items-center px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <Filter className="h-5 w-5 mr-2" />
                Filter
              </button>
              <button className="flex items-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                <Plus className="h-5 w-5 mr-2" />
                {activeTab === 'community' ? 'New Post' : activeTab === 'events' ? 'Add Event' : 'Join Network'}
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {activeTab === 'community' && (
              <div className="space-y-6">
                {communityPosts.map((post) => (
                  <div key={post.id} className="border border-gray-200 rounded-lg p-6">
                    <div className="flex items-start space-x-4">
                      <img
                        src={post.avatar}
                        alt={post.author}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <h3 className="font-semibold text-gray-900">{post.author}</h3>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              post.category === 'recommendation' ? 'bg-blue-100 text-blue-800' :
                              post.category === 'review' ? 'bg-green-100 text-green-800' :
                              'bg-purple-100 text-purple-800'
                            }`}>
                              {post.category}
                            </span>
                          </div>
                          <span className="text-sm text-gray-500">{post.timestamp}</span>
                        </div>
                        <p className="text-gray-700 mb-4">{post.content}</p>
                        <div className="flex items-center space-x-6 text-sm text-gray-500">
                          <button className="flex items-center hover:text-blue-600 transition-colors">
                            <span className="mr-1">👍</span>
                            {post.likes} likes
                          </button>
                          <button className="flex items-center hover:text-blue-600 transition-colors">
                            <MessageSquare className="h-4 w-4 mr-1" />
                            {post.comments} comments
                          </button>
                          <button className="hover:text-blue-600 transition-colors">
                            Share
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'events' && (
              <div className="space-y-6">
                {localEvents.map((event) => (
                  <div key={event.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">{event.title}</h3>
                        <p className="text-gray-600 mb-4">{event.description}</p>
                        <div className="space-y-2 text-sm text-gray-500">
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-2" />
                            {event.date} at {event.time}
                          </div>
                          <div className="flex items-center">
                            <MapPin className="h-4 w-4 mr-2" />
                            {event.location}
                          </div>
                          <div className="flex items-center">
                            <Users className="h-4 w-4 mr-2" />
                            {event.attendees} people attending
                          </div>
                        </div>
                      </div>
                      <div className="ml-6">
                        <button className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors">
                          Join Event
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'providers' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {topProviders.map((provider) => (
                  <div key={provider.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="text-center">
                      <img
                        src={provider.image}
                        alt={provider.name}
                        className="w-16 h-16 rounded-full object-cover mx-auto mb-4"
                      />
                      <h3 className="font-semibold text-gray-900 mb-1">{provider.name}</h3>
                      <p className="text-gray-600 mb-3">{provider.service}</p>
                      <div className="flex items-center justify-center mb-4">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < Math.floor(provider.rating)
                                  ? 'text-yellow-400 fill-current'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                          <span className="ml-2 text-sm font-medium">{provider.rating}</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-500 mb-4">({provider.reviews} reviews)</p>
                      <div className="flex space-x-2">
                        <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors">
                          Book Now
                        </button>
                        <button className="px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors">
                          Message
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}