@@ .. @@
 import React, { useState } from 'react';
import { Home, Search, MapPin, MessageSquare, User, Menu, X, LogOut, Settings, Coins, Bell, Users, Calendar } from 'lucide-react';
+import { Home, Search, MapPin, MessageSquare, User, Menu, X, LogOut, Settings, Coins, Bell, Users, Calendar, CheckSquare } from 'lucide-react';
+import { NotificationCenter } from './NotificationCenter';
+import { useNotifications } from '../hooks/useNotifications';
 
 interface NavigationProps {
   activeView: string;
   onViewChange: (view: string) => void;
   user?: any;
   onShowLogin?: () => void;
   setUser: (user: any) => void;
 }
 
 export default function Navigation({ activeView, onViewChange, user, onShowLogin, setUser }: NavigationProps) {
+  const { getUnreadCount } = useNotifications(user?.id);
   const [showMobileMenu, setShowMobileMenu] = useState(false);
   const [showUserMenu, setShowUserMenu] = useState(false);
+  const [showNotifications, setShowNotifications] = useState(false);
+  
+  const unreadCount = getUnreadCount();
 
   const handleLogout = () => {
     setUser(null);
     setShowUserMenu(false);
     onViewChange('home');
   };
 
   const navItems = [
     { id: 'home', label: 'Home', icon: Home },
     { id: 'providers', label: 'Providers', icon: Search },
     { id: 'requests', label: 'Requests', icon: MessageSquare },
     { id: 'map', label: 'Map', icon: MapPin },
+    { id: 'connections', label: 'Connections', icon: Users },
+    { id: 'bookings', label: 'Bookings', icon: Calendar },
   ];
 
   return (
     <>
       <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="flex justify-between items-center h-16">
             {/* Logo */}
             <div className="flex items-center">
               <button
                 onClick={() => onViewChange('home')}
                 className="text-2xl font-bold text-blue-600 hover:text-blue-700 transition-colors"
               >
                 Service2U
               </button>
             </div>
 
             {/* Desktop Navigation */}
             <div className="hidden md:flex items-center space-x-8">
               {navItems.map((item) => {
                 const Icon = item.icon;
                 return (
                   <button
                     key={item.id}
                     onClick={() => onViewChange(item.id)}
                     className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                       activeView === item.id
                         ? 'text-blue-600 bg-blue-50'
                         : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                     }`}
                   >
                     <Icon className="h-4 w-4 mr-2" />
                     {item.label}
                   </button>
                 );
               })}
             </div>
 
             {/* Right side items */}
             <div className="flex items-center space-x-4">
+              {/* Notifications */}
+              {user && (
+                <button
+                  onClick={() => setShowNotifications(true)}
+                  className="relative p-2 text-gray-600 hover:text-blue-600 hover:bg-gray-50 rounded-lg transition-colors"
+                >
+                  <Bell className="h-5 w-5" />
+                  {unreadCount > 0 && (
+                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[18px] h-[18px] flex items-center justify-center">
+                      {unreadCount > 99 ? '99+' : unreadCount}
+                    </span>
+                  )}
+                </button>
+              )}
+
               {/* Tokens */}
               {user && (
                 <button
                   onClick={() => onViewChange('tokens')}
                   className="flex items-center px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                 >
                   <Coins className="h-4 w-4 mr-2" />
                   <span className="font-semibold">{user.tokenBalance || 2450}</span>
                 </button>
               )}
 
               {/* User Menu */}
               {user ? (
                 <div className="relative">
                   <button
                     onClick={() => setShowUserMenu(!showUserMenu)}
                     className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                   >
                     <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                       <span className="text-white text-sm font-semibold">
                         {user.name?.charAt(0) || 'U'}
                       </span>
                     </div>
                     <span className="hidden sm:block text-sm font-medium text-gray-700">
                       {user.name}
                     </span>
                   </button>
 
                   {showUserMenu && (
                     <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                       <div className="px-4 py-2 border-b border-gray-200">
                         <p className="text-sm font-medium text-gray-900">{user.name}</p>
                         <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                       </div>
                       <button
                         onClick={() => {
                           onViewChange('profile');
                           setShowUserMenu(false);
                         }}
                         className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                       >
                         <User className="h-4 w-4 mr-2" />
                         Profile
                       </button>
+                      <button
+                        onClick={() => {
+                          onViewChange('connections');
+                          setShowUserMenu(false);
+                        }}
+                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
+                      >
+                        <Users className="h-4 w-4 mr-2" />
+                        Connections
+                      </button>
+                      <button
+                        onClick={() => {
+                          onViewChange('bookings');
+                          setShowUserMenu(false);
+                        }}
+                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
+                      >
+                        <Calendar className="h-4 w-4 mr-2" />
+                        My Bookings
+                      </button>
                       <button
                         onClick={() => {
                           onViewChange('tokens');
                           setShowUserMenu(false);
                         }}
                         className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                       >
                         <Coins className="h-4 w-4 mr-2" />
                         Token Wallet
                       </button>
                       <button
                         onClick={() => {
                           setShowUserMenu(false);
                           // Add settings functionality
                         }}
                         className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                       >
                         <Settings className="h-4 w-4 mr-2" />
                         Settings
                       </button>
                       <div className="border-t border-gray-200 mt-1">
                         <button
                           onClick={handleLogout}
                           className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                         >
                           <LogOut className="h-4 w-4 mr-2" />
                           Sign Out
                         </button>
                       </div>
                     </div>
                   )}
                 </div>
               ) : (
                 <button
                   onClick={onShowLogin}
                   className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                 >
                   Sign In
                 </button>
               )}
 
               {/* Mobile menu button */}
               <button
                 onClick={() => setShowMobileMenu(!showMobileMenu)}
                 className="md:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
               >
                 {showMobileMenu ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
               </button>
             </div>
           </div>
         </div>
 
         {/* Mobile Navigation */}
         {showMobileMenu && (
           <div className="md:hidden border-t border-gray-200 bg-white">
             <div className="px-2 pt-2 pb-3 space-y-1">
               {navItems.map((item) => {
                 const Icon = item.icon;
                 return (
                   <button
                     key={item.id}
                     onClick={() => {
                       onViewChange(item.id);
                       setShowMobileMenu(false);
                     }}
                     className={`flex items-center w-full px-3 py-2 rounded-md text-base font-medium transition-colors ${
                       activeView === item.id
                         ? 'text-blue-600 bg-blue-50'
                         : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'
                     }`}
                   >
                     <Icon className="h-5 w-5 mr-3" />
                     {item.label}
                   </button>
                 );
               })}
             </div>
           </div>
         )}
       </nav>
+
+      <NotificationCenter
+        isOpen={showNotifications}
+        onClose={() => setShowNotifications(false)}
+      />
     </>
   );
 }