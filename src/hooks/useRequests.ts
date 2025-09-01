import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface ServiceRequest {
  id: string;
  title: string;
  category: string;
  subcategory?: string;
  description: string;
  budget: string;
  timeline: string;
  location: string;
  posted_by: string;
  posted_by_id: string;
  responses: number;
  status: 'active' | 'in-progress' | 'completed' | 'cancelled';
  urgency: 'low' | 'medium' | 'high';
  contact_method: 'platform' | 'phone' | 'email';
  phone?: string;
  email?: string;
  requirements?: string;
  created_at: string;
  updated_at: string;
}

export interface QuoteResponse {
  id: string;
  request_id: string;
  provider_id: string;
  provider_name: string;
  amount: number;
  message: string;
  timeline: string;
  availability: string;
  created_at: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export function useRequests() {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [quotes, setQuotes] = useState<QuoteResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
    fetchQuotes();
  }, []);

  const fetchRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('service_requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchQuotes = async () => {
    try {
      const { data, error } = await supabase
        .from('quote_responses')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setQuotes(data || []);
    } catch (error) {
      console.error('Error fetching quotes:', error);
    }
  };

  const createRequest = async (requestData: Omit<ServiceRequest, 'id' | 'responses' | 'created_at' | 'updated_at'>) => {
    setLoading(true);
    
    try {
      const { data, error } = await supabase
        .from('service_requests')
        .insert({
          ...requestData,
          responses: 0
        })
        .select()
        .single();

      if (error) throw error;
      
      // Refresh requests list
      await fetchRequests();
      
      return { success: true, data };
    } catch (error) {
      console.error('Error creating request:', error);
      return { success: false, error };
    } finally {
      setLoading(false);
    }
  };

  const sendQuote = async (quoteData: Omit<QuoteResponse, 'id' | 'created_at' | 'status'>) => {
    setLoading(true);
    
    try {
      const { data, error } = await supabase
        .from('quote_responses')
        .insert({
          ...quoteData,
          status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;

      // Update request response count
      const { error: updateError } = await supabase
        .from('service_requests')
        .update({ 
          responses: supabase.sql`responses + 1`
        })
        .eq('id', quoteData.request_id);

      if (updateError) throw updateError;

      // Refresh data
      await fetchRequests();
      await fetchQuotes();

      return { success: true, data };
    } catch (error) {
      console.error('Error sending quote:', error);
      return { success: false, error };
    } finally {
      setLoading(false);
    }
  };

  const getQuotesForRequest = (requestId: string) => {
    return quotes.filter(quote => quote.request_id === requestId);
  };

  const getUserRequests = (userId: string) => {
    return requests.filter(request => request.posted_by_id === userId);
  };

  const getProviderQuotes = (providerId: string) => {
    return quotes.filter(quote => quote.provider_id === providerId);
  };

  const updateRequestStatus = async (requestId: string, status: ServiceRequest['status']) => {
    try {
      const { error } = await supabase
        .from('service_requests')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', requestId);

      if (error) throw error;
      await fetchRequests();
    } catch (error) {
      console.error('Error updating request status:', error);
    }
  };

  const deleteRequest = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('service_requests')
        .delete()
        .eq('id', requestId);

      if (error) throw error;
      await fetchRequests();
      await fetchQuotes();
    } catch (error) {
      console.error('Error deleting request:', error);
    }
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
    deleteRequest,
    refetch: () => {
      fetchRequests();
      fetchQuotes();
    }
  };
}