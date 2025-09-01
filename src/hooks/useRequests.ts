import { useState, useEffect } from 'react';

export interface ServiceRequest {
  id: string;
  title: string;
  category: string;
  subcategory?: string;
  description: string;
  budget: string;
  timeline: string;
  location: string;
  postedBy: string;
  postedById: string;
  postedTime: string;
  responses: number;
  status: 'active' | 'in-progress' | 'completed' | 'cancelled';
  urgency: 'low' | 'medium' | 'high';
  contactMethod: 'platform' | 'phone' | 'email';
  phone?: string;
  email?: string;
  images?: string[];
  requirements?: string[];
  createdAt: string;
}

export interface QuoteResponse {
  id: string;
  requestId: string;
  providerId: string;
  providerName: string;
  amount: number;
  message: string;
  timeline: string;
  availability: string;
  createdAt: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export function useRequests() {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [quotes, setQuotes] = useState<QuoteResponse[]>([]);
  const [loading, setLoading] = useState(false);

  // Load requests from localStorage on mount
  useEffect(() => {
    const savedRequests = localStorage.getItem('service2u_requests');
    const savedQuotes = localStorage.getItem('service2u_quotes');
    
    if (savedRequests) {
      setRequests(JSON.parse(savedRequests));
    } else {
      // Initialize with some sample requests
      const sampleRequests: ServiceRequest[] = [
        {
          id: '1',
          title: 'Need help moving furniture',
          category: 'Moving & Delivery',
          subcategory: 'Local Moving',
          budget: '$100-150',
          timeline: 'This weekend',
          location: 'Downtown Auckland',
          description: 'Moving a couch and dining table to new apartment. Need 2 people with truck.',
          postedBy: 'Jennifer L.',
          postedById: 'user1',
          postedTime: '2 hours ago',
          responses: 7,
          status: 'active',
          urgency: 'medium',
          contactMethod: 'platform',
          requirements: ['Truck required', 'Insurance preferred'],
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
        },
        {
          id: '2',
          title: 'Weekly house cleaning needed',
          category: 'Cleaning',
          subcategory: 'House Cleaning',
          budget: '$80-120',
          timeline: 'Ongoing',
          location: 'Riverside Wellington',
          description: 'Looking for reliable weekly cleaning service for 3-bedroom home. Eco-friendly products preferred.',
          postedBy: 'Mark T.',
          postedById: 'user2',
          postedTime: '5 hours ago',
          responses: 12,
          status: 'active',
          urgency: 'low',
          contactMethod: 'platform',
          requirements: ['Eco-friendly products', 'Own supplies'],
          createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString()
        },
        {
          id: '3',
          title: 'Dog walking while on vacation',
          category: 'Pet Care',
          subcategory: 'Dog Walking',
          budget: '$25/day',
          timeline: 'Next week',
          location: 'Westside Christchurch',
          description: 'Need someone to walk my golden retriever twice daily for 5 days while I\'m away.',
          postedBy: 'Sarah M.',
          postedById: 'user3',
          postedTime: '1 day ago',
          responses: 15,
          status: 'active',
          urgency: 'high',
          contactMethod: 'platform',
          requirements: ['Experience with large dogs', 'References required'],
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
        }
      ];
      setRequests(sampleRequests);
      localStorage.setItem('service2u_requests', JSON.stringify(sampleRequests));
    }

    if (savedQuotes) {
      setQuotes(JSON.parse(savedQuotes));
    }
  }, []);

  // Save to localStorage whenever requests change
  useEffect(() => {
    if (requests.length > 0) {
      localStorage.setItem('service2u_requests', JSON.stringify(requests));
    }
  }, [requests]);

  useEffect(() => {
    if (quotes.length > 0) {
      localStorage.setItem('service2u_quotes', JSON.stringify(quotes));
    }
  }, [quotes]);

  const createRequest = async (requestData: Omit<ServiceRequest, 'id' | 'responses' | 'createdAt' | 'postedTime'>) => {
    setLoading(true);
    
    try {
      const newRequest: ServiceRequest = {
        ...requestData,
        id: Date.now().toString(),
        responses: 0,
        createdAt: new Date().toISOString(),
        postedTime: 'Just now'
      };

      setRequests(prev => [newRequest, ...prev]);
      return { success: true, data: newRequest };
    } catch (error) {
      console.error('Error creating request:', error);
      return { success: false, error };
    } finally {
      setLoading(false);
    }
  };

  const sendQuote = async (quoteData: Omit<QuoteResponse, 'id' | 'createdAt' | 'status'>) => {
    setLoading(true);
    
    try {
      const newQuote: QuoteResponse = {
        ...quoteData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        status: 'pending'
      };

      setQuotes(prev => [newQuote, ...prev]);
      
      // Update request response count
      setRequests(prev => prev.map(req => 
        req.id === quoteData.requestId 
          ? { ...req, responses: req.responses + 1 }
          : req
      ));

      return { success: true, data: newQuote };
    } catch (error) {
      console.error('Error sending quote:', error);
      return { success: false, error };
    } finally {
      setLoading(false);
    }
  };

  const getQuotesForRequest = (requestId: string) => {
    return quotes.filter(quote => quote.requestId === requestId);
  };

  const getUserRequests = (userId: string) => {
    return requests.filter(request => request.postedById === userId);
  };

  const getProviderQuotes = (providerId: string) => {
    return quotes.filter(quote => quote.providerId === providerId);
  };

  const updateRequestStatus = (requestId: string, status: ServiceRequest['status']) => {
    setRequests(prev => prev.map(req => 
      req.id === requestId ? { ...req, status } : req
    ));
  };

  const deleteRequest = (requestId: string) => {
    setRequests(prev => prev.filter(req => req.id !== requestId));
    setQuotes(prev => prev.filter(quote => quote.requestId !== requestId));
  };

  return {
    requests,
    quotes,
    loading,
    createRequest,
    sendQuote,
    getQuotesForRequest,
    getUserRequests,
    getProviderQuotes,
    updateRequestStatus,
    deleteRequest
  };
}