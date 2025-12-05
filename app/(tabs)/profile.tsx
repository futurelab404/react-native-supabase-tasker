import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useAuth } from '@/context/AuthContext';
import { Colors, Spacing, BorderRadius } from '@/constants/Colors';

export default function ProfileScreen() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user, profile, signOut, updateProfile } = useAuth();

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
          },
        },
      ]
    );
  };

  const handleTeamManagement = () => {
    router.push('/team');
  };

  const menuItems = [
    {
      icon: 'people-outline',
      title: 'Team Management',
      subtitle: profile?.team_id ? 'Manage your team' : 'Join or create a team',
      onPress: handleTeamManagement,
    },
    {
      icon: 'notifications-outline',
      title: 'Notifications',
      subtitle: 'Configure notification settings',
      onPress: () => Alert.alert('Coming Soon', 'Notification settings will be available soon'),
    },
    {
      icon: 'help-circle-outline',
      title: 'Help & Support',
      subtitle: 'Get help with FieldFlow',
      onPress: () => Alert.alert('Help', 'Contact support@fieldflow.app for assistance'),
    },
    {
      icon: 'information-circle-outline',
      title: 'About',
      subtitle: 'FieldFlow v1.0.0',
      onPress: () => Alert.alert('About', 'FieldFlow - Mobile Task Management for Teams\n\nVersion 1.0.0'),
    },
  ];

  if (!user || !profile) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ThemedText>Loading profile...</ThemedText>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            {profile.avatar_url ? (
              <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={40} color={Colors.dark.textSecondary} />
              </View>
            )}
          </View>
          <View style={styles.userInfo}>
            <ThemedText type="title" style={styles.userName}>
              {profile.full_name || user.email}
            </ThemedText>
            <ThemedText style={styles.userEmail}>{user.email}</ThemedText>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>
                {profile.role === 'admin' ? 'Admin' : 'Member'}
              </Text>
            </View>
          </View>
        </View>

        {profile.team_id && (
          <View style={styles.teamInfo}>
            <View style={styles.teamHeader}>
              <Ionicons name="people" size={20} color={Colors.dark.accent} />
              <ThemedText style={styles.teamTitle}>Team Member</ThemedText>
            </View>
            <ThemedText style={styles.teamDescription}>
              You are part of a team and can collaborate on tasks
            </ThemedText>
          </View>
        )}

        <View style={styles.menuSection}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              onPress={item.onPress}
              activeOpacity={0.7}
            >
              <View style={styles.menuItemLeft}>
                <Ionicons
                  name={item.icon as any}
                  size={24}
                  color={Colors.dark.textSecondary}
                  style={styles.menuIcon}
                />
                <View style={styles.menuItemContent}>
                  <ThemedText style={styles.menuItemTitle}>{item.title}</ThemedText>
                  <ThemedText style={styles.menuItemSubtitle}>{item.subtitle}</ThemedText>
                </View>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={Colors.dark.textSecondary}
              />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.signOutButton}
          onPress={handleSignOut}
          activeOpacity={0.7}
        >
          <Ionicons name="log-out-outline" size={24} color={Colors.dark.error} />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    padding: Spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  avatarContainer: {
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.dark.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  userInfo: {
    alignItems: 'center',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: Spacing.xs,
  },
  userEmail: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
    marginBottom: Spacing.md,
  },
  roleBadge: {
    backgroundColor: Colors.dark.accent,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
  },
  roleText: {
    color: Colors.dark.textLight,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  teamInfo: {
    margin: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: Colors.dark.cardBackground,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  teamHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  teamTitle: {
    marginLeft: Spacing.sm,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.dark.accent,
  },
  teamDescription: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginLeft: Spacing.xl + 4,
  },
  menuSection: {
    marginTop: Spacing.lg,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIcon: {
    marginRight: Spacing.md,
  },
  menuItemContent: {
    flex: 1,
  },
  menuItemTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: Spacing.xs / 2,
  },
  menuItemSubtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    margin: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.dark.error,
  },
  signOutText: {
    marginLeft: Spacing.sm,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.dark.error,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});