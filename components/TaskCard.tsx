import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTask } from '@/context/TaskContext';
import { Task } from '@/context/TaskContext';
import { Colors, Spacing, BorderRadius, TaskStatusColors } from '@/constants/Colors';

interface TaskCardProps {
  task: Task;
  onPress?: () => void;
  onEdit?: () => void;
}

export default function TaskCard({ task, onPress, onEdit }: TaskCardProps) {
  const { updateTask } = useTask();
  const [isCompleting, setIsCompleting] = useState(false);
  const [scaleAnim] = useState(new Animated.Value(1));

  const handleStatusToggle = async () => {
    if (isCompleting) return;

    setIsCompleting(true);
    
    // Animate the completion
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1.05,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    let newStatus: 'todo' | 'in_progress' | 'completed';
    
    if (task.status === 'todo') {
      newStatus = 'in_progress';
    } else if (task.status === 'in_progress') {
      newStatus = 'completed';
    } else {
      newStatus = 'todo';
    }

    const { error } = await updateTask(task.id, { status: newStatus });
    
    if (error) {
      Alert.alert('Error', 'Failed to update task status');
    }

    setIsCompleting(false);
  };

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

  const isCompleted = task.status === 'completed';

  return (
    <Animated.View style={[styles.container, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        style={styles.card}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text
              style={[
                styles.title,
                isCompleted && styles.completedTitle,
              ]}
              numberOfLines={2}
            >
              {task.title}
            </Text>
            <TouchableOpacity
              style={styles.statusButton}
              onPress={handleStatusToggle}
              disabled={isCompleting}
            >
              <View
                style={[
                  styles.statusIndicator,
                  { backgroundColor: getStatusColor() },
                ]}
              >
                {isCompleted && (
                  <Ionicons
                    name="checkmark"
                    size={16}
                    color={Colors.light.background}
                  />
                )}
              </View>
            </TouchableOpacity>
          </View>
          <Text style={styles.statusText}>{getStatusText()}</Text>
        </View>

        {task.description && (
          <Text
            style={[styles.description, isCompleted && styles.completedText]}
            numberOfLines={3}
          >
            {task.description}
          </Text>
        )}

        {task.image_url && (
          <Image
            source={{ uri: task.image_url }}
            style={styles.taskImage}
            resizeMode="cover"
          />
        )}

        <View style={styles.footer}>
          <Text style={styles.date}>
            {new Date(task.created_at).toLocaleDateString()}
          </Text>
          {onEdit && (
            <TouchableOpacity
              style={styles.editButton}
              onPress={onEdit}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons
                name="create-outline"
                size={20}
                color={Colors.dark.textSecondary}
              />
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  card: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    shadowColor: Colors.dark.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  titleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginRight: Spacing.sm,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.dark.text,
    flex: 1,
    lineHeight: 22,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
    color: Colors.dark.textSecondary,
  },
  statusButton: {
    marginLeft: Spacing.sm,
    marginTop: 2,
  },
  statusIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.dark.border,
  },
  statusText: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  description: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginBottom: Spacing.sm,
    lineHeight: 20,
  },
  completedText: {
    color: Colors.dark.textSecondary,
    opacity: 0.7,
  },
  taskImage: {
    width: '100%',
    height: 150,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  editButton: {
    padding: Spacing.xs,
  },
});