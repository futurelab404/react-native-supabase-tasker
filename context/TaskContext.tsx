import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { RealtimeChannel } from '@supabase/supabase-js';
import { supabase, Database } from '@/config/supabase';
import { useAuth } from './AuthContext';
import { useOffline } from './OfflineContext';
import { NotificationService } from '@/services/notificationService';

// Types
export type Task = Database['public']['Tables']['tasks']['Row'];
export type TaskInsert = Database['public']['Tables']['tasks']['Insert'];
export type TaskUpdate = Database['public']['Tables']['tasks']['Update'];

interface TaskContextType {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  createTask: (task: TaskInsert) => Promise<{ error: any }>;
  updateTask: (id: string, updates: TaskUpdate) => Promise<{ error: any }>;
  deleteTask: (id: string) => Promise<{ error: any }>;
  refreshTasks: () => Promise<void>;
  getTasksByStatus: (status: 'todo' | 'in_progress' | 'completed') => Task[];
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

interface TaskProviderProps {
  children: ReactNode;
}

export function TaskProvider({ children }: TaskProviderProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { profile, team } = useAuth();
  const { isOnline, addOfflineAction, offlineTasks } = useOffline();
  const [channel, setChannel] = useState<RealtimeChannel | null>(null);

  // Fetch tasks from Supabase
  const fetchTasks = async () => {
    if (!profile?.team_id) {
      setTasks([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('team_id', profile.team_id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching tasks:', error);
        setError(error.message);
      } else {
        setTasks(data || []);
        setError(null);
      }
    } catch (err) {
      console.error('Unexpected error fetching tasks:', err);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  // Create a new task
  const createTask = async (task: TaskInsert) => {
    if (!isOnline) {
      // Add to offline queue
      await addOfflineAction({
        type: 'create',
        tableName: 'tasks',
        data: task,
      });
      return { error: null };
    }

    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert(task)
        .select()
        .single();

      if (error) {
        return { error };
      }

      // Update local state
      if (data) {
        setTasks(prev => [data, ...prev]);
        
        // Send notification to assigned user if different from creator
        if (task.assigned_to && task.assigned_to !== profile?.id) {
          await NotificationService.sendTaskAssignedNotification(
            data.title,
            profile?.full_name || 'Unknown',
            data.id
          );
        }
      }

      return { error: null };
    } catch (err) {
      return { error: err };
    }
  };

  // Update an existing task
  const updateTask = async (id: string, updates: TaskUpdate) => {
    if (!isOnline) {
      // Add to offline queue
      await addOfflineAction({
        type: 'update',
        tableName: 'tasks',
        data: { id, ...updates },
      });
      
      // Update local state optimistically
      setTasks(prev => prev.map(task =>
        task.id === id ? { ...task, ...updates } : task
      ));
      
      return { error: null };
    }

    try {
      const { data, error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        return { error };
      }

      // Update local state
      if (data) {
        setTasks(prev => prev.map(task => task.id === id ? data : task));
        
        // Send notification to assigned user if different from creator
        if (task.assigned_to && task.assigned_to !== profile?.id) {
          await NotificationService.sendTaskUpdatedNotification(
            task.title,
            profile?.full_name || 'Unknown',
            task.id
          );
        }
      }

      return { error: null };
    } catch (err) {
      return { error: err };
    }
  };

  // Delete a task
  const deleteTask = async (id: string) => {
    if (!isOnline) {
      // Add to offline queue
      await addOfflineAction({
        type: 'delete',
        tableName: 'tasks',
        data: { id },
      });
      
      // Update local state optimistically
      setTasks(prev => prev.filter(task => task.id !== id));
      
      return { error: null };
    }

    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);

      if (error) {
        return { error };
      }

      // Update local state
      setTasks(prev => prev.filter(task => task.id !== id));

      return { error: null };
    } catch (err) {
      return { error: err };
    }
  };

  // Refresh tasks
  const refreshTasks = async () => {
    setLoading(true);
    await fetchTasks();
  };

  // Get tasks by status
  const getTasksByStatus = (status: 'todo' | 'in_progress' | 'completed') => {
    const allTasks = [...tasks, ...offlineTasks];
    return allTasks.filter(task => task.status === status);
  };

  // Set up real-time subscription
  useEffect(() => {
    if (!profile?.team_id) {
      return;
    }

    // Clean up existing subscription
    if (channel) {
      supabase.removeChannel(channel);
    }

    // Create new subscription
    const newChannel = supabase
      .channel(`tasks:${profile.team_id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
          filter: `team_id=eq.${profile.team_id}`,
        },
        (payload) => {
          console.log('Real-time task change:', payload);
          
          switch (payload.eventType) {
            case 'INSERT':
              setTasks(prev => [payload.new as Task, ...prev]);
              break;
            case 'UPDATE':
              setTasks(prev => prev.map(task => 
                task.id === payload.new.id ? payload.new as Task : task
              ));
              break;
            case 'DELETE':
              setTasks(prev => prev.filter(task => task.id !== payload.old.id));
              break;
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('Subscribed to task changes');
        } else if (status === 'CHANNEL_ERROR') {
          console.error('Error subscribing to task changes');
        }
      });

    setChannel(newChannel);

    return () => {
      if (newChannel) {
        supabase.removeChannel(newChannel);
      }
    };
  }, [profile?.team_id]);

  // Initial fetch
  useEffect(() => {
    fetchTasks();
  }, [profile?.team_id]);

  const value: TaskContextType = {
    tasks,
    loading,
    error,
    createTask,
    updateTask,
    deleteTask,
    refreshTasks,
    getTasksByStatus,
  };

  return (
    <TaskContext.Provider value={value}>
      {children}
    </TaskContext.Provider>
  );
}

// Custom hook to use task context
export function useTask() {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error('useTask must be used within a TaskProvider');
  }
  return context;
}