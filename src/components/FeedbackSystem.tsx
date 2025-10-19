import React, { useState } from 'react';
import { Star, Send, ThumbsUp, ThumbsDown, MessageSquare, Award, TrendingUp } from 'lucide-react';

interface FeedbackSystemProps {
  onViewChange: (view: string) => void;
}

export function FeedbackSystem({ onViewChange }: FeedbackSystemProps) {
  const [activeTab, setActiveTab] = useState('leave-review');
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [reviewData, setReviewData] = useState({
    provider: '',
    service: '',
    rating: 0,
    title: '',
    review: '',
    recommend: true,
    photos: []
  });

  // Mock recent bookings for review
  const recentBookings = [
    {
      id: 1,
      provider: 'Sarah Johnson',
      service: 'House Cleaning',
      date: '2024-01-15',
      amount: 120,
      canReview: true
    },
    {
      id: 2,
      provider: 'Mike Rodriguez',
      service: 'Plumbing Repair',
      date: '2024-01-10',
      amount: 180,
      canReview: true
    }
  ];

  // Mock reviews
  const myReviews = [
    {
      id: 1,
      provider: 'David Thompson',
      service: 'Lawn Care',
      rating: 5,
      title: 'Excellent service!',
      review: 'David did an amazing job with our lawn. Very professional and thorough.',
      date: '2024-01-08',
      helpful: 12
    },
    {
      id: 2,
      provider: 'Emily Chen',
      service: 'Personal Training',
      rating: 4,
      title: 'Great trainer',
      review: 'Emily is very knowledgeable and motivating. Helped me reach my fitness goals.',
      date: '2024-01-05',
      helpful: 8
    }
  ];

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Submitting review:', reviewData);
    alert('✅ Review submitted successfully!\n\nThank you for your feedback. Your review helps other users make informed decisions.');
    
    // Reset form
    setReviewData({
      provider: '',
      service: '',
      rating: 0,
      title: '',
      review: '',
      recommend: true,
      photos: []
    });
    setRating(0);
  };

  const tabs = [
    { id: 'leave-review', label: 'Leave Review', icon: Star },
    { id: 'my-reviews', label: 'My Reviews', icon: MessageSquare },
    { id: 'achievements', label: 'Achievements', icon: Award }
  ];

  return (
    <div className="py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Feedback & Reviews</h1>
          <p className="text-lg text-gray-600">
            Share your experience and help build a trusted community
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

          <div className="p-6">
            {activeTab === 'leave-review' && (
              <div className="space-y-8">
                {/* Recent Bookings */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Services</h3>
                  <div className="space-y-4">
                    {recentBookings.map((booking) => (
                      <div key={booking.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold text-gray-900">{booking.service}</h4>
                            <p className="text-gray-600">with {booking.provider}</p>
                            <p className="text-sm text-gray-500">{booking.date} • ${booking.amount}</p>
                          </div>
                          {booking.canReview && (
                            <button
                              onClick={() => {
                                setReviewData({
                                  ...reviewData,
                                  provider: booking.provider,
                                  service: booking.service
                                });
                              }}
                              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                            >
                              Write Review
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Review Form */}
                <div className="border-t border-gray-200 pt-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">Write a Review</h3>
                  
                  <form onSubmit={handleSubmitReview} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Service Provider *
                        </label>
                        <select
                          value={reviewData.provider}
                          onChange={(e) => setReviewData({ ...reviewData, provider: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          required
                        >
                          <option value="">Select provider</option>
                          {recentBookings.map((booking) => (
                            <option key={booking.id} value={booking.provider}>
                              {booking.provider}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Service Type *
                        </label>
                        <select
                          value={reviewData.service}
                          onChange={(e) => setReviewData({ ...reviewData, service: e.target.value })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          required
                        >
                          <option value="">Select service</option>
                          {recentBookings.map((booking) => (
                            <option key={booking.id} value={booking.service}>
                              {booking.service}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Rating */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Overall Rating *
                      </label>
                      <div className="flex items-center space-x-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => {
                              setRating(star);
                              setReviewData({ ...reviewData, rating: star });
                            }}
                            onMouseEnter={() => setHoveredRating(star)}
                            onMouseLeave={() => setHoveredRating(0)}
                            className="focus:outline-none"
                          >
                            <Star
                              className={`h-8 w-8 ${
                                star <= (hoveredRating || rating)
                                  ? 'text-yellow-400 fill-current'
                                  : 'text-gray-300'
                              }`}
                            />
                          </button>
                        ))}
                        <span className="ml-3 text-sm text-gray-600">
                          {rating > 0 && (
                            rating === 5 ? 'Excellent' :
                            rating === 4 ? 'Very Good' :
                            rating === 3 ? 'Good' :
                            rating === 2 ? 'Fair' : 'Poor'
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Review Title */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Review Title *
                      </label>
                      <input
                        type="text"
                        value={reviewData.title}
                        onChange={(e) => setReviewData({ ...reviewData, title: e.target.value })}
                        placeholder="Summarize your experience"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>

                    {/* Review Text */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Your Review *
                      </label>
                      <textarea
                        value={reviewData.review}
                        onChange={(e) => setReviewData({ ...reviewData, review: e.target.value })}
                        placeholder="Share details about your experience..."
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>

                    {/* Recommendation */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        Would you recommend this provider?
                      </label>
                      <div className="flex space-x-4">
                        <button
                          type="button"
                          onClick={() => setReviewData({ ...reviewData, recommend: true })}
                          className={`flex items-center px-4 py-2 rounded-lg border transition-colors ${
                            reviewData.recommend
                              ? 'border-green-500 bg-green-50 text-green-700'
                              : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          <ThumbsUp className="h-5 w-5 mr-2" />
                          Yes, I recommend
                        </button>
                        <button
                          type="button"
                          onClick={() => setReviewData({ ...reviewData, recommend: false })}
                          className={`flex items-center px-4 py-2 rounded-lg border transition-colors ${
                            !reviewData.recommend
                              ? 'border-red-500 bg-red-50 text-red-700'
                              : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          <ThumbsDown className="h-5 w-5 mr-2" />
                          No, I don't recommend
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center"
                    >
                      <Send className="h-5 w-5 mr-2" />
                      Submit Review
                    </button>
                  </form>
                </div>
              </div>
            )}

            {activeTab === 'my-reviews' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Your Reviews</h3>
                  <div className="text-sm text-gray-600">
                    {myReviews.length} reviews written
                  </div>
                </div>

                {myReviews.map((review) => (
                  <div key={review.id} className="border border-gray-200 rounded-lg p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="font-semibold text-gray-900">{review.title}</h4>
                        <p className="text-gray-600">{review.service} with {review.provider}</p>
                        <div className="flex items-center mt-2">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < review.rating
                                  ? 'text-yellow-400 fill-current'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                          <span className="ml-2 text-sm text-gray-600">{review.rating}/5</span>
                        </div>
                      </div>
                      <span className="text-sm text-gray-500">{review.date}</span>
                    </div>
                    
                    <p className="text-gray-700 mb-4">{review.review}</p>
                    
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center">
                        <ThumbsUp className="h-4 w-4 mr-1" />
                        {review.helpful} people found this helpful
                      </div>
                      <button className="text-blue-600 hover:text-blue-700">
                        Edit Review
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'achievements' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Review Achievements</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 border border-yellow-200 rounded-lg p-6">
                    <div className="flex items-center mb-4">
                      <Award className="h-8 w-8 text-yellow-600" />
                      <div className="ml-3">
                        <h4 className="font-semibold text-yellow-800">Helpful Reviewer</h4>
                        <p className="text-sm text-yellow-700">Your reviews helped 20+ people</p>
                      </div>
                    </div>
                    <div className="bg-yellow-200 rounded-full h-2">
                      <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '80%' }}></div>
                    </div>
                    <p className="text-xs text-yellow-700 mt-2">4 more helpful votes to next level</p>
                  </div>

                  <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-6">
                    <div className="flex items-center mb-4">
                      <TrendingUp className="h-8 w-8 text-blue-600" />
                      <div className="ml-3">
                        <h4 className="font-semibold text-blue-800">Active Reviewer</h4>
                        <p className="text-sm text-blue-700">5 reviews this month</p>
                      </div>
                    </div>
                    <div className="bg-blue-200 rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ width: '50%' }}></div>
                    </div>
                    <p className="text-xs text-blue-700 mt-2">5 more reviews to unlock Super Reviewer</p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-6">
                  <h4 className="font-semibold text-gray-900 mb-4">Review Impact</h4>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-blue-600">{myReviews.length}</div>
                      <div className="text-sm text-gray-600">Reviews Written</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-green-600">
                        {myReviews.reduce((sum, review) => sum + review.helpful, 0)}
                      </div>
                      <div className="text-sm text-gray-600">Helpful Votes</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-purple-600">
                        {(myReviews.reduce((sum, review) => sum + review.rating, 0) / myReviews.length).toFixed(1)}
                      </div>
                      <div className="text-sm text-gray-600">Average Rating</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}