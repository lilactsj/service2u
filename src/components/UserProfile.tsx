import React, { useState } from 'react';
import { User, MapPin, Phone, Mail, Star, Calendar, CreditCard, Settings, Edit3, Save, X } from 'lucide-react';

interface UserProfileProps {
  user: any;
  onViewChange: (view: string) => void;
}

export function UserProfile({ user, onViewChange }: UserProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || '',
    bio: user?.bio || ''
  });

  const handleSave = () => {
    // In real app, this would update the user profile
    console.log('Saving profile:', editData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      location: user?.location || '',
      bio: user?.bio || ''
    });
    setIsEditing(false);
  };

  // Mock data for user stats
  const userStats = {
    totalBookings: 12,
    completedJobs: 10,
    averageRating: 4.8,
    totalSpent: 1250,
    memberSince: '2023-06-15'
  };

  const recentBookings = [
    {
      id: 1,
      service: 'House Cleaning',
      provider: 'Sarah Johnson',
      date: '2024-01-15',
      status: 'completed',
      amount: 120
    },
    {
      id: 2,
      service: 'Plumbing Repair',
      provider: 'Mike Rodriguez',
      date: '2024-01-10',
      status: 'completed',
      amount: 180
    },
    {
      id: 3,
      service: 'Garden Maintenance',
      provider: 'David Thompson',
      date: '2024-01-08',
      status: 'completed',
      amount: 95
    }
  ];

  return (
    <div className="py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Profile Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-8">
          <div className="flex items-start justify-between">
            <div className="flex items-center">
              <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white text-2xl font-bold">
                  {user?.name?.charAt(0) || 'U'}
                </span>
              </div>
              <div className="ml-6">
                {isEditing ? (
                  <input
                    type="text"
                    value={editData.name}
                    onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                    className="text-2xl font-bold text-gray-900 border-b border-gray-300 focus:border-blue-500 outline-none bg-transparent"
                  />
                ) : (
                  <h1 className="text-2xl font-bold text-gray-900">{user?.name}</h1>
                )}
                <p className="text-gray-600 capitalize">{user?.role} Account</p>
                <div className="flex items-center mt-2">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.floor(userStats.averageRating)
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-sm text-gray-600">
                      {userStats.averageRating} ({userStats.totalBookings} reviews)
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

          {/* Contact Information */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center">
                <Mail className="h-5 w-5 text-gray-400 mr-3" />
                {isEditing ? (
                  <input
                    type="email"
                    value={editData.email}
                    onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                    className="flex-1 border-b border-gray-300 focus:border-blue-500 outline-none bg-transparent"
                  />
                ) : (
                  <span className="text-gray-700">{user?.email}</span>
                )}
              </div>
              
              <div className="flex items-center">
                <Phone className="h-5 w-5 text-gray-400 mr-3" />
                {isEditing ? (
                  <input
                    type="tel"
                    value={editData.phone}
                    onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                    placeholder="Add phone number"
                    className="flex-1 border-b border-gray-300 focus:border-blue-500 outline-none bg-transparent"
                  />
                ) : (
                  <span className="text-gray-700">{user?.phone || 'Not provided'}</span>
                )}
              </div>
              
              <div className="flex items-center">
                <MapPin className="h-5 w-5 text-gray-400 mr-3" />
                {isEditing ? (
                  <input
                    type="text"
                    value={editData.location}
                    onChange={(e) => setEditData({ ...editData, location: e.target.value })}
                    placeholder="Add location"
                    className="flex-1 border-b border-gray-300 focus:border-blue-500 outline-none bg-transparent"
                  />
                ) : (
                  <span className="text-gray-700">{user?.location || 'Not provided'}</span>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center">
                <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                <span className="text-gray-700">
                  Member since {new Date(userStats.memberSince).toLocaleDateString()}
                </span>
              </div>
              
              <div className="flex items-center">
                <CreditCard className="h-5 w-5 text-gray-400 mr-3" />
                <span className="text-gray-700">
                  Total spent: ${userStats.totalSpent}
                </span>
              </div>
            </div>
          </div>

          {/* Bio Section */}
          {isEditing && (
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bio (Optional)
              </label>
              <textarea
                value={editData.bio}
                onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                placeholder="Tell us about yourself..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 text-center">
            <div className="text-2xl font-bold text-blue-600">{userStats.totalBookings}</div>
            <div className="text-sm text-gray-600">Total Bookings</div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 text-center">
            <div className="text-2xl font-bold text-green-600">{userStats.completedJobs}</div>
            <div className="text-sm text-gray-600">Completed</div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 text-center">
            <div className="text-2xl font-bold text-yellow-600">{userStats.averageRating}</div>
            <div className="text-sm text-gray-600">Average Rating</div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 text-center">
            <div className="text-2xl font-bold text-purple-600">{user?.tokenBalance || 0}</div>
            <div className="text-sm text-gray-600">S2U Tokens</div>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Recent Bookings</h2>
            <button
              onClick={() => onViewChange('bookings')}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              View All
            </button>
          </div>

          <div className="space-y-4">
            {recentBookings.map((booking) => (
              <div key={booking.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{booking.service}</h3>
                  <p className="text-sm text-gray-600">with {booking.provider}</p>
                  <p className="text-xs text-gray-500">{booking.date}</p>
                </div>
                
                <div className="text-right">
                  <div className="text-lg font-semibold text-gray-900">${booking.amount}</div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    booking.status === 'completed' ? 'bg-green-100 text-green-800' :
                    booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {booking.status}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {recentBookings.length === 0 && (
            <div className="text-center py-8">
              <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No bookings yet</h3>
              <p className="text-gray-600 mb-4">Start by browsing our service providers</p>
              <button
                onClick={() => onViewChange('providers')}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Browse Services
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}