import React, { useState } from 'react';
import { X, Coins, Plus, Minus, Gift, Share2, Star, TrendingUp } from 'lucide-react';

interface TokenWalletProps {
  user: any;
  isOpen: boolean;
  onClose: () => void;
  onTokenUpdate: (newBalance: number) => void;
}

export function TokenWallet({ user, isOpen, onClose, onTokenUpdate }: TokenWalletProps) {
  const [activeTab, setActiveTab] = useState('overview');

  // Mock transaction history
  const transactions = [
    {
      id: 1,
      type: 'earned',
      amount: 50,
      description: 'Completed booking with Sarah Johnson',
      date: '2024-01-15',
      status: 'completed'
    },
    {
      id: 2,
      type: 'spent',
      amount: -120,
      description: 'Paid for house cleaning service',
      date: '2024-01-14',
      status: 'completed'
    },
    {
      id: 3,
      type: 'referral',
      amount: 100,
      description: 'Referral bonus - Friend joined Service2U',
      date: '2024-01-12',
      status: 'completed'
    },
    {
      id: 4,
      type: 'social_share',
      amount: 25,
      description: 'Shared Service2U on social media',
      date: '2024-01-10',
      status: 'completed'
    }
  ];

  const earnOpportunities = [
    {
      id: 1,
      title: 'Complete Your First Booking',
      description: 'Book and complete a service to earn tokens',
      reward: 100,
      icon: Star,
      action: 'Book Service'
    },
    {
      id: 2,
      title: 'Refer a Friend',
      description: 'Invite friends to join Service2U',
      reward: 150,
      icon: Gift,
      action: 'Invite Friends'
    },
    {
      id: 3,
      title: 'Share on Social Media',
      description: 'Share Service2U with your network',
      reward: 25,
      icon: Share2,
      action: 'Share Now'
    },
    {
      id: 4,
      title: 'Leave a Review',
      description: 'Review a completed service',
      reward: 50,
      icon: Star,
      action: 'Write Review'
    }
  ];

  const handleEarnTokens = (amount: number, description: string) => {
    const newBalance = (user?.tokenBalance || 0) + amount;
    onTokenUpdate(newBalance);
    
    // Show success message
    alert(`🎉 You earned ${amount} S2U tokens!\n${description}`);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'earned':
        return <Plus className="h-4 w-4 text-green-600" />;
      case 'spent':
        return <Minus className="h-4 w-4 text-red-600" />;
      case 'referral':
        return <Gift className="h-4 w-4 text-purple-600" />;
      case 'social_share':
        return <Share2 className="h-4 w-4 text-blue-600" />;
      default:
        return <Coins className="h-4 w-4 text-gray-600" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'earned':
        return 'text-green-600';
      case 'spent':
        return 'text-red-600';
      case 'referral':
        return 'text-purple-600';
      case 'social_share':
        return 'text-blue-600';
      default:
        return 'text-gray-600';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl h-[600px] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center">
            <Coins className="h-6 w-6 text-blue-600 mr-3" />
            <h2 className="text-xl font-bold text-gray-900">S2U Token Wallet</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Balance Card */}
        <div className="p-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
          <div className="text-center">
            <div className="text-4xl font-bold mb-2">{user?.tokenBalance || 0}</div>
            <div className="text-blue-100">S2U Tokens</div>
            <div className="text-sm text-blue-200 mt-2">
              ≈ ${((user?.tokenBalance || 0) * 0.1).toFixed(2)} USD value
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'earn', label: 'Earn Tokens' },
            { id: 'history', label: 'Transaction History' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-4 px-6 text-sm font-medium ${
                activeTab === tab.id
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="flex items-center">
                    <TrendingUp className="h-8 w-8 text-green-600" />
                    <div className="ml-3">
                      <div className="text-2xl font-bold text-green-600">+175</div>
                      <div className="text-sm text-green-700">Tokens Earned</div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center">
                    <Coins className="h-8 w-8 text-blue-600" />
                    <div className="ml-3">
                      <div className="text-2xl font-bold text-blue-600">-120</div>
                      <div className="text-sm text-blue-700">Tokens Spent</div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="flex items-center">
                    <Gift className="h-8 w-8 text-purple-600" />
                    <div className="ml-3">
                      <div className="text-2xl font-bold text-purple-600">3</div>
                      <div className="text-sm text-purple-700">Referrals Made</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="font-semibold text-yellow-800 mb-2">💡 Token Benefits</h3>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• Get 10% discount when paying with tokens</li>
                  <li>• Earn tokens for every completed booking</li>
                  <li>• Refer friends and earn bonus tokens</li>
                  <li>• Priority booking for token holders</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  {transactions.slice(0, 3).map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        {getTransactionIcon(transaction.type)}
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">{transaction.description}</div>
                          <div className="text-xs text-gray-500">{transaction.date}</div>
                        </div>
                      </div>
                      <div className={`font-semibold ${getTransactionColor(transaction.type)}`}>
                        {transaction.amount > 0 ? '+' : ''}{transaction.amount}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'earn' && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Earn More Tokens</h3>
                <p className="text-gray-600">Complete these activities to earn S2U tokens</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {earnOpportunities.map((opportunity) => {
                  const Icon = opportunity.icon;
                  return (
                    <div key={opportunity.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center">
                          <div className="bg-blue-100 p-2 rounded-lg">
                            <Icon className="h-6 w-6 text-blue-600" />
                          </div>
                          <div className="ml-3">
                            <h4 className="font-semibold text-gray-900">{opportunity.title}</h4>
                            <p className="text-sm text-gray-600">{opportunity.description}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-green-600">+{opportunity.reward}</div>
                          <div className="text-xs text-gray-500">tokens</div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleEarnTokens(opportunity.reward, opportunity.title)}
                        className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                      >
                        {opportunity.action}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">Transaction History</h3>
                <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
                  <option>All Transactions</option>
                  <option>Earned</option>
                  <option>Spent</option>
                  <option>Referrals</option>
                </select>
              </div>

              <div className="space-y-3">
                {transactions.map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center">
                      {getTransactionIcon(transaction.type)}
                      <div className="ml-3">
                        <div className="font-medium text-gray-900">{transaction.description}</div>
                        <div className="text-sm text-gray-500">{transaction.date}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-semibold ${getTransactionColor(transaction.type)}`}>
                        {transaction.amount > 0 ? '+' : ''}{transaction.amount} tokens
                      </div>
                      <div className="text-xs text-gray-500 capitalize">{transaction.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}