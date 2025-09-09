import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { ChatMessage } from '../lib/supabase';

export function useChat(currentUserId?: string, otherUserId?: string, bookingId?: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUserId && otherUserId) {
      fetchMessages();
      subscribeToMessages();
    }
  }, [currentUserId, otherUserId, bookingId]);

  const fetchMessages = async () => {
    if (!currentUserId || !otherUserId) return;

    try {
      let query = supabase
        .from('chat_messages')
        .select(`
          *,
          sender:profiles!sender_id(*),
          receiver:profiles!receiver_id(*)
        `)
        .or(`and(sender_id.eq.${currentUserId},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${currentUserId})`)
        .order('created_at', { ascending: true });

      if (bookingId) {
        query = query.eq('booking_id', bookingId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setMessages(data || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const subscribeToMessages = () => {
    if (!currentUserId || !otherUserId) return;

    const subscription = supabase
      .channel('chat_messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `or(and(sender_id.eq.${currentUserId},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${currentUserId}))`
        },
        (payload) => {
          setMessages(prev => [...prev, payload.new as ChatMessage]);
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  };

  const sendMessage = async (message: string, messageType: 'text' | 'image' | 'file' = 'text', fileUrl?: string) => {
    if (!currentUserId || !otherUserId || !message.trim()) return;

    try {
      // Get user languages for translation
      const { data: senderProfile } = await supabase
        .from('profiles')
        .select('preferred_language')
        .eq('id', currentUserId)
        .single();

      const { data: receiverProfile } = await supabase
        .from('profiles')
        .select('preferred_language')
        .eq('id', otherUserId)
        .single();

      const senderLang = senderProfile?.preferred_language || 'en';
      const receiverLang = receiverProfile?.preferred_language || 'en';

      // Translate message if languages are different
      let translatedMessage = message;
      if (senderLang !== receiverLang) {
        translatedMessage = await translateMessage(message, senderLang, receiverLang);
      }

      const messageData = {
        booking_id: bookingId,
        sender_id: currentUserId,
        receiver_id: otherUserId,
        original_message: message,
        translated_message: translatedMessage !== message ? translatedMessage : null,
        sender_language: senderLang,
        receiver_language: receiverLang,
        message_type: messageType,
        file_url: fileUrl
      };

      const { data, error } = await supabase
        .from('chat_messages')
        .insert(messageData)
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error sending message:', error);
      return { data: null, error };
    }
  };

  const markAsRead = async (messageId: string) => {
    try {
      const { error } = await supabase
        .from('chat_messages')
        .update({ read_at: new Date().toISOString() })
        .eq('id', messageId)
        .eq('receiver_id', currentUserId);

      if (error) throw error;
    } catch (error) {
      console.error('Error marking message as read:', error);
    }
  };

  const translateMessage = async (text: string, fromLang: string, toLang: string): Promise<string> => {
    // Simple translation service integration
    // In production, you would use Google Translate API, Azure Translator, etc.
    try {
      // Mock translation for demo - in real app, integrate with translation service
      if (fromLang === toLang) return text;
      
      // For demo purposes, just add a translation prefix
      return `[Translated from ${fromLang}] ${text}`;
    } catch (error) {
      console.error('Translation error:', error);
      return text; // Return original if translation fails
    }
  };

  const getUnreadCount = () => {
    return messages.filter(msg => 
      msg.receiver_id === currentUserId && !msg.read_at
    ).length;
  };

  return {
    messages,
    loading,
    sendMessage,
    markAsRead,
    getUnreadCount,
    refetch: fetchMessages
  };
}