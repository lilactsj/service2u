import React, { useState } from 'react';
import { DollarSign, MapPin, Clock, Calendar } from 'lucide-react';
import Navigation from './components/Navigation';
import { Hero } from './components/Hero';
import { ServiceCategories } from './components/ServiceCategories';
import { ServiceProviders } from './components/ServiceProviders';
import { ServiceRequests } from './components/ServiceRequests';
import { useRequests } from './hooks/useRequests';
import { MapView } from './components/MapView';
import { UserProfile } from './components/UserProfile';
import { TradeProfile } from './components/TradeProfile';
import { BookingFlow } from './components/BookingFlow';
import { NeighborhoodHub } from './components/NeighborhoodHub';
import { FeedbackSystem } from './components/FeedbackSystem';
import { AdminLogin } from './components/AdminLogin';
import { AdminDashboard } from './components/AdminDashboard';
import { LoginModal } from './components/LoginModal';
import { Footer } from './components/Footer';
import { TokenWallet } from './components/TokenWallet';
import { ConnectionsManager } from './components/ConnectionsManager';
import { TaskChecklist } from './components/TaskChecklist';
import { ConnectionsManager } from './components/ConnectionsManager';
import { TaskChecklist } from './components/TaskChecklist';
import { useBookings } from './hooks/useBookings';

