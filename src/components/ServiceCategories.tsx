import React from 'react';
import { 
  Wrench, Home, Car, Laptop, Scissors, Users, 
  Paintbrush, Truck, Camera, BookOpen, Dumbbell, Baby
} from 'lucide-react';
import { SERVICE_CATEGORIES } from '../data/categories';

interface ServiceCategoriesProps {
  onViewChange: (view: string) => void;
}

export function ServiceCategories({ onViewChange }: ServiceCategoriesProps) {
  const iconMap = {
    'Home Repair': Wrench,
    'Cleaning': Home,
    'Auto Services': Car,
    'Tech Support': Laptop,
    'Beauty & Wellness': Scissors,
    'Event Services': Users,
    'Painting': Paintbrush,
    'Moving & Delivery': Truck,
    'Photography': Camera,
    'Tutoring': BookOpen,
    'Fitness': Dumbbell,
    'Childcare': Baby,
    'Lawn Care': Wrench,
    'Pet Care': Baby
  };

  const colorMap = {
    'Home Repair': 'bg-blue-100 text-blue-700',
    'Cleaning': 'bg-green-100 text-green-700',
    'Auto Services': 'bg-red-100 text-red-700',
    'Tech Support': 'bg-purple-100 text-purple-700',
    'Beauty & Wellness': 'bg-pink-100 text-pink-700',
    'Event Services': 'bg-yellow-100 text-yellow-700',
    'Painting': 'bg-indigo-100 text-indigo-700',
    'Moving & Delivery': 'bg-orange-100 text-orange-700',
    'Photography': 'bg-teal-100 text-teal-700',
    'Tutoring': 'bg-cyan-100 text-cyan-700',
    'Fitness': 'bg-lime-100 text-lime-700',
    'Childcare': 'bg-rose-100 text-rose-700',
    'Lawn Care': 'bg-emerald-100 text-emerald-700',
    'Pet Care': 'bg-violet-100 text-violet-700'
  };

  // Get provider count for each category (mock data for now)
  const getProviderCount = (categoryName: string) => {
    const counts = {
      'Home Repair': 45,
      'Cleaning': 38,
      'Auto Services': 22,
      'Tech Support': 31,
      'Beauty & Wellness': 19,
      'Event Services': 28,
      'Painting': 16,
      'Moving & Delivery': 24,
      'Photography': 13,
      'Tutoring': 21,
      'Fitness': 17,
      'Childcare': 26,
      'Lawn Care': 29,
      'Pet Care': 33
    };
    return counts[categoryName] || 0;
  };

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Popular Service Categories</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Browse by category to find the perfect service provider for your needs
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {SERVICE_CATEGORIES.map((category) => {
            const Icon = iconMap[category.name] || Wrench;
            const color = colorMap[category.name] || 'bg-gray-100 text-gray-700';
            const count = getProviderCount(category.name);
            
            return (
              <button
                key={category.id}
                onClick={() => onViewChange('providers')}
                className="group bg-gray-50 hover:bg-white hover:shadow-lg rounded-xl p-6 text-center transition-all duration-200 border border-gray-100 hover:border-gray-200"
              >
                <div className={`${color} rounded-full p-4 mx-auto mb-3 group-hover:scale-110 transition-transform`}>
                  <Icon className="h-6 w-6 mx-auto" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1 text-sm">{category.name}</h3>
                <p className="text-xs text-gray-500">{count} providers</p>
              </button>
            );
          })}
        </div>

        <div className="text-center mt-12">
          <button 
            onClick={() => onViewChange('providers')}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            View All Services
          </button>
        </div>
      </div>
    </section>
  );
}