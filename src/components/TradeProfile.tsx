import React, { useState } from 'react';
import { 
  Star, 
  MapPin, 
  Clock, 
  DollarSign, 
  Shield, 
  Calendar,
  TrendingUp,
  Users,
  CheckCircle,
  Edit3,
  Save,
  X
} from 'lucide-react';

interface TradeProfileProps {
  user: any;
}

export function TradeProfile({ user }: TradeProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    businessName: user?.businessName || '',
    description: user?.description || '',
    hourlyRate: user?.hourlyRate || 50,
    serviceArea: user?.serviceArea || '',
    availability: user?.availability || 'Available now'
  });

  // Mock provider stats
  const providerStats = {
    totalJobs: 156,
    completedJobs: 148,
    averageRating: 4.8,
    totalEarnings: 12450,
    responseTime: '< 1 hour',
    repeatClients: 89
  };

  const recentJobs = [
    {
      id: 1,
      service: 'Kitchen Plumbing Repair',
      client: 'Sarah M.',
      date: '2024-01-15',
      status: 'completed',
      amount: 180,
      rating: 5
    },
    {
      id: 2,
      service: 'Bathroom Installation',
      client: 'Mike J.',
      date: '2024-01-12',
      status: 'completed',
      amount: 450,
      rating: 5
    },
    {
      id: 3,
      service: 'Leak Repair',
      client: 'Lisa C.',
      date: '2024-01-10',
      status: 'in-progress',
      amount: 120,
      rating: null
    }
  ];

  const certifications = [
    'Licensed Plumber',
    'Insured Professional',
    'Background Checked',
    'Address Verified'
  ];

  const handleSave = () => {
    console.log('Saving provider profile:', editData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData({
      businessName: user?.businessName || '',
      description: user?.description || '',
      hourlyRate: user?.hourlyRate || 50,
      serviceArea: user?.serviceArea || '',
      availability: user?.availability || 'Available now'
    });
    setIsEditing(false);
  };

  return (
    <div className="py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Provider Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-8">
          <div className="flex items-start justify-between">
            <div className="flex items-center">
              <div className="w-20 h-20 bg-green-600 rounded-full flex items-center justify-center">
                <span className="text-white text-2xl font-bold">
                  {user?.name?.charAt(0) || 'P'}
                </span>
              </div>
              <div className="ml-6">
                <div className="flex items-center mb-2">
                  <h1 className="text-2xl font-bold text-gray-900">{user?.name}</h1>
                  <Shield className="h-6 w-6 text-green-500 ml-2" />
                  <span className="ml-2 px-3 py-1 bg-indigo-100 text-indigo-700 text-sm rounded-full font-medium">
                    PRO
                  </span>
                </div>
                
                {isEditing ? (
                  <input
                    type="text"
                    value={editData.businessName}
                    onChange={(e) => setEditData({ ...editData, businessName: e.target.value })}
                    placeholder="Business name"
                    className="text-lg text-gray-600 border-b border-gray-300 focus:border-blue-500 outline-none bg-transparent mb-2"
                  />
                ) : (
                  <p className="text-lg text-gray-600">{editData.businessName || 'Professional Service Provider'}</p>
                )}
                
                <div className="flex items-center">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.floor(providerStats.averageRating)
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-sm text-gray-600">
                      {providerStats.averageRating} ({providerStats.totalJobs} reviews)
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {isEditing ? (
                <>
                  <button
                    onClick={handleSave}
                    className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Save
                  </button>
                  <button
                    onClick={handleCancel}
                    className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Edit3 className="h-4 w-4 mr-2" />
                  Edit Profile
                </button>
              )}
            </div>
          </div>

          {/* Service Details */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center">
                <DollarSign className="h-5 w-5 text-gray-400 mr-3" />
                {isEditing ? (
                  <div className="flex items-center">
                    <span className="text-gray-700 mr-2">$</span>
                    <input
                      type="number"
                      value={editData.hourlyRate}
                      onChange={(e) => setEditData({ ...editData, hourlyRate: parseInt(e.target.value) })}
                      className="w-20 border-b border-gray-300 focus:border-blue-500 outline-none bg-transparent"
                    />
                    <span className="text-gray-700 ml-2">/hour</span>
                  </div>
                ) : (
                  <span className="text-gray-700">${editData.hourlyRate}/hour</span>
                )}
              </div>
              
              <div className="flex items-center">
                <Clock className="h-5 w-5 text-gray-400 mr-3" />
                {isEditing ? (
                  <select
                    value={editData.availability}
                    onChange={(e) => setEditData({ ...editData, availability: e.target.value })}
                    className="border-b border-gray-300 focus:border-blue-500 outline-none bg-transparent"
                  >
                    <option value="Available now">Available now</option>
                    <option value="Available today">Available today</option>
                    <option value="Available tomorrow">Available tomorrow</option>
                    <option value="Available this week">Available this week</option>
                    <option value="Busy">Busy</option>
                  </select>
                ) : (
                  <span className="text-green-600 font-medium">{editData.availability}</span>
                )}
              </div>
              
              <div className="flex items-center">
                <MapPin className="h-5 w-5 text-gray-400 mr-3" />
                {isEditing ? (
                  <input
                    type="text"
                    value={editData.serviceArea}
                    onChange={(e) => setEditData({ ...editData, serviceArea: e.target.value })}
                    placeholder="Service area"
                    className="flex-1 border-b border-gray-300 focus:border-blue-500 outline-none bg-transparent"
                  />
                ) : (
                  <span className="text-gray-700">{editData.serviceArea || 'Auckland Region'}</span>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center">
                <TrendingUp className="h-5 w-5 text-gray-400 mr-3" />
                <span className="text-gray-700">Response time: {providerStats.responseTime}</span>
              </div>
              
              <div className="flex items-center">
                <Users className="h-5 w-5 text-gray-400 mr-3" />
                <span className="text-gray-700">{providerStats.repeatClients}% repeat clients</span>
              </div>
              
              <div className="flex items-center">
                <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                <span className="text-gray-700">{providerStats.completedJobs} jobs completed</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">About My Services</h3>
            {isEditing ? (
              <textarea
                value={editData.description}
                onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                placeholder="Describe your services, experience, and what makes you unique..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            ) : (
              <p className="text-gray-700">
                {editData.description || 'Professional service provider with years of experience. Committed to quality work and customer satisfaction.'}
              </p>
            )}
          </div>

          {/* Certifications */}
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Certifications & Verifications</h3>
            <div className="flex flex-wrap gap-2">
              {certifications.map((cert, index) => (
                <span key={index} className="flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                  <CheckCircle className="h-4 w-4 mr-1" />
                  {cert}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 text-center">
            <div className="text-2xl font-bold text-blue-600">{providerStats.totalJobs}</div>
            <div className="text-sm text-gray-600">Total Jobs</div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 text-center">
            <div className="text-2xl font-bold text-green-600">{providerStats.averageRating}</div>
            <div className="text-sm text-gray-600">Average Rating</div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 text-center">
            <div className="text-2xl font-bold text-purple-600">${providerStats.totalEarnings}</div>
            <div className="text-sm text-gray-600">Total Earnings</div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 text-center">
            <div className="text-2xl font-bold text-orange-600">{providerStats.repeatClients}%</div>
            <div className="text-sm text-gray-600">Repeat Clients</div>
          </div>
        </div>

        {/* Recent Jobs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Jobs</h2>

          <div className="space-y-4">
            {recentJobs.map((job) => (
              <div key={job.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{job.service}</h3>
                  <p className="text-sm text-gray-600">for {job.client}</p>
                  <p className="text-xs text-gray-500">{job.date}</p>
                </div>
                
                <div className="text-right">
                  <div className="text-lg font-semibold text-gray-900">${job.amount}</div>
                  <div className="flex items-center justify-end space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      job.status === 'completed' ? 'bg-green-100 text-green-800' :
                      job.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {job.status}
                    </span>
                    {job.rating && (
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-600 ml-1">{job.rating}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}