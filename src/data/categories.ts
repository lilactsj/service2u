export const SERVICE_CATEGORIES = [
  {
    id: 'home-repair',
    name: 'Home Repair',
    description: 'Handyman services, repairs, and maintenance',
    subcategories: ['Plumbing', 'Electrical', 'Carpentry', 'General Repairs']
  },
  {
    id: 'cleaning',
    name: 'Cleaning',
    description: 'House cleaning and maintenance services',
    subcategories: ['House Cleaning', 'Deep Cleaning', 'Office Cleaning', 'Move-in/out Cleaning']
  },
  {
    id: 'auto-services',
    name: 'Auto Services',
    description: 'Vehicle maintenance and repair',
    subcategories: ['Car Wash', 'Oil Change', 'Tire Service', 'Auto Repair']
  },
  {
    id: 'tech-support',
    name: 'Tech Support',
    description: 'Computer and technology assistance',
    subcategories: ['Computer Repair', 'Software Help', 'Network Setup', 'Device Setup']
  },
  {
    id: 'beauty-wellness',
    name: 'Beauty & Wellness',
    description: 'Personal care and wellness services',
    subcategories: ['Hair Styling', 'Massage', 'Nail Care', 'Personal Training']
  },
  {
    id: 'event-services',
    name: 'Event Services',
    description: 'Event planning and coordination',
    subcategories: ['Party Planning', 'Catering', 'Photography', 'DJ Services']
  },
  {
    id: 'painting',
    name: 'Painting',
    description: 'Interior and exterior painting',
    subcategories: ['Interior Painting', 'Exterior Painting', 'Touch-ups', 'Wallpaper']
  },
  {
    id: 'moving-delivery',
    name: 'Moving & Delivery',
    description: 'Moving and delivery services',
    subcategories: ['Local Moving', 'Furniture Delivery', 'Packing', 'Storage']
  },
  {
    id: 'photography',
    name: 'Photography',
    description: 'Professional photography services',
    subcategories: ['Portrait', 'Event Photography', 'Product Photos', 'Real Estate']
  },
  {
    id: 'tutoring',
    name: 'Tutoring',
    description: 'Educational and tutoring services',
    subcategories: ['Math Tutoring', 'Language Learning', 'Test Prep', 'Music Lessons']
  },
  {
    id: 'fitness',
    name: 'Fitness',
    description: 'Personal training and fitness',
    subcategories: ['Personal Training', 'Yoga', 'Nutrition Coaching', 'Group Fitness']
  },
  {
    id: 'childcare',
    name: 'Childcare',
    description: 'Childcare and babysitting services',
    subcategories: ['Babysitting', 'Nanny Services', 'After School Care', 'Pet Sitting']
  },
  {
    id: 'lawn-care',
    name: 'Lawn Care',
    description: 'Landscaping and garden maintenance',
    subcategories: ['Lawn Mowing', 'Garden Design', 'Tree Trimming', 'Irrigation']
  },
  {
    id: 'pet-care',
    name: 'Pet Care',
    description: 'Pet care and veterinary services',
    subcategories: ['Dog Walking', 'Pet Grooming', 'Pet Sitting', 'Veterinary Care']
  }
];

export const getCategoryById = (id: string) => {
  return SERVICE_CATEGORIES.find(cat => cat.id === id);
};

export const getCategoryByName = (name: string) => {
  return SERVICE_CATEGORIES.find(cat => 
    cat.name.toLowerCase() === name.toLowerCase() ||
    cat.subcategories.some(sub => sub.toLowerCase() === name.toLowerCase())
  );
};