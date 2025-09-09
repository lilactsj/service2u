import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { UserConnection } from '../lib/supabase';

export function useConnections(userId?: string) {
  const [connections, setConnections] = useState<UserConnection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      fetchConnections();
    }
  }, [userId]);

  const fetchConnections = async () => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from('user_connections')
        .select(`
          *,
          requester:profiles!requester_id(*),
          addressee:profiles!addressee_id(*)
        `)
        .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setConnections(data || []);
    } catch (error) {
      console.error('Error fetching connections:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendConnectionRequest = async (addresseeId: string, connectionType: 'friend' | 'favorite_provider' | 'regular_client' = 'friend') => {
    if (!userId) return { data: null, error: 'User not authenticated' };

    try {
      const { data, error } = await supabase
        .from('user_connections')
        .insert({
          requester_id: userId,
          addressee_id: addresseeId,
          connection_type: connectionType,
          status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;
      await fetchConnections();
      return { data, error: null };
    } catch (error) {
      console.error('Error sending connection request:', error);
      return { data: null, error };
    }
  };

  const respondToConnection = async (connectionId: string, response: 'accepted' | 'declined') => {
    try {
      const { data, error } = await supabase
        .from('user_connections')
        .update({ 
          status: response,
          updated_at: new Date().toISOString()
        })
        .eq('id', connectionId)
        .select()
        .single();

      if (error) throw error;
      await fetchConnections();
      return { data, error: null };
    } catch (error) {
      console.error('Error responding to connection:', error);
      return { data: null, error };
    }
  };

  const removeConnection = async (connectionId: string) => {
    try {
      const { error } = await supabase
        .from('user_connections')
        .delete()
        .eq('id', connectionId);

      if (error) throw error;
      await fetchConnections();
      return { error: null };
    } catch (error) {
      console.error('Error removing connection:', error);
      return { error };
    }
  };

  const blockUser = async (connectionId: string) => {
    try {
      const { data, error } = await supabase
        .from('user_connections')
        .update({ 
          status: 'blocked',
          updated_at: new Date().toISOString()
        })
        .eq('id', connectionId)
        .select()
        .single();

      if (error) throw error;
      await fetchConnections();
      return { data, error: null };
    } catch (error) {
      console.error('Error blocking user:', error);
      return { data: null, error };
    }
  };

  const getConnectionStatus = (otherUserId: string) => {
    const connection = connections.find(conn => 
      (conn.requester_id === userId && conn.addressee_id === otherUserId) ||
      (conn.requester_id === otherUserId && conn.addressee_id === userId)
    );
    return connection?.status || 'none';
  };

  const getAcceptedConnections = () => {
    return connections.filter(conn => conn.status === 'accepted');
  };

  const getPendingRequests = () => {
    return connections.filter(conn => 
      conn.status === 'pending' && conn.addressee_id === userId
    );
  };

  const getSentRequests = () => {
    return connections.filter(conn => 
      conn.status === 'pending' && conn.requester_id === userId
    );
  };

  const getFavoriteProviders = () => {
    return connections.filter(conn => 
      conn.status === 'accepted' && 
      conn.connection_type === 'favorite_provider' &&
      ((conn.requester_id === userId) || (conn.addressee_id === userId))
    );
  };

  const getRegularClients = () => {
    return connections.filter(conn => 
      conn.status === 'accepted' && 
      conn.connection_type === 'regular_client' &&
      ((conn.requester_id === userId) || (conn.addressee_id === userId))
    );
  };

  return {
    connections,
    loading,
    sendConnectionRequest,
    respondToConnection,
    removeConnection,
    blockUser,
    getConnectionStatus,
    getAcceptedConnections,
    getPendingRequests,
    getSentRequests,
    getFavoriteProviders,
    getRegularClients,
    refetch: fetchConnections
  };
}