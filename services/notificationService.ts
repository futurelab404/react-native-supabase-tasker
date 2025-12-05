import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { supabase } from '@/config/supabase';

export interface NotificationData {
  taskId: string;
  taskTitle: string;
  type: 'task_assigned' | 'task_updated' | 'task_completed';
  assignedBy: string;
}

export class NotificationService {
  private static isInitialized = false;

  /**
   * Initialize notification service
   */
  static async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      // Request permissions
      const { status } = await Notifications.requestPermissionsAsync();
      
      if (status !== 'granted') {
        console.warn('Notification permissions not granted');
        return;
      }

      // Set notification handler for Android
      if (Platform.OS === 'android') {
        Notifications.setNotificationChannelAsync('default', {
          name: 'FieldFlow',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'default',
          enableVibrate: true,
        });
      }

      // Get push token
      const token = await this.getPushToken();
      if (token) {
        await this.registerPushToken(token);
      }

      this.isInitialized = true;
      console.log('Notification service initialized');
    } catch (error) {
      console.error('Error initializing notifications:', error);
    }
  }

  /**
   * Get push notification token
   */
  static async getPushToken(): Promise<string | null> {
    try {
      if (Platform.OS === 'web') {
        return null; // Web doesn't support push notifications
      }

      const token = await Notifications.getExpoPushTokenAsync();
      return token?.data || null;
    } catch (error) {
      console.error('Error getting push token:', error);
      return null;
    }
  }

  /**
   * Register push token with Supabase
   */
  static async registerPushToken(token: string): Promise<void> {
    try {
      const { error } = await supabase.functions.invoke('register-push-token', {
        body: { token },
      });

      if (error) {
        console.error('Error registering push token:', error);
      } else {
        console.log('Push token registered successfully');
      }
    } catch (error) {
      console.error('Error in registerPushToken:', error);
    }
  }

  /**
   * Send a local notification
   */
  static async sendLocalNotification(
    title: string,
    body: string,
    data?: NotificationData
  ): Promise<void> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: data || {},
          sound: 'default',
        },
        trigger: null, // Show immediately
      });
    } catch (error) {
      console.error('Error sending local notification:', error);
    }
  }

  /**
   * Send task assignment notification
   */
  static async sendTaskAssignedNotification(
    taskTitle: string,
    assignedBy: string,
    taskId: string
  ): Promise<void> {
    await this.sendLocalNotification(
      'New Task Assigned',
      `You have been assigned a new task: ${taskTitle}`,
      {
        taskId,
        taskTitle,
        type: 'task_assigned',
        assignedBy,
      }
    );
  }

  /**
   * Send task update notification
   */
  static async sendTaskUpdatedNotification(
    taskTitle: string,
    updatedBy: string,
    taskId: string
  ): Promise<void> {
    await this.sendLocalNotification(
      'Task Updated',
      `Task "${taskTitle}" has been updated`,
      {
        taskId,
        taskTitle,
        type: 'task_updated',
        assignedBy: updatedBy,
      }
    );
  }

  /**
   * Send task completion notification
   */
  static async sendTaskCompletedNotification(
    taskTitle: string,
    completedBy: string,
    taskId: string
  ): Promise<void> {
    await this.sendLocalNotification(
      'Task Completed',
      `Task "${taskTitle}" has been marked as completed`,
      {
        taskId,
        taskTitle,
        type: 'task_completed',
        assignedBy: completedBy,
      }
    );
  }

  /**
   * Clear all notifications
   */
  static async clearAllNotifications(): Promise<void> {
    try {
      await Notifications.dismissAllNotificationsAsync();
    } catch (error) {
      console.error('Error clearing notifications:', error);
    }
  }

  /**
   * Get notification count
   */
  static async getNotificationCount(): Promise<number> {
    try {
      const notifications = await Notifications.getPresentedNotificationsAsync();
      return notifications.length;
    } catch (error) {
      console.error('Error getting notification count:', error);
      return 0;
    }
  }

  /**
   * Check if notifications are enabled
   */
  static async areNotificationsEnabled(): Promise<boolean> {
    try {
      const { status } = await Notifications.getPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error checking notification permissions:', error);
      return false;
    }
  }

  /**
   * Open notification settings
   */
  static async openNotificationSettings(): Promise<void> {
    try {
      if (Platform.OS === 'ios') {
        // Open app settings on iOS
        console.log('Opening iOS settings...');
      } else {
        // On Android, you might want to guide users to app settings
        console.log('Please enable notifications in app settings');
      }
    } catch (error) {
      console.error('Error opening notification settings:', error);
    }
  }
}