function App() {
  const [activeView, setActiveView] = useState('home');
  const [selectedService, setSelectedService] = useState(null);
  const { requests } = useRequests();
  const [user, setUser] = useState(() => {
    // Check for persisted user data on app load
    const savedUser = localStorage.getItem('service2u_user');
    const userData = savedUser ? JSON.parse(savedUser) : null;
    // Add token balance if not exists
    if (userData && !userData.tokenBalance) {
      userData.tokenBalance = 2450; // Default token balance
    }
    return userData;
  });
  const { bookings } = useBookings(user?.id);
  const [showLogin, setShowLogin] = useState(false);
  const [loginMessage, setLoginMessage] = useState('');
  const [showTokenWallet, setShowTokenWallet] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  const handleTokenUpdate = (newBalance: number) => {
    if (user) {
      const updatedUser = { ...user, tokenBalance: newBalance };
      setUser(updatedUser);
    }
  };

  // Persist user data to localStorage whenever user changes
  React.useEffect(() => {
    if (user) {
      localStorage.setItem('service2u_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('service2u_user');
    }
  }, [user]);

  // Check for account switch on load
  React.useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash === 'client') {
      const clientUser = { id: 1, name: 'Sarah Johnson', email: 'client@test.com', role: 'client', verified: true };
      setUser(clientUser);
      window.location.hash = '';
    } else if (hash === 'provider') {
      const providerUser = { id: 2, name: 'Mike Rodriguez', email: 'provider@test.com', role: 'provider', verified: true };
      setUser(providerUser);
      window.location.hash = '';
    } else if (hash === 'admin') {
      const adminUser = { id: 3, name: 'Admin User', email: 'admin@service2u.co.nz', role: 'admin', verified: true };
      setUser(adminUser);
      window.location.hash = '';
    }
  }, []);

  const requireAuth = (action: string) => {
    if (!user) {
      setLoginMessage(`Please sign in to ${action}`);
      setShowLogin(true);
      return false;
    }
    return true;
  };

  const handleBookService = (service: any) => {
    if (requireAuth('book services')) {
      setSelectedService(service);
    }
  };

  const handleViewChange = (view: string) => {
    // Check if view requires authentication
    if (['requests', 'profile', 'connections', 'bookings'].includes(view) && !user) {
      setLoginMessage(`Please sign in to access ${view === 'requests' ? 'service requests' : view}`);
      setShowLogin(true);
      return;
    }
    
    // Handle tokens view properly
    if (view === 'tokens') {
      if (!user) {
        setLoginMessage('Please sign in to access your token wallet');
        setShowLogin(true);
        return;
      }
      setShowTokenWallet(true);
      return;
    }
    
    // Store previous view for navigation
    if (activeView !== view) {
      sessionStorage.setItem('previousView', activeView);
    }
    
    setActiveView(view);
  };

  const handleAdminLogin = (admin: any) => {
    console.log('Admin login successful:', admin);
    setUser(admin);
    setShowAdminLogin(false);
    setActiveView('home'); // Admin will see admin dashboard automatically
  };

  const handleAdminLogout = () => {
    console.log('Admin logout');
    setUser(null);
    setActiveView('home');
  };

  // Show admin dashboard for admin users
  if (user?.role === 'admin') {
    console.log('Rendering AdminDashboard for user:', user);
    return <AdminDashboard user={user} onLogout={handleAdminLogout} />;
  }

  const renderActiveView = () => {
    switch (activeView) {
      case 'providers':
        return <ServiceProviders onBookService={handleBookService} user={user} onShowLogin={() => setShowLogin(true)} />;
      case 'requests':
        return <ServiceRequests user={user} onShowLogin={() => setShowLogin(true)} />;
      case 'map':
        return <MapView onBookService={handleBookService} user={user} onShowLogin={() => setShowLogin(true)} />;
      case 'profile':
        return user?.role === 'provider' ? <TradeProfile user={user} /> : <UserProfile user={user} onViewChange={setActiveView} />;
      case 'connections':
        return <ConnectionsManager />;
      case 'connections':
        return <ConnectionsManager />;
      case 'bookings':
        return (
          <div className="py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-8">My Bookings</h1>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {bookings.map((booking) => (
                  <div key={booking.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{booking.service_title}</h3>
                        <p className="text-gray-600">{booking.service_description}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                        booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        booking.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {booking.status}
                      </span>
                    </div>
                    
                    <div className="space-y-2 text-sm text-gray-600 mb-4">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2" />
                        {new Date(booking.booking_date).toLocaleDateString()} at {booking.booking_time}
                      </div>
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 mr-2" />
                        {booking.location}
                      </div>
                      <div className="flex items-center">
                        <DollarSign className="h-4 w-4 mr-2" />
                        ${booking.total_amount}
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700">
                        View Details
                      </button>
                      {booking.status === 'confirmed' && (
                        <button className="px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50">
                          Request Time Change
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                
                {bookings.length === 0 && (
                  <div className="col-span-2 text-center py-12">
                    <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No bookings yet</h3>
                    <p className="text-gray-600">
                      Your bookings will appear here once you book a service.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      case 'neighborhood':
        return <NeighborhoodHub />;
      case 'feedback':
        return <FeedbackSystem onViewChange={handleViewChange} />;
      default:
        return (
          <>
            <Hero onViewChange={handleViewChange} />
            <ServiceCategories onViewChange={setActiveView} />
            <ServiceProviders onBookService={handleBookService} isHomePage user={user} onShowLogin={() => setShowLogin(true)} />
            
            {/* Recent Requests Preview on Home Page */}
            {requests.length > 0 && (
              <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">Recent Service Requests</h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                      See what your neighbors need help with
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {requests.slice(0, 3).map((request) => (
                      <div key={request.id} className="bg-gray-50 rounded-xl p-6 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                          <h3 className="font-semibold text-gray-900 text-lg">{request.title}</h3>
                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                            {request.responses} quotes
                          </span>
                        </div>
                        <p className="text-gray-600 mb-4 line-clamp-2">{request.description}</p>
                        <div className="space-y-2 text-sm text-gray-500">
                          <div className="flex items-center">
                            <DollarSign className="h-4 w-4 mr-1" />
                            {request.budget}
                          </div>
                          <div className="flex items-center">
                            <MapPin className="h-4 w-4 mr-1" />
                            {request.location}
                          </div>
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            {request.timeline}
                          </div>
                          <div className="text-xs text-gray-400 mt-2">
                            Posted by {request.posted_by} • {new Date(request.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="text-center mt-8">
                    <button 
                      onClick={() => setActiveView('requests')}
                      className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                    >
                      View All Requests
                    </button>
                  </div>
                </div>
              </section>
            )}
          </>
        );
    }
  };

  return (
    <div className="bg-gray-50">
      <Navigation 
        activeView={activeView} 
        onViewChange={handleViewChange}
        user={user}
        onShowLogin={() => setShowLogin(true)}
        setUser={setUser}
      />
      
      {selectedService ? (
        <BookingFlow 
          service={selectedService} 
          onClose={() => setSelectedService(null)} 
        />
      ) : (
        <main className="min-h-[calc(100vh-4rem)]">
          {renderActiveView()}
        </main>
      )}
      
      {/* Hidden login trigger for hero button */}
      <button 
        data-login-trigger
        onClick={() => setShowLogin(true)}
        className="hidden"
      />
      
      <LoginModal 
        isOpen={showLogin}
        onClose={() => setShowLogin(false)}
        onLogin={setUser}
        message={loginMessage}
        onMessageClear={() => setLoginMessage('')}
      />
      
      <TokenWallet 
        user={user}
        isOpen={showTokenWallet}
        onClose={() => setShowTokenWallet(false)}
        onTokenUpdate={handleTokenUpdate}
      />
      
      <Footer onAdminAccess={() => setShowAdminLogin(true)} />
      
      <AdminLogin 
        isOpen={showAdminLogin}
        onAdminLogin={handleAdminLogin}
        onClose={() => setShowAdminLogin(false)}
      />
    </div>
  );
}

export default App;