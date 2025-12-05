import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import TaskCard from '@/components/TaskCard';
import { useTask } from '@/context/TaskContext';
import { useAuth } from '@/context/AuthContext';
import { Colors, Spacing, BorderRadius, TaskStatusColors } from '@/constants/Colors';

export default function TasksScreen() {
  const [activeTab, setActiveTab] = useState<'all' | 'todo' | 'in_progress' | 'completed'>('all');
  const { tasks, loading, refreshTasks } = useTask();
  const { profile } = useAuth();

  const handleRefresh = async () => {
    await refreshTasks();
  };

  const handleTaskPress = (taskId: string) => {
    router.push(`/task/${taskId}`);
  };

  const handleCreateTask = () => {
    router.push('/create');
  };

  const getFilteredTasks = () => {
    if (activeTab === 'all') {
      return tasks;
    }
    return tasks.filter(task => task.status === activeTab);
  };

  const getTabCount = (status: 'todo' | 'in_progress' | 'completed') => {
    return tasks.filter(task => task.status === status).length;
  };

  const tabs = [
    { key: 'all', label: 'All', count: tasks.length },
    { key: 'todo', label: 'To Do', count: getTabCount('todo') },
    { key: 'in_progress', label: 'In Progress', count: getTabCount('in_progress') },
    { key: 'completed', label: 'Completed', count: getTabCount('completed') },
  ];

  if (!profile?.team_id) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.noTeamContainer}>
          <Ionicons name="people-outline" size={64} color={Colors.dark.textSecondary} />
          <ThemedText type="subtitle" style={styles.noTeamTitle}>
            No Team Yet
          </ThemedText>
          <ThemedText style={styles.noTeamDescription}>
            You need to join or create a team to start managing tasks.
          </ThemedText>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title" style={styles.title}>
          Tasks
        </ThemedText>
        <TouchableOpacity
          style={styles.createButton}
          onPress={handleCreateTask}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="add" size={24} color={Colors.dark.textLight} />
        </TouchableOpacity>
      </View>

      <View style={styles.tabsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContent}
        >
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.tab,
                activeTab === tab.key && styles.activeTab,
              ]}
              onPress={() => setActiveTab(tab.key as any)}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab.key && styles.activeTabText,
                ]}
              >
                {tab.label}
              </Text>
              {tab.count > 0 && (
                <View style={styles.countBadge}>
                  <Text style={styles.countText}>{tab.count}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        style={styles.tasksContainer}
        contentContainerStyle={styles.tasksContent}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={handleRefresh}
            tintColor={Colors.dark.accent}
            colors={[Colors.dark.accent]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {getFilteredTasks().length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="checkmark-circle-outline"
              size={64}
              color={Colors.dark.textSecondary}
            />
            <ThemedText type="subtitle" style={styles.emptyTitle}>
              No Tasks Found
            </ThemedText>
            <ThemedText style={styles.emptyDescription}>
              {activeTab === 'all'
                ? 'Start by creating your first task!'
                : `No ${activeTab.replace('_', ' ')} tasks yet.`}
            </ThemedText>
          </View>
        ) : (
          getFilteredTasks().map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onPress={() => handleTaskPress(task.id)}
            />
          ))
        )}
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
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  createButton: {
    backgroundColor: Colors.dark.accent,
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.dark.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 3.84,
    elevation: 5,
  },
  tabsContainer: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  tabsContent: {
    paddingHorizontal: Spacing.lg,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    marginRight: Spacing.sm,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: Colors.dark.accent,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.dark.textSecondary,
  },
  activeTabText: {
    color: Colors.dark.accent,
    fontWeight: '600',
  },
  countBadge: {
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: Spacing.xs,
    paddingHorizontal: 6,
  },
  countText: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.dark.textSecondary,
  },
  tasksContainer: {
    flex: 1,
  },
  tasksContent: {
    padding: Spacing.lg,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
  },
  emptyTitle: {
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  emptyDescription: {
    textAlign: 'center',
    color: Colors.dark.textSecondary,
  },
  noTeamContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  noTeamTitle: {
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  noTeamDescription: {
    textAlign: 'center',
    color: Colors.dark.textSecondary,
  },
});
