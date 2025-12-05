import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { Task, TaskInsert, TaskUpdate } from './TaskContext';
import { supabase } from '@/config/supabase';

interface OfflineAction {
  id: string;
  type: 'create' | 'update' | 'delete';
  tableName: 'tasks';
  data: any;
  timestamp: number;
  synced: boolean;
}

interface OfflineContextType {
  isOnline: boolean;
  pendingActions: OfflineAction[];
  offlineTasks: Task[];
  syncData: () => Promise<void>;
  addOfflineAction: (action: Omit<OfflineAction, 'id' | 'timestamp' | 'synced'>) => Promise<void>;
  clearPendingActions: () => Promise<void>;
}

const OfflineContext = createContext<OfflineContextType | undefined>(undefined);

const OFFLINE_ACTIONS_KEY = 'offline_actions';
const OFFLINE_TASKS_KEY = 'offline_tasks';

interface OfflineProviderProps {
  children: ReactNode;
}

export function OfflineProvider({ children }: OfflineProviderProps) {
  const [isOnline, setIsOnline] = useState(true);
  const [pendingActions, setPendingActions] = useState<OfflineAction[]>([]);
  const [offlineTasks, setOfflineTasks] = useState<Task[]>([]);

  // Initialize network listener
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const isConnected = state.isConnected && state.isInternetReachable;
      setIsOnline(isConnected ?? false);
      
      // When coming back online, try to sync
      if (isConnected) {
        syncData();
      }
    });

    // Load stored offline data
    loadOfflineData();

    return () => unsubscribe();
  }, []);

  // Load offline data from storage
  const loadOfflineData = async () => {
    try {
      const [actionsData, tasksData] = await Promise.all([
        AsyncStorage.getItem(OFFLINE_ACTIONS_KEY),
        AsyncStorage.getItem(OFFLINE_TASKS_KEY),
      ]);

      const actions = actionsData ? JSON.parse(actionsData) : [];
      const tasks = tasksData ? JSON.parse(tasksData) : [];

      setPendingActions(actions);
      setOfflineTasks(tasks);
    } catch (error) {
      console.error('Error loading offline data:', error);
    }
  };

  // Save offline actions to storage
  const saveOfflineActions = async (actions: OfflineAction[]) => {
    try {
      await AsyncStorage.setItem(OFFLINE_ACTIONS_KEY, JSON.stringify(actions));
      setPendingActions(actions);
    } catch (error) {
      console.error('Error saving offline actions:', error);
    }
  };

  // Save offline tasks to storage
  const saveOfflineTasks = async (tasks: Task[]) => {
    try {
      await AsyncStorage.setItem(OFFLINE_TASKS_KEY, JSON.stringify(tasks));
      setOfflineTasks(tasks);
    } catch (error) {
      console.error('Error saving offline tasks:', error);
    }
  };

  // Add offline action
  const addOfflineAction = async (action: Omit<OfflineAction, 'id' | 'timestamp' | 'synced'>) => {
    const newAction: OfflineAction = {
      ...action,
      id: `${Date.now()}-${Math.random()}`,
      timestamp: Date.now(),
      synced: false,
    };

    const updatedActions = [...pendingActions, newAction];
    await saveOfflineActions(updatedActions);

    // If it's a create action, add to offline tasks
    if (action.type === 'create' && action.tableName === 'tasks') {
      const tempTask: Task = {
        ...action.data,
        id: newAction.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      await saveOfflineTasks([...offlineTasks, tempTask]);
    }
  };

  // Sync pending actions with server
  const syncData = async () => {
    if (!isOnline || pendingActions.length === 0) {
      return;
    }

    console.log(`Syncing ${pendingActions.length} pending actions...`);

    const failedActions: OfflineAction[] = [];
    const syncedTaskIds: string[] = [];

    for (const action of pendingActions) {
      try {
        let result;

        switch (action.type) {
          case 'create':
            result = await supabase
              .from(action.tableName)
              .insert(action.data)
              .select()
              .single();
            break;
          case 'update':
            result = await supabase
              .from(action.tableName)
              .update(action.data)
              .eq('id', action.data.id)
              .select()
              .single();
            break;
          case 'delete':
            result = await supabase
              .from(action.tableName)
              .delete()
              .eq('id', action.data.id);
            break;
          default:
            throw new Error(`Unknown action type: ${action.type}`);
        }

        if (result.error) {
          throw result.error;
        }

        // Track successfully synced task IDs
        if (action.type === 'create' && result.data) {
          syncedTaskIds.push(action.id);
        }
      } catch (error) {
        console.error(`Failed to sync action ${action.id}:`, error);
        failedActions.push(action);
      }
    }

    // Update pending actions
    await saveOfflineActions(failedActions);

    // Remove synced offline tasks
    if (syncedTaskIds.length > 0) {
      const remainingTasks = offlineTasks.filter(
        task => !syncedTaskIds.includes(task.id)
      );
      await saveOfflineTasks(remainingTasks);
    }

    if (failedActions.length === 0) {
      console.log('All pending actions synced successfully');
    } else {
      console.log(`${failedActions.length} actions failed to sync`);
    }
  };

  // Clear all pending actions
  const clearPendingActions = async () => {
    try {
      await AsyncStorage.removeItem(OFFLINE_ACTIONS_KEY);
      await AsyncStorage.removeItem(OFFLINE_TASKS_KEY);
      setPendingActions([]);
      setOfflineTasks([]);
    } catch (error) {
      console.error('Error clearing pending actions:', error);
    }
  };

  const value: OfflineContextType = {
    isOnline,
    pendingActions,
    offlineTasks,
    syncData,
    addOfflineAction,
    clearPendingActions,
  };

  return (
    <OfflineContext.Provider value={value}>
      {children}
    </OfflineContext.Provider>
  );
}

// Custom hook to use offline context
export function useOffline() {
  const context = useContext(OfflineContext);
  if (context === undefined) {
    throw new Error('useOffline must be used within an OfflineProvider');
  }
  return context;
}