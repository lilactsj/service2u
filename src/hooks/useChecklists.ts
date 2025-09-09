import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { TaskChecklist, ChecklistItem, TaskCompletion } from '../lib/supabase';

export function useChecklists(userId?: string, bookingId?: string) {
  const [checklists, setChecklists] = useState<TaskChecklist[]>([]);
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [completions, setCompletions] = useState<TaskCompletion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      fetchChecklists();
      fetchItems();
      fetchCompletions();
    }
  }, [userId, bookingId]);

  const fetchChecklists = async () => {
    if (!userId) return;

    try {
      let query = supabase
        .from('task_checklists')
        .select('*')
        .order('created_at', { ascending: false });

      if (bookingId) {
        query = query.eq('booking_id', bookingId);
      } else {
        query = query.eq('client_id', userId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setChecklists(data || []);
    } catch (error) {
      console.error('Error fetching checklists:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchItems = async () => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from('checklist_items')
        .select(`
          *,
          checklist:task_checklists(*)
        `)
        .order('order_index', { ascending: true });

      if (error) throw error;
      setItems(data || []);
    } catch (error) {
      console.error('Error fetching checklist items:', error);
    }
  };

  const fetchCompletions = async () => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from('task_completions')
        .select(`
          *,
          item:checklist_items(*),
          completed_by_profile:profiles!completed_by(*)
        `)
        .order('completed_at', { ascending: false });

      if (error) throw error;
      setCompletions(data || []);
    } catch (error) {
      console.error('Error fetching task completions:', error);
    }
  };

  const createChecklist = async (checklistData: Partial<TaskChecklist>) => {
    try {
      const { data, error } = await supabase
        .from('task_checklists')
        .insert(checklistData)
        .select()
        .single();

      if (error) throw error;
      await fetchChecklists();
      return { data, error: null };
    } catch (error) {
      console.error('Error creating checklist:', error);
      return { data: null, error };
    }
  };

  const addChecklistItem = async (itemData: Partial<ChecklistItem>) => {
    try {
      const { data, error } = await supabase
        .from('checklist_items')
        .insert(itemData)
        .select()
        .single();

      if (error) throw error;
      await fetchItems();
      return { data, error: null };
    } catch (error) {
      console.error('Error adding checklist item:', error);
      return { data: null, error };
    }
  };

  const completeTask = async (itemId: string, completionData: Partial<TaskCompletion>) => {
    try {
      const { data, error } = await supabase
        .from('task_completions')
        .insert({
          ...completionData,
          checklist_item_id: itemId
        })
        .select()
        .single();

      if (error) throw error;
      await fetchCompletions();
      return { data, error: null };
    } catch (error) {
      console.error('Error completing task:', error);
      return { data: null, error };
    }
  };

  const uploadTaskPhoto = async (file: File, taskId: string) => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${taskId}-${Date.now()}.${fileExt}`;
      const filePath = `task-photos/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('task-photos')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('task-photos')
        .getPublicUrl(filePath);

      return { url: publicUrl, error: null };
    } catch (error) {
      console.error('Error uploading photo:', error);
      return { url: null, error };
    }
  };

  const getChecklistForBooking = (bookingId: string) => {
    return checklists.find(checklist => checklist.booking_id === bookingId);
  };

  const getItemsForChecklist = (checklistId: string) => {
    return items.filter(item => item.checklist_id === checklistId);
  };

  const getCompletionsForItem = (itemId: string) => {
    return completions.filter(completion => completion.checklist_item_id === itemId);
  };

  const getChecklistProgress = (checklistId: string) => {
    const checklistItems = getItemsForChecklist(checklistId);
    const completedItems = checklistItems.filter(item => 
      completions.some(completion => completion.checklist_item_id === item.id)
    );
    
    return {
      total: checklistItems.length,
      completed: completedItems.length,
      percentage: checklistItems.length > 0 ? (completedItems.length / checklistItems.length) * 100 : 0
    };
  };

  // Predefined cleaning tasks templates
  const getCleaningTaskTemplates = () => {
    return {
      'House Cleaning': [
        { name: 'Dust all surfaces', room: 'All Rooms', priority: 'medium', minutes: 20 },
        { name: 'Vacuum carpets and rugs', room: 'All Rooms', priority: 'high', minutes: 25 },
        { name: 'Mop hard floors', room: 'All Rooms', priority: 'high', minutes: 30 },
        { name: 'Clean windows', room: 'All Rooms', priority: 'low', minutes: 15 },
        { name: 'Wipe down light switches', room: 'All Rooms', priority: 'medium', minutes: 10 },
        { name: 'Remove cobwebs', room: 'All Rooms', priority: 'low', minutes: 15 },
        { name: 'Clean bathroom fixtures', room: 'Bathroom', priority: 'high', minutes: 20 },
        { name: 'Clean kitchen appliances', room: 'Kitchen', priority: 'high', minutes: 25 },
        { name: 'Make beds', room: 'Bedrooms', priority: 'medium', minutes: 10 },
        { name: 'Empty trash bins', room: 'All Rooms', priority: 'high', minutes: 5 }
      ],
      'Deep Cleaning': [
        { name: 'Clean inside oven', room: 'Kitchen', priority: 'high', minutes: 45 },
        { name: 'Clean inside refrigerator', room: 'Kitchen', priority: 'medium', minutes: 30 },
        { name: 'Scrub shower/bathtub', room: 'Bathroom', priority: 'high', minutes: 40 },
        { name: 'Clean baseboards', room: 'All Rooms', priority: 'medium', minutes: 35 },
        { name: 'Dust ceiling fans', room: 'All Rooms', priority: 'medium', minutes: 20 },
        { name: 'Clean light fixtures', room: 'All Rooms', priority: 'low', minutes: 25 },
        { name: 'Wipe down walls', room: 'All Rooms', priority: 'low', minutes: 40 },
        { name: 'Clean inside cabinets', room: 'Kitchen', priority: 'medium', minutes: 30 },
        { name: 'Organize closets', room: 'Bedrooms', priority: 'low', minutes: 45 }
      ]
    };
  };

  return {
    checklists,
    items,
    completions,
    loading,
    createChecklist,
    addChecklistItem,
    completeTask,
    uploadTaskPhoto,
    getChecklistForBooking,
    getItemsForChecklist,
    getCompletionsForItem,
    getChecklistProgress,
    getCleaningTaskTemplates,
    refetch: () => {
      fetchChecklists();
      fetchItems();
      fetchCompletions();
    }
  };
}