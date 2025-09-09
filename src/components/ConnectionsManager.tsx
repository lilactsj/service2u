import React, { useState } from 'react';
import { Users, UserPlus, UserCheck, UserX, Star, MessageCircle, Calendar, Search, Filter } from 'lucide-react';
import { useConnections } from '../hooks/useConnections';
import { useAuth } from '../hooks/useAuth';
import { ChatModal } from './ChatModal';

export function ConnectionsManager() {
  const { user } = useAuth();
  const { 
    connections, 
    sendConnectionRequest, 
    respondToConnection, 
    removeConnection,
    getConnectionStatus,
    getAcceptedConnections,
    getPendingRequests,
    getSentRequests,
    getFavoriteProviders,
    getRegularClients
  } = useConnections(user?.id);

  const [activeTab, setActiveTab] = useState('connections');
  const [searchTerm, setSearchTerm] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const acceptedConnections = getAcceptedConnections();
  const pendingRequests = getPendingRequests();
  const sentRequests = getSentRequests();
  const favoriteProviders = getFavoriteProviders();
  const regularClients = getRegularClients();

  const tabs = [
    { id: 'connections', label: 'My Connections', count: acceptedConnections.length },
    { id: 'pending', label: 'Pending Requests', count: pendingRequests.length },
    { id: 'sent', label: 'Sent Requests', count: sentRequests.length },
    ...(user?.role === 'client' ? [{ id: 'favorites', label: 'Favorite Providers', count: favoriteProviders.length }] : []),
    ...(user?.role === 'provider' ? [{ id: 'clients', label: 'Regular Clients', count: regularClients.length }] : [])
  ];

  const handleAcceptConnection = async (connectionId: string) => {
    await respondToConnection(connectionId, 'accepted');
  };

  const handleDeclineConnection = async (connectionId: string) => {
    await respondToConnection(connectionId, 'declined');
  };

  const handleRemoveConnection = async (connectionId: string) => {
    if (window.confirm('Are you sure you want to remove this connection?')) {
      await removeConnection(connectionId);
    }
  };

  const handleStartChat = (otherUser: any) => {
    setSelectedUser(otherUser);
    setShowChat(true);
  };

  const getOtherUser = (connection: any) => {
    return connection.requester_id === user?.id ? connection.addressee : connection.requester;
  };

  const renderConnectionCard = (connection: any, showActions = false) => {
    const otherUser = getOtherUser(connection);
    
    return (
      <div key={connection.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between">
          <div className="flex items-center">
            <img
              src={otherUser?.avatar_url || `https://images.pexels.com/photos/3765114/pexels-photo-3765114.jpeg?auto=compress&cs=tinysrgb&w=100`}
              alt={otherUser?.name}
              className="w-12 h-12 rounded-full object-cover mr-3"
            />
            <div>
              <h3 className="font-semibold text-gray-900">{otherUser?.name}</h3>
              <p className="text-sm text-gray-600 capitalize">{otherUser?.role}</p>
              <div className="flex items-center mt-1">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  connection.connection_type === 'favorite_provider' ? 'bg-yellow-100 text-yellow-800' :
                  connection.connection_type === 'regular_client' ? 'bg-blue-100 text-blue-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {connection.connection_type.replace('_', ' ')}
                </span>
                {connection.status === 'accepted' && (
                  <UserCheck className="h-4 w-4 text-green-500 ml-2" />
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {showActions && connection.status === 'pending' && connection.addressee_id === user?.id && (
              <>
                <button
                  onClick={() => handleAcceptConnection(connection.id)}
                  className="bg-green-600 text-white px-3 py-1 rounded-lg text-sm font-medium hover:bg-green-700"
                >
                  Accept
                </button>
                <button
                  onClick={() => handleDeclineConnection(connection.id)}
                  className="bg-red-600 text-white px-3 py-1 rounded-lg text-sm font-medium hover:bg-red-700"
                >
                  Decline
                </button>
              </>
            )}
            
            {connection.status === 'accepted' && (
              <>
                <button
                  onClick={() => handleStartChat(otherUser)}
                  className="bg-blue-600 text-white px-3 py-1 rounded-lg text-sm font-medium hover:bg-blue-700 flex items-center"
                >
                  <MessageCircle className="h-4 w-4 mr-1" />
                  Chat
                </button>
                <button
                  onClick={() => handleRemoveConnection(connection.id)}
                  className="text-gray-500 hover:text-red-600"
                  title="Remove connection"
                >
                  <UserX className="h-4 w-4" />
                </button>
              </>
            )}
            
            {connection.status === 'pending' && connection.requester_id === user?.id && (
              <span className="text-sm text-gray-500">Pending...</span>
            )}
          </div>
        </div>
        
        <div className="mt-3 text-xs text-gray-500">
          Connected {new Date(connection.created_at).toLocaleDateString()}
        </div>
      </div>
    );
  };

  return (
    <div className="py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Connections</h1>
          <p className="text-lg text-gray-600">
            Manage your connections with other users on the platform
          </p>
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

          {/* Search and Filter */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center space-x-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search connections..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {activeTab === 'connections' && (
              <div className="space-y-4">
                {acceptedConnections.length > 0 ? (
                  acceptedConnections.map((connection) => renderConnectionCard(connection))
                ) : (
                  <div className="text-center py-12">
                    <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No connections yet</h3>
                    <p className="text-gray-600">
                      Start connecting with other users to build your network
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'pending' && (
              <div className="space-y-4">
                {pendingRequests.length > 0 ? (
                  pendingRequests.map((connection) => renderConnectionCard(connection, true))
                ) : (
                  <div className="text-center py-12">
                    <UserPlus className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No pending requests</h3>
                    <p className="text-gray-600">
                      You don't have any pending connection requests
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'sent' && (
              <div className="space-y-4">
                {sentRequests.length > 0 ? (
                  sentRequests.map((connection) => renderConnectionCard(connection))
                ) : (
                  <div className="text-center py-12">
                    <UserPlus className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No sent requests</h3>
                    <p className="text-gray-600">
                      You haven't sent any connection requests yet
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'favorites' && (
              <div className="space-y-4">
                {favoriteProviders.length > 0 ? (
                  favoriteProviders.map((connection) => renderConnectionCard(connection))
                ) : (
                  <div className="text-center py-12">
                    <Star className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No favorite providers</h3>
                    <p className="text-gray-600">
                      Add providers to your favorites for quick access
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'clients' && (
              <div className="space-y-4">
                {regularClients.length > 0 ? (
                  regularClients.map((connection) => renderConnectionCard(connection))
                ) : (
                  <div className="text-center py-12">
                    <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No regular clients</h3>
                    <p className="text-gray-600">
                      Build relationships with clients for repeat business
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <ChatModal
          isOpen={showChat}
          onClose={() => setShowChat(false)}
          currentUser={user}
          otherUser={selectedUser}
        />
      </div>
    </div>
  );
}