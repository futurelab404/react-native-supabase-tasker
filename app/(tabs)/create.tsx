import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useTask } from '@/context/TaskContext';
import { useAuth } from '@/context/AuthContext';
import { useOffline } from '@/context/OfflineContext';
import { ImageService } from '@/services/imageService';
import { Colors, Spacing, BorderRadius } from '@/constants/Colors';

export default function CreateTaskScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const router = useRouter();
  const { createTask } = useTask();
  const { profile } = useAuth();
  const { isOnline } = useOffline();

  const handlePickImage = async () => {
    try {
      const result = await ImageService.pickImageFromGallery();
      
      if (!result.canceled && result.assets[0]) {
        setImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to pick image');
    }
  };

  const handleTakePhoto = async () => {
    try {
      const result = await ImageService.takePhoto();
      
      if (!result.canceled && result.assets[0]) {
        setImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to take photo');
    }
  };

  const handleRemoveImage = () => {
    setImage(null);
  };

  const handleCreateTask = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a task title');
      return;
    }

    if (!profile?.team_id) {
      Alert.alert('Error', 'You must be part of a team to create tasks');
      return;
    }

    setLoading(true);
    try {
      let imageUrl = null;

      // Upload image if selected and online
      if (image && isOnline) {
        setUploadingImage(true);
        try {
          const uploadResult = await ImageService.uploadImage(
            image,
            profile.id
          );
          
          if (uploadResult.error) {
            throw new Error(uploadResult.error);
          }
          
          imageUrl = uploadResult.url;
        } finally {
          setUploadingImage(false);
        }
      } else if (image && !isOnline) {
        // Store local URI when offline
        imageUrl = image;
      }

      const { error } = await createTask({
        title: title.trim(),
        description: description.trim() || null,
        status: 'todo',
        created_by: profile.id,
        team_id: profile.team_id,
        image_url: imageUrl,
        assigned_to: null,
      });

      if (error) {
        Alert.alert('Error', 'Failed to create task');
      } else {
        Alert.alert('Success', 'Task created successfully');
        router.back();
      }
    } catch (error) {
      console.error('Error creating task:', error);
      Alert.alert('Error', error instanceof Error ? error.message : 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ThemedView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.back()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="close" size={24} color={Colors.dark.text} />
          </TouchableOpacity>
          <ThemedText type="subtitle">Create Task</ThemedText>
          <TouchableOpacity
            style={[styles.createButton, loading && styles.buttonDisabled]}
            onPress={handleCreateTask}
            disabled={loading}
          >
            <ThemedText style={styles.createButtonText}>
              {loading ? 'Creating...' : 'Create'}
            </ThemedText>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>Title *</ThemedText>
            <TextInput
              style={styles.input}
              placeholder="Enter task title"
              placeholderTextColor={Colors.dark.textSecondary}
              value={title}
              onChangeText={setTitle}
              multiline
              maxLength={100}
            />
            <Text style={styles.charCount}>{title.length}/100</Text>
            {uploadingImage && (
              <View style={styles.uploadingContainer}>
                <Text style={styles.uploadingText}>Uploading image...</Text>
              </View>
            )}
          </View>

          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>Description</ThemedText>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Enter task description (optional)"
              placeholderTextColor={Colors.dark.textSecondary}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              maxLength={500}
            />
            <Text style={styles.charCount}>{description.length}/500</Text>
          </View>

          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>Image</ThemedText>
            {image ? (
              <View style={styles.imageContainer}>
                <Image source={{ uri: image }} style={styles.image} />
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={handleRemoveImage}
                >
                  <Ionicons name="close-circle" size={24} color={Colors.dark.error} />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.imageButtonsContainer}>
                <TouchableOpacity
                  style={styles.imageButton}
                  onPress={handlePickImage}
                >
                  <Ionicons name="image" size={24} color={Colors.dark.accent} />
                  <Text style={styles.imageButtonText}>Choose from Gallery</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.imageButton}
                  onPress={handleTakePhoto}
                >
                  <Ionicons name="camera" size={24} color={Colors.dark.accent} />
                  <Text style={styles.imageButtonText}>Take Photo</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </ScrollView>
      </ThemedView>
    </KeyboardAvoidingView>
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
  cancelButton: {
    padding: Spacing.xs,
  },
  createButton: {
    backgroundColor: Colors.dark.accent,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  createButtonText: {
    color: Colors.dark.textLight,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.lg,
  },
  inputGroup: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: Spacing.sm,
    color: Colors.dark.text,
  },
  input: {
    backgroundColor: Colors.dark.cardBackground,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: 16,
    color: Colors.dark.text,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
    textAlign: 'right',
    marginTop: Spacing.xs,
  },
  imageContainer: {
    position: 'relative',
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: BorderRadius.md,
  },
  removeImageButton: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: Colors.dark.background,
    borderRadius: 12,
  },
  imageButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  imageButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.dark.cardBackground,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    marginHorizontal: Spacing.xs,
  },
  imageButtonText: {
    marginLeft: Spacing.sm,
    color: Colors.dark.accent,
    fontWeight: '500',
  },
  uploadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.sm,
  },
  uploadingText: {
    color: Colors.dark.accent,
    fontSize: 14,
    fontStyle: 'italic',
  },
});