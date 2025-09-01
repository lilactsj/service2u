import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Booking } from '../lib/supabase';

export function useBookings(userId?: string) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      fetchBookings();
    }
  }, [userId]);

  const fetchBookings = async () => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          client:profiles!client_id(*),
          provider:service_providers!provider_id(*, profile:profiles(*))
        `)
        .or(`client_id.eq.${userId},provider_id.in.(select id from service_providers where user_id = '${userId}')`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBookings(data || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const createBooking = async (bookingData: Partial<Booking>) => {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .insert(bookingData)
        .select()
        .single();

      if (error) throw error;
      await fetchBookings();
      return { data, error: null };
    } catch (error) {
      console.error('Error creating booking:', error);
      return { data: null, error };
    }
  };

  const updateBooking = async (bookingId: string, updates: Partial<Booking>) => {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', bookingId)
        .select()
        .single();

      if (error) throw error;
      await fetchBookings();
      return { data, error: null };
    } catch (error) {
      console.error('Error updating booking:', error);
      return { data: null, error };
    }
  };

  return {
    bookings,
    loading,
    createBooking,
    updateBooking,
    refetch: fetchBookings
  };
}