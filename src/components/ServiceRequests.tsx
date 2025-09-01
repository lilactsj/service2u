import React, { useState, useEffect } from 'react';
import { Plus, MapPin, Clock, DollarSign, Tag, Calendar, Star, MessageSquare, Eye, Filter, Search, AlertCircle, CheckCircle, User } from 'lucide-react';
import { useRequests, ServiceRequest, QuoteResponse } from '../hooks/useRequests';
import { SERVICE_CATEGORIES } from '../data/categories';

interface ServiceRequestsProps {
  user?: any;
  onShowLogin?: () => void;
}

export function ServiceRequests({ user, onShowLogin }: ServiceRequestsProps) {
  const [showForm, setShowForm] = useState(false);
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [showRequestDetails, setShowRequestDetails] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);
  const [activeTab, setActiveTab] = useState(user?.role === 'provider' ? 'browse' : 'my-requests');
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  
  const [quoteData, setQuoteData] = useState({
    amount: '',
    message: '',
    timeline: '',
    availability: ''
  });
  
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    subcategory: '',
    description: '',
    budget: '',
    timeline: '',
    location: '',
    urgency: 'medium',
    contactMethod: 'platform',
    phone: '',
    email: '',
    requirements: ''
  });

  const { 
    requests, 
    quotes, 
    loading, 
    createRequest, 
    sendQuote, 
    getQuotesForRequest,
    getUserRequests,
    getProviderQuotes,
    updateRequestStatus,
    deleteRequest
  } = useRequests();

  const userRequests = user ? getUserRequests(user.id?.toString() || '') : [];
  const providerQuotes = user?.role === 'provider' ? getProviderQuotes(user.id?.toString() || '') : [];

  const tabs = user?.role === 'provider' 
    ? [
        { id: 'browse', label: 'Browse Requests', count: requests.length },
        { id: 'my-quotes', label: 'My Quotes', count: providerQuotes.length }
      ]
    : [
        { id: 'browse', label: 'Browse Requests', count: requests.length },
        { id: 'my-requests', label: 'My Requests', count: userRequests.length }
      ];

  const urgencyColors = {
    'low': 'bg-green-100 text-green-800',
    'medium': 'bg-yellow-100 text-yellow-800',
    'high': 'bg-red-100 text-red-800'
  };

  const statusColors = {
    'active': 'bg-blue-100 text-blue-800',
    'in-progress': 'bg-orange-100 text-orange-800',
    'completed': 'bg-green-100 text-green-800',
    'cancelled': 'bg-gray-100 text-gray-800'
  };

  // Filter and sort requests
  const filteredRequests = requests.filter(request => {
    const matchesSearch = request.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || request.category === filter;
    return matchesSearch && matchesFilter;
  });

  const sortedRequests = [...filteredRequests].sort((a, b) => {
    switch (sortBy) {
      case 'recent':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'budget':
        const aBudget = parseInt(a.budget.replace(/[^0-9]/g, '')) || 0;
        const bBudget = parseInt(b.budget.replace(/[^0-9]/g, '')) || 0;
        return bBudget - aBudget;
      case 'responses':
        return b.responses - a.responses;
      case 'urgency':
        const urgencyOrder = { 'high': 3, 'medium': 2, 'low': 1 };
        return urgencyOrder[b.urgency] - urgencyOrder[a.urgency];
      default:
        return 0;
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      if (onShowLogin) onShowLogin();
      return;
    }

    const result = await createRequest({
      ...formData,
      posted_by: user.name,
      posted_by_id: user.id?.toString() || '',
      status: 'active'
    });

    if (result.success) {
      alert('✅ Request posted successfully!\n\nYour request is now live and providers can send you quotes. You\'ll be notified when quotes are received.');
      setShowForm(false);
      setFormData({
        title: '',
        category: '',
        subcategory: '',
        description: '',
        budget: '',
        timeline: '',
        location: '',
        urgency: 'medium',
        contactMethod: 'platform',
        phone: '',
        email: '',
        requirements: ''
      });
      setActiveTab('my-requests');
    } else {
      alert('Failed to post request. Please try again.');
    }
  };

  const handleSendQuote = async (request: ServiceRequest) => {
    if (!user) {
      if (onShowLogin) onShowLogin();
      return;
    }
    if (user.role !== 'provider') {
      alert('Only service providers can send quotes. Switch to provider account to send quotes.');
      return;
    }
    setSelectedRequest(request);
    setShowQuoteModal(true);
  };

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedRequest || !user) return;

    const result = await sendQuote({
      requestId: selectedRequest.id,
      providerId: user.id?.toString() || '',
      providerName: user.name,
      amount: parseFloat(quoteData.amount),
      message: quoteData.message,
      timeline: quoteData.timeline,
      availability: quoteData.availability
    });

    if (result.success) {
      alert(`✅ Quote sent successfully!\n\nYour quote of $${quoteData.amount} has been sent to ${selectedRequest.postedBy}. They will be notified and can accept your quote through their dashboard.`);
      setShowQuoteModal(false);
      setQuoteData({ amount: '', message: '', timeline: '', availability: '' });
      setSelectedRequest(null);
    } else {
      alert('Failed to send quote. Please try again.');
    }
  };

  const handlePostRequest = () => {
    if (!user) {
      if (onShowLogin) onShowLogin();
      return;
    }
    if (user.role === 'provider') {
      alert('Providers cannot post requests. Switch to client account to post service requests.');
      return;
    }
    setShowForm(true);
  };

  const handleViewDetails = (request: ServiceRequest) => {
    setSelectedRequest(request);
    setShowRequestDetails(true);
  };

  const selectedCategory = SERVICE_CATEGORIES.find(cat => cat.name === formData.category);

  if (showForm) {
    return (
      <div className="py-8">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Post a Service Request</h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  What do you need help with? *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="e.g., Need help moving furniture"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => {
                      setFormData({...formData, category: e.target.value, subcategory: ''});
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Select a category</option>
                    {SERVICE_CATEGORIES.map(cat => (
                      <option key={cat.id} value={cat.name}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Specific Service
                  </label>
                  <select
                    value={formData.subcategory}
                    onChange={(e) => setFormData({...formData, subcategory: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={!selectedCategory}
                  >
                    <option value="">Select specific service</option>
                    {selectedCategory?.subcategories.map(sub => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Budget Range *
                  </label>
                  <input
                    type="text"
                    value={formData.budget}
                    onChange={(e) => setFormData({...formData, budget: e.target.value})}
                    placeholder="e.g., $50-100"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Timeline *
                  </label>
                  <select
                    value={formData.timeline}
                    onChange={(e) => setFormData({...formData, timeline: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">When do you need this done?</option>
                    <option value="ASAP">ASAP</option>
                    <option value="Today">Today</option>
                    <option value="Tomorrow">Tomorrow</option>
                    <option value="This week">This week</option>
                    <option value="Next week">Next week</option>
                    <option value="This month">This month</option>
                    <option value="Flexible">I'm flexible</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Urgency Level
                  </label>
                  <select
                    value={formData.urgency}
                    onChange={(e) => setFormData({...formData, urgency: e.target.value as any})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="low">Low - I'm flexible</option>
                    <option value="medium">Medium - Preferred timeline</option>
                    <option value="high">High - Urgent need</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location *
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  placeholder="Your neighborhood, suburb, or area"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Provide detailed information about what you need done..."
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Special Requirements (Optional)
                </label>
                <textarea
                  value={formData.requirements}
                  onChange={(e) => setFormData({...formData, requirements: e.target.value})}
                  placeholder="Any special requirements, tools needed, or preferences..."
                  rows={2}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Preferred Contact Method
                </label>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="platform"
                      name="contact"
                      value="platform"
                      checked={formData.contactMethod === 'platform'}
                      onChange={(e) => setFormData({...formData, contactMethod: e.target.value as any})}
                      className="mr-3"
                    />
                    <label htmlFor="platform">Through Service2U platform (recommended)</label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="phone"
                      name="contact"
                      value="phone"
                      checked={formData.contactMethod === 'phone'}
                      onChange={(e) => setFormData({...formData, contactMethod: e.target.value as any})}
                      className="mr-3"
                    />
                    <label htmlFor="phone">Phone number</label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="email"
                      name="contact"
                      value="email"
                      checked={formData.contactMethod === 'email'}
                      onChange={(e) => setFormData({...formData, contactMethod: e.target.value as any})}
                      className="mr-3"
                    />
                    <label htmlFor="email">Email address</label>
                  </div>
                </div>

                {formData.contactMethod === 'phone' && (
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    placeholder="Your phone number"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 mt-3"
                    required
                  />
                )}

                {formData.contactMethod === 'email' && (
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    placeholder="Your email address"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 mt-3"
                    required
                  />
                )}
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-400"
                >
                  {loading ? 'Posting...' : 'Post Request'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-6 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {user?.role === 'provider' ? 'Available Work' : 'Service Requests'}
            </h1>
            <p className="text-lg text-gray-600 mt-2">
              {user?.role === 'provider' 
                ? 'Find work opportunities and send quotes to potential clients'
                : 'Browse requests from neighbors or post your own'
              }
            </p>
          </div>
          <button
            onClick={handlePostRequest}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors flex items-center ${
              !user || user.role === 'provider'
                ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
            disabled={!user || user.role === 'provider'}
          >
            <Plus className="h-5 w-5 mr-2" />
            {!user ? 'Sign In to Post' : user.role === 'provider' ? 'Switch to Client' : 'Post Request'}
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                  {tab.count > 0 && (
                    <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                      activeTab === tab.id ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          {/* Filters and Search */}
          {activeTab === 'browse' && (
            <div className="p-6 border-b border-gray-200">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search requests..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div className="flex gap-4">
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="all">All Categories</option>
                    {SERVICE_CATEGORIES.map(cat => (
                      <option key={cat.id} value={cat.name}>{cat.name}</option>
                    ))}
                  </select>
                  
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="recent">Most Recent</option>
                    <option value="budget">Highest Budget</option>
                    <option value="responses">Most Responses</option>
                    <option value="urgency">Most Urgent</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          <div className="p-6">
            {activeTab === 'browse' && (
              <div className="space-y-6">
                {sortedRequests.length > 0 ? (
                  sortedRequests.map((request) => (
                    <div key={request.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center mb-2">
                            <h3 className="text-xl font-semibold text-gray-900 mr-3">{request.title}</h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${urgencyColors[request.urgency]}`}>
                              {request.urgency} priority
                            </span>
                            <span className={`ml-2 px-3 py-1 rounded-full text-xs font-medium ${statusColors[request.status]}`}>
                              {request.status}
                            </span>
                          </div>
                          <p className="text-gray-600 mb-4">{request.description}</p>
                          
                          <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-3">
                            <div className="flex items-center">
                              <Tag className="h-4 w-4 mr-1" />
                              {request.category}
                              {request.subcategory && ` • ${request.subcategory}`}
                            </div>
                            <div className="flex items-center">
                              <DollarSign className="h-4 w-4 mr-1" />
                              {request.budget}
                            </div>
                            <div className="flex items-center">
                              <Clock className="h-4 w-4 mr-1" />
                              {request.timeline}
                            </div>
                            <div className="flex items-center">
                              <MapPin className="h-4 w-4 mr-1" />
                              {request.location}
                            </div>
                          </div>

                          {request.requirements && (
                            <div className="bg-blue-50 p-3 rounded-lg mb-3">
                              <p className="text-sm text-blue-800">
                                <strong>Requirements:</strong> {request.requirements}
                              </p>
                            </div>
                          )}
                        </div>
                        
                        <div className="text-right ml-6">
                          <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium mb-2">
                            {request.responses} quotes
                          </div>
                          <p className="text-sm text-gray-500">Posted by {request.postedBy}</p>
                          <p className="text-xs text-gray-400">{request.postedTime}</p>
                        </div>
                      </div>
                      
                      <div className="flex gap-3">
                        <button 
                          onClick={() => handleViewDetails(request)}
                          className="flex items-center px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </button>
                        {user?.role === 'provider' && selectedRequest.posted_by_id !== user?.id?.toString() && (
                          <button 
                            onClick={() => handleSendQuote(request)}
                            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                              !user || user.role !== 'provider'
                                ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                            }`}
                            disabled={!user || user.role !== 'provider'}
                          >
                            {!user ? 'Sign In to Quote' : user.role !== 'provider' ? 'Switch to Provider' : 'Send Quote'}
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <MessageSquare className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No requests found</h3>
                    <p className="text-gray-600">
                      {filter === 'all' 
                        ? 'No service requests available at the moment.' 
                        : `No requests in ${filter} category.`
                      }
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'my-requests' && (
              <div className="space-y-6">
                {userRequests.length > 0 ? (
                  userRequests.map((request) => {
                    const requestQuotes = getQuotesForRequest(request.id);
                    return (
                      <div key={request.id} className="border border-gray-200 rounded-lg p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center mb-2">
                              <h3 className="text-xl font-semibold text-gray-900 mr-3">{request.title}</h3>
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[request.status]}`}>
                                {request.status}
                              </span>
                            </div>
                            <p className="text-gray-600 mb-3">{request.description}</p>
                            <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                              <span>{request.category}</span>
                              <span>{request.budget}</span>
                              <span>{request.timeline}</span>
                              <span>{request.location}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium mb-2">
                              {requestQuotes.length} quotes received
                            </div>
                            <p className="text-xs text-gray-400">Posted {request.postedTime}</p>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <button 
                            onClick={() => handleViewDetails(request)}
                            className="flex items-center px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50"
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Quotes ({requestQuotes.length})
                          </button>
                          <button 
                            onClick={() => updateRequestStatus(request.id, request.status === 'active' ? 'cancelled' : 'active')}
                            className={`px-4 py-2 rounded-lg font-medium ${
                              request.status === 'active' 
                                ? 'bg-red-600 text-white hover:bg-red-700' 
                                : 'bg-green-600 text-white hover:bg-green-700'
                            }`}
                          >
                            {request.status === 'active' ? 'Pause Request' : 'Reactivate'}
                          </button>
                          <button 
                            onClick={() => {
                              if (window.confirm('Are you sure you want to delete this request? This action cannot be undone.')) {
                                deleteRequest(request.id);
                              }
                            }}
                            className="px-4 py-2 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-12">
                    <Plus className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No requests yet</h3>
                    <p className="text-gray-600 mb-6">
                      You haven't posted any service requests yet.
                    </p>
                    <button
                      onClick={handlePostRequest}
                      className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700"
                    >
                      Post Your First Request
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'my-quotes' && user?.role === 'provider' && (
              <div className="space-y-6">
                {providerQuotes.length > 0 ? (
                  providerQuotes.map((quote) => {
                    const request = requests.find(r => r.id === quote.requestId);
                    if (!request) return null;
                    
                    return (
                      <div key={quote.id} className="border border-gray-200 rounded-lg p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">{request.title}</h3>
                            <p className="text-gray-600 mb-3">Your quote: ${quote.amount}</p>
                            <div className="text-sm text-gray-500">
                              <p>Timeline: {quote.timeline}</p>
                              <p>Client: {request.postedBy}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              quote.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              quote.status === 'accepted' ? 'bg-green-100 text-green-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {quote.status}
                            </span>
                            <p className="text-xs text-gray-400 mt-1">
                              Sent {new Date(quote.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg">
                          <p className="text-sm text-gray-700">{quote.message}</p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-12">
                    <MessageSquare className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No quotes sent yet</h3>
                    <p className="text-gray-600">
                      Browse available requests and send quotes to potential clients.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Quote Modal */}
        {showQuoteModal && selectedRequest && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-xl font-bold text-gray-900">Send Quote</h3>
                <p className="text-gray-600 mt-1">For: {selectedRequest.title}</p>
                <p className="text-sm text-gray-500">Client: {selectedRequest.postedBy}</p>
                <p className="text-sm text-gray-500">Budget: {selectedRequest.budget}</p>
              </div>
              
              <form onSubmit={handleQuoteSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Quote Amount *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-gray-500">$</span>
                    <input
                      type="number"
                      value={quoteData.amount}
                      onChange={(e) => setQuoteData({...quoteData, amount: e.target.value})}
                      placeholder="150"
                      className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    When can you start? *
                  </label>
                  <select
                    value={quoteData.timeline}
                    onChange={(e) => setQuoteData({...quoteData, timeline: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Select timeline</option>
                    <option value="Today">Today</option>
                    <option value="Tomorrow">Tomorrow</option>
                    <option value="This week">This week</option>
                    <option value="Next week">Next week</option>
                    <option value="Flexible">Flexible</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your availability *
                  </label>
                  <input
                    type="text"
                    value={quoteData.availability}
                    onChange={(e) => setQuoteData({...quoteData, availability: e.target.value})}
                    placeholder="e.g., Weekdays 9am-5pm"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Message to Client *
                  </label>
                  <textarea
                    value={quoteData.message}
                    onChange={(e) => setQuoteData({...quoteData, message: e.target.value})}
                    placeholder="Describe your approach, experience, and why you're the right choice..."
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                
                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400"
                  >
                    {loading ? 'Sending...' : 'Send Quote'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowQuoteModal(false)}
                    className="px-4 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Request Details Modal */}
        {showRequestDetails && selectedRequest && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Request Details</h2>
                <button
                  onClick={() => setShowRequestDetails(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              
              <div className="p-6">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{selectedRequest.title}</h3>
                    <div className="flex items-center gap-2 mb-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${urgencyColors[selectedRequest.urgency]}`}>
                        {selectedRequest.urgency} priority
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[selectedRequest.status]}`}>
                        {selectedRequest.status}
                      </span>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-2">Request Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Category:</span>
                        <span className="ml-2 font-medium">{selectedRequest.category}</span>
                        {selectedRequest.subcategory && (
                          <span className="text-gray-400"> • {selectedRequest.subcategory}</span>
                        )}
                      </div>
                      <div>
                        <span className="text-gray-500">Budget:</span>
                        <span className="ml-2 font-medium text-green-600">{selectedRequest.budget}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Timeline:</span>
                        <span className="ml-2">{selectedRequest.timeline}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Location:</span>
                        <span className="ml-2">{selectedRequest.location}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Posted by:</span>
                        <span className="ml-2">{selectedRequest.postedBy}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Posted:</span>
                        <span className="ml-2">{selectedRequest.postedTime}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Description</h4>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedRequest.description}</p>
                  </div>

                  {selectedRequest.requirements && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Special Requirements</h4>
                      <p className="text-gray-700 bg-blue-50 p-3 rounded-lg">{selectedRequest.requirements}</p>
                    </div>
                  )}

                  {/* Quotes Section */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-4">
                      Quotes Received ({getQuotesForRequest(selectedRequest.id).length})
                    </h4>
                    <div className="space-y-4">
                      {getQuotesForRequest(selectedRequest.id).map((quote) => (
                        <div key={quote.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h5 className="font-semibold text-gray-900">{quote.providerName}</h5>
                              <p className="text-sm text-gray-500">
                                Can start: {quote.timeline} • Available: {quote.availability}
                              </p>
                            </div>
                            <div className="text-right">
                              <div className="text-xl font-bold text-green-600">${quote.amount}</div>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                quote.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                quote.status === 'accepted' ? 'bg-green-100 text-green-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {quote.status}
                              </span>
                            </div>
                          </div>
                          <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg mb-3">
                            {quote.message}
                          </p>
                          {quote.status === 'pending' && selectedRequest.postedById === user?.id?.toString() && (
                            <div className="flex gap-2">
                              <button className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-green-700">
                                Accept Quote
                              </button>
                              <button className="px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50">
                                Message Provider
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                      {getQuotesForRequest(selectedRequest.id).length === 0 && (
                        <div className="text-center py-8">
                          <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                          <p className="text-gray-500">No quotes received yet</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6">
                <div className="flex gap-3">
                  {user?.role === 'provider' && selectedRequest.postedById !== user?.id?.toString() && (
                    <button
                      onClick={() => {
                        setShowRequestDetails(false);
                        handleSendQuote(selectedRequest);
                      }}
                      className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700"
                    >
                      Send Quote
                    </button>
                  )}
                  <button
                    onClick={() => setShowRequestDetails(false)}
                    className="px-6 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}