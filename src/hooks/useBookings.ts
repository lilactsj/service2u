import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Booking, TimeChangeRequest, ProviderAvailability } from '../lib/supabase';

export function useBookings(userId?: string) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [timeChangeRequests, setTimeChangeRequests] = useState<TimeChangeRequest[]>([]);
  const [availability, setAvailability] = useState<ProviderAvailability[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      fetchBookings();
      fetchTimeChangeRequests();
      fetchAvailability();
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
          provider:profiles!provider_id(*)
        `)
        .or(`client_id.eq.${userId},provider_id.eq.${userId}`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBookings(data || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTimeChangeRequests = async () => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from('time_change_requests')
        .select(`
          *,
          booking:bookings(*),
          requester:profiles!requested_by(*)
        `)
        .or(`requested_by.eq.${userId},booking_id.in.(select id from bookings where client_id = '${userId}' or provider_id = '${userId}')`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTimeChangeRequests(data || []);
    } catch (error) {
      console.error('Error fetching time change requests:', error);
    }
  };

  const fetchAvailability = async () => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from('provider_availability')
        .select('*')
        .eq('provider_id', userId)
        .gte('date', new Date().toISOString().split('T')[0])
        .order('date', { ascending: true })
        .order('start_time', { ascending: true });

      if (error) throw error;
      setAvailability(data || []);
    } catch (error) {
      console.error('Error fetching availability:', error);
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

  const requestTimeChange = async (requestData: Partial<TimeChangeRequest>) => {
    try {
      const { data, error } = await supabase
        .from('time_change_requests')
        .insert(requestData)
        .select()
        .single();

      if (error) throw error;
      await fetchTimeChangeRequests();
      return { data, error: null };
    } catch (error) {
      console.error('Error requesting time change:', error);
      return { data: null, error };
    }
  };

  const respondToTimeChange = async (requestId: string, response: 'approved' | 'declined', counterProposal?: { date: string; time: string; reason?: string }) => {
    try {
      const updateData: any = {
        status: counterProposal ? 'counter_proposed' : response,
        updated_at: new Date().toISOString()
      };

      if (counterProposal) {
        updateData.counter_proposal_date = counterProposal.date;
        updateData.counter_proposal_time = counterProposal.time;
        updateData.counter_proposal_reason = counterProposal.reason;
      }

      const { data, error } = await supabase
        .from('time_change_requests')
        .update(updateData)
        .eq('id', requestId)
        .select()
        .single();

      if (error) throw error;

      // If approved, update the booking
      if (response === 'approved') {
        const request = timeChangeRequests.find(r => r.id === requestId);
        if (request) {
          await updateBooking(request.booking_id, {
            booking_date: request.requested_date,
            booking_time: request.requested_time
          });
        }
      }

      await fetchTimeChangeRequests();
      return { data, error: null };
    } catch (error) {
      console.error('Error responding to time change:', error);
      return { data: null, error };
    }
  };

  const setAvailability = async (availabilityData: Partial<ProviderAvailability>[]) => {
    try {
      const { data, error } = await supabase
        .from('provider_availability')
        .upsert(availabilityData, { onConflict: 'provider_id,date,start_time' })
        .select();

      if (error) throw error;
      await fetchAvailability();
      return { data, error: null };
    } catch (error) {
      console.error('Error setting availability:', error);
      return { data: null, error };
    }
  };

  const getAvailableSlots = async (providerId: string, date: string) => {
    try {
      const { data, error } = await supabase
        .from('provider_availability')
        .select('*')
        .eq('provider_id', providerId)
        .eq('date', date)
        .eq('is_available', true)
        .is('booking_id', null)
        .order('start_time', { ascending: true });

      if (error) throw error;
      return { data: data || [], error: null };
    } catch (error) {
      console.error('Error fetching available slots:', error);
      return { data: [], error };
    }
  };

  return {
    bookings,
    timeChangeRequests,
    availability,
    loading,
    createBooking,
    updateBooking,
    requestTimeChange,
    respondToTimeChange,
    setAvailability,
    getAvailableSlots,
    refetch: () => {
      fetchBookings();
      fetchTimeChangeRequests();
      fetchAvailability();
    }
  };
}