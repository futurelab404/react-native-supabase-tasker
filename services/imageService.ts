import * as ImagePicker from 'expo-image-picker';
import { supabase } from '@/config/supabase';

export interface ImageUploadResult {
  url: string;
  path: string;
  error?: string;
}

export class ImageService {
  /**
   * Pick an image from the device's gallery
   */
  static async pickImageFromGallery(): Promise<ImagePicker.ImagePickerResult> {
    try {
      // Request permission
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (!permissionResult.granted) {
        throw new Error('Permission to access camera roll is required');
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      return result;
    } catch (error) {
      console.error('Error picking image from gallery:', error);
      throw error;
    }
  }

  /**
   * Take a photo using the device's camera
   */
  static async takePhoto(): Promise<ImagePicker.ImagePickerResult> {
    try {
      // Request permission
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      
      if (!permissionResult.granted) {
        throw new Error('Permission to access camera is required');
      }

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      return result;
    } catch (error) {
      console.error('Error taking photo:', error);
      throw error;
    }
  }

  /**
   * Upload an image to Supabase Storage
   */
  static async uploadImage(
    imageUri: string,
    userId: string,
    taskId?: string
  ): Promise<ImageUploadResult> {
    try {
      if (!imageUri) {
        throw new Error('Image URI is required');
      }

      // Generate a unique filename
      const fileExt = imageUri.split('.').pop();
      const fileName = taskId 
        ? `${userId}/${taskId}/${Date.now()}.${fileExt}`
        : `${userId}/${Date.now()}.${fileExt}`;

      // Convert URI to blob for upload
      const response = await fetch(imageUri);
      const blob = await response.blob();
      const arrayBuffer = await blob.arrayBuffer();

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('task-images')
        .upload(fileName, arrayBuffer, {
          contentType: `image/${fileExt}`,
          cacheControl: '3600',
        });

      if (error) {
        console.error('Error uploading image:', error);
        return {
          url: '',
          path: '',
          error: error.message,
        };
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('task-images')
        .getPublicUrl(data.path);

      return {
        url: publicUrl,
        path: data.path,
      };
    } catch (error) {
      console.error('Error in uploadImage:', error);
      return {
        url: '',
        path: '',
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  /**
   * Delete an image from Supabase Storage
   */
  static async deleteImage(imagePath: string): Promise<{ error?: string }> {
    try {
      const { error } = await supabase.storage
        .from('task-images')
        .remove([imagePath]);

      if (error) {
        console.error('Error deleting image:', error);
        return { error: error.message };
      }

      return {};
    } catch (error) {
      console.error('Error in deleteImage:', error);
      return { 
        error: error instanceof Error ? error.message : 'Unknown error occurred' 
      };
    }
  }

  /**
   * Get image info from URI
   */
  static async getImageInfo(imageUri: string): Promise<{
    width: number;
    height: number;
    size: number;
  }> {
    try {
      const response = await fetch(imageUri);
      const blob = await response.blob();
      
      // Create an image element to get dimensions
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          resolve({
            width: img.width,
            height: img.height,
            size: blob.size || 0,
          });
        };
        img.onerror = () => {
          reject(new Error('Failed to get image info'));
        };
        img.src = imageUri;
      });
    } catch (error) {
      console.error('Error getting image info:', error);
      // Return default values if we can't get the info
      return {
        width: 800,
        height: 600,
        size: 0,
      };
    }
  }

  /**
   * Resize image if needed (for performance)
   * Note: This is a simplified version without image manipulation
   */
  static async resizeImageIfNeeded(
    imageUri: string,
    maxWidth: number = 1024,
    maxHeight: number = 1024
  ): Promise<string> {
    try {
      const imageInfo = await this.getImageInfo(imageUri);
      
      // If image is already within limits, return original
      if (imageInfo.width <= maxWidth && imageInfo.height <= maxHeight) {
        return imageUri;
      }

      // For now, just return the original URI
      // In a production app, you would implement proper image resizing
      console.log('Image exceeds size limits, but returning original for now');
      return imageUri;
    } catch (error) {
      console.error('Error checking image size:', error);
      return imageUri; // Return original if check fails
    }
  }
}
