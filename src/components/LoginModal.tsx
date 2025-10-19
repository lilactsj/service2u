import React, { useState } from 'react';
import { X, Eye, EyeOff, User, Briefcase, Shield } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: any) => void;
  message?: string;
  onMessageClear?: () => void;
}

export function LoginModal({ isOpen, onClose, onLogin, message, onMessageClear }: LoginModalProps) {
  const { signIn, signUp, loading } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'client' as 'client' | 'provider',
    phone: '',
    location: ''
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      if (isSignUp) {
        const { data, error } = await signUp(formData.email, formData.password, {
          name: formData.name,
          role: formData.role,
          phone: formData.phone,
          location: formData.location
        });

        if (error) {
          setError(error.message);
          return;
        }

        if (data?.user) {
          // Create user object for immediate login
          const user = {
            id: data.user.id,
            email: formData.email,
            name: formData.name,
            role: formData.role,
            phone: formData.phone,
            location: formData.location,
            verified: false,
            tokenBalance: 2450
          };
          onLogin(user);
          onClose();
        }
      } else {
        const { data, error } = await signIn(formData.email, formData.password);

        if (error) {
          setError(error.message);
          return;
        }

        if (data?.user) {
          // For demo purposes, create user object based on email
          let user;
          if (formData.email === 'client@test.com') {
            user = { id: data.user.id, name: 'Sarah Johnson', email: 'client@test.com', role: 'client', verified: true, tokenBalance: 2450 };
          } else if (formData.email === 'provider@test.com') {
            user = { id: data.user.id, name: 'Mike Rodriguez', email: 'provider@test.com', role: 'provider', verified: true, tokenBalance: 2450 };
          } else if (formData.email === 'admin@service2u.co.nz') {
            user = { id: data.user.id, name: 'Admin User', email: 'admin@service2u.co.nz', role: 'admin', verified: true, tokenBalance: 2450 };
          } else {
            user = { id: data.user.id, name: 'New User', email: formData.email, role: 'client', verified: false, tokenBalance: 2450 };
          }
          onLogin(user);
          onClose();
        }
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    }
  };

  const handleDemoLogin = (role: 'client' | 'provider' | 'admin') => {
    let user;
    if (role === 'client') {
      user = { id: '1', name: 'Sarah Johnson', email: 'client@test.com', role: 'client', verified: true, tokenBalance: 2450 };
    } else if (role === 'provider') {
      user = { id: '2', name: 'Mike Rodriguez', email: 'provider@test.com', role: 'provider', verified: true, tokenBalance: 2450 };
    } else {
      user = { id: '3', name: 'Admin User', email: 'admin@service2u.co.nz', role: 'admin', verified: true, tokenBalance: 2450 };
    }
    onLogin(user);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">
              {isSignUp ? 'Create Account' : 'Sign In'}
            </h2>
            <button
              onClick={() => {
                onClose();
                if (onMessageClear) onMessageClear();
              }}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          {message && (
            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-blue-800 text-sm">{message}</p>
            </div>
          )}
        </div>

        <div className="p-6">
          {/* Demo Login Buttons */}
          <div className="mb-6">
            <p className="text-sm text-gray-600 mb-3">Quick Demo Login:</p>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleDemoLogin('client')}
                className="flex flex-col items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <User className="h-5 w-5 text-blue-600 mb-1" />
                <span className="text-xs font-medium">Client</span>
              </button>
              <button
                onClick={() => handleDemoLogin('provider')}
                className="flex flex-col items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Briefcase className="h-5 w-5 text-green-600 mb-1" />
                <span className="text-xs font-medium">Provider</span>
              </button>
              <button
                onClick={() => handleDemoLogin('admin')}
                className="flex flex-col items-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Shield className="h-5 w-5 text-purple-600 mb-1" />
                <span className="text-xs font-medium">Admin</span>
              </button>
            </div>
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Or continue with email</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Account Type *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, role: 'client' })}
                      className={`p-3 border rounded-lg text-center transition-colors ${
                        formData.role === 'client'
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <User className="h-5 w-5 mx-auto mb-1" />
                      <span className="text-sm font-medium">Client</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, role: 'provider' })}
                      className={`p-3 border rounded-lg text-center transition-colors ${
                        formData.role === 'provider'
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <Briefcase className="h-5 w-5 mx-auto mb-1" />
                      <span className="text-sm font-medium">Provider</span>
                    </button>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address *
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {isSignUp && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="City, State"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </>
            )}

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800 text-sm">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
            >
              {loading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError('');
                setFormData({
                  email: '',
                  password: '',
                  name: '',
                  role: 'client',
                  phone: '',
                  location: ''
                });
              }}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}