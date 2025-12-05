import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Image,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useTask } from '@/context/TaskContext';
import { useAuth } from '@/context/AuthContext';
import { Colors, Spacing, BorderRadius, TaskStatusColors } from '@/constants/Colors';
import { Task } from '@/context/TaskContext';

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { tasks, updateTask, deleteTask } = useTask();
  const { profile } = useAuth();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  useEffect(() => {
    const foundTask = tasks.find(t => t.id === id);
    if (foundTask) {
      setTask(foundTask);
      setEditTitle(foundTask.title);
      setEditDescription(foundTask.description || '');
    }
  }, [id, tasks]);

  if (!task) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={Colors.dark.error} />
          <ThemedText type="subtitle" style={styles.errorTitle}>
            Task Not Found
          </ThemedText>
          <ThemedText style={styles.errorDescription}>
            The task you're looking for doesn't exist or you don't have permission to view it.
          </ThemedText>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </ThemedView>
    );
  }

  const handleStatusChange = async (newStatus: 'todo' | 'in_progress' | 'completed') => {
    setLoading(true);
    const { error } = await updateTask(task.id, { status: newStatus });
    
    if (error) {
      Alert.alert('Error', 'Failed to update task status');
    } else {
      setTask({ ...task, status: newStatus });
    }
    
    setLoading(false);
  };

  const handleEdit = () => {
    if (isEditing) {
      handleSave();
    } else {
      setIsEditing(true);
    }
  };

  const handleSave = async () => {
    if (!editTitle.trim()) {
      Alert.alert('Error', 'Task title cannot be empty');
      return;
    }

    setLoading(true);
    const { error } = await updateTask(task.id, {
      title: editTitle.trim(),
      description: editDescription.trim() || null,
    });
    
    if (error) {
      Alert.alert('Error', 'Failed to update task');
    } else {
      setTask({
        ...task,
        title: editTitle.trim(),
        description: editDescription.trim() || null,
      });
      setIsEditing(false);
    }
    
    setLoading(false);
  };

  const handleCancelEdit = () => {
    setEditTitle(task.title);
    setEditDescription(task.description || '');
    setIsEditing(false);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            const { error } = await deleteTask(task.id);
            
            if (error) {
              Alert.alert('Error', 'Failed to delete task');
            } else {
              router.back();
            }
            
            setLoading(false);
          },
        },
      ]
    );
  };

  const canEdit = profile?.id === task.created_by || profile?.role === 'admin';
  const canDelete = profile?.id === task.created_by || profile?.role === 'admin';

  const getStatusColor = () => {
    switch (task.status) {
      case 'todo':
        return TaskStatusColors.todo;
      case 'in_progress':
        return TaskStatusColors.in_progress;
      case 'completed':
        return TaskStatusColors.completed;
      default:
        return TaskStatusColors.todo;
    }
  };

  const getStatusText = () => {
    switch (task.status) {
      case 'todo':
        return 'To Do';
      case 'in_progress':
        return 'In Progress';
      case 'completed':
        return 'Completed';
      default:
        return 'To Do';
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.dark.text} />
        </TouchableOpacity>
        
        <View style={styles.headerActions}>
          {canEdit && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleEdit}
              disabled={loading}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons
                name={isEditing ? "checkmark" : "create-outline"}
                size={24}
                color={Colors.dark.accent}
              />
            </TouchableOpacity>
          )}
          
          {canDelete && !isEditing && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleDelete}
              disabled={loading}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="trash-outline" size={24} color={Colors.dark.error} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statusContainer}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor() }]}>
            <Text style={styles.statusText}>{getStatusText()}</Text>
          </View>
        </View>

        {isEditing ? (
          <View style={styles.editContainer}>
            <TextInput
              style={styles.titleInput}
              value={editTitle}
              onChangeText={setEditTitle}
              placeholder="Task title"
              placeholderTextColor={Colors.dark.textSecondary}
              multiline
            />
            <TextInput
              style={styles.descriptionInput}
              value={editDescription}
              onChangeText={setEditDescription}
              placeholder="Task description"
              placeholderTextColor={Colors.dark.textSecondary}
              multiline
              numberOfLines={4}
            />
            <View style={styles.editActions}>
              <TouchableOpacity
                style={[styles.editButton, styles.cancelButton]}
                onPress={handleCancelEdit}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.editButton, styles.saveButton]}
                onPress={handleSave}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.taskInfo}>
            <ThemedText type="title" style={styles.title}>
              {task.title}
            </ThemedText>
            
            {task.description && (
              <View style={styles.descriptionContainer}>
                <ThemedText style={styles.description}>
                  {task.description}
                </ThemedText>
              </View>
            )}
          </View>
        )}

        {task.image_url && (
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: task.image_url }}
              style={styles.taskImage}
              resizeMode="cover"
            />
          </View>
        )}

        <View style={styles.statusActions}>
          <ThemedText style={styles.statusActionsTitle}>Update Status:</ThemedText>
          <View style={styles.statusButtons}>
            <TouchableOpacity
              style={[
                styles.statusButton,
                task.status === 'todo' && styles.activeStatusButton,
              ]}
              onPress={() => handleStatusChange('todo')}
              disabled={loading}
            >
              <Text style={[
                styles.statusButtonText,
                task.status === 'todo' && styles.activeStatusButtonText,
              ]}>
                To Do
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.statusButton,
                task.status === 'in_progress' && styles.activeStatusButton,
              ]}
              onPress={() => handleStatusChange('in_progress')}
              disabled={loading}
            >
              <Text style={[
                styles.statusButtonText,
                task.status === 'in_progress' && styles.activeStatusButtonText,
              ]}>
                In Progress
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.statusButton,
                task.status === 'completed' && styles.activeStatusButton,
              ]}
              onPress={() => handleStatusChange('completed')}
              disabled={loading}
            >
              <Text style={[
                styles.statusButtonText,
                task.status === 'completed' && styles.activeStatusButtonText,
              ]}>
                Completed
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.metaInfo}>
          <View style={styles.metaItem}>
            <ThemedText style={styles.metaLabel}>Created:</ThemedText>
            <ThemedText style={styles.metaValue}>
              {new Date(task.created_at).toLocaleDateString()}
            </ThemedText>
          </View>
          
          {task.completed_at && (
            <View style={styles.metaItem}>
              <ThemedText style={styles.metaLabel}>Completed:</ThemedText>
              <ThemedText style={styles.metaValue}>
                {new Date(task.completed_at).toLocaleDateString()}
              </ThemedText>
            </View>
          )}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  backButton: {
    padding: Spacing.xs,
  },
  headerActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: Spacing.xs,
    marginLeft: Spacing.sm,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.lg,
  },
  statusContainer: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  statusBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.round,
  },
  statusText: {
    color: Colors.light.background,
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  taskInfo: {
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: Spacing.md,
  },
  descriptionContainer: {
    marginTop: Spacing.md,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: Colors.dark.textSecondary,
  },
  editContainer: {
    marginBottom: Spacing.lg,
  },
  titleInput: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.dark.text,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.md,
  },
  descriptionInput: {
    fontSize: 16,
    color: Colors.dark.text,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  editActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: Spacing.md,
  },
  editButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginLeft: Spacing.sm,
  },
  cancelButton: {
    backgroundColor: Colors.dark.cardBackground,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  saveButton: {
    backgroundColor: Colors.dark.accent,
  },
  cancelButtonText: {
    color: Colors.dark.text,
    fontWeight: '600',
  },
  saveButtonText: {
    color: Colors.dark.textLight,
    fontWeight: '600',
  },
  imageContainer: {
    marginBottom: Spacing.lg,
  },
  taskImage: {
    width: '100%',
    height: 200,
    borderRadius: BorderRadius.md,
  },
  statusActions: {
    marginBottom: Spacing.lg,
  },
  statusActionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  statusButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.dark.cardBackground,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    marginHorizontal: Spacing.xs,
  },
  activeStatusButton: {
    backgroundColor: Colors.dark.accent,
    borderColor: Colors.dark.accent,
  },
  statusButtonText: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '500',
    color: Colors.dark.textSecondary,
  },
  activeStatusButtonText: {
    color: Colors.dark.textLight,
  },
  metaInfo: {
    marginTop: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.dark.border,
  },
  metaItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  metaLabel: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  metaValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  errorTitle: {
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  errorDescription: {
    textAlign: 'center',
    color: Colors.dark.textSecondary,
    marginBottom: Spacing.lg,
  },
  backButtonText: {
    color: Colors.dark.accent,
    fontSize: 16,
    fontWeight: '600',
  },
});