// Camera and image processing service
import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

export class CameraService {
  private static instance: CameraService;

  public static getInstance(): CameraService {
    if (!CameraService.instance) {
      CameraService.instance = new CameraService();
    }
    return CameraService.instance;
  }

  async requestPermissions() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      throw new Error('Media library permission is required to select photos');
    }

    const cameraStatus = await ImagePicker.requestCameraPermissionsAsync();
    if (cameraStatus.status !== 'granted') {
      throw new Error('Camera permission is required to take photos');
    }
  }

  async takePhoto(): Promise<string> {
    await this.requestPermissions();

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
      base64: true,
    });

    if (result.canceled) {
      throw new Error('Photo capture was canceled');
    }

    return result.assets[0].base64 || '';
  }

  async pickImage(): Promise<string> {
    await this.requestPermissions();

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
      base64: true,
    });

    if (result.canceled) {
      throw new Error('Image selection was canceled');
    }

    return result.assets[0].base64 || '';
  }

  async compressImage(base64: string, quality: number = 0.7): Promise<string> {
    try {
      // For now, return the original base64
      // In a real app, you might want to use a compression library
      return base64;
    } catch (error) {
      console.error('Error compressing image:', error);
      return base64;
    }
  }

  async saveImageToCache(base64: string, filename: string): Promise<string> {
    try {
      const cacheDir = FileSystem.cacheDirectory + 'receipts/';
      await FileSystem.makeDirectoryAsync(cacheDir, { intermediates: true });
      
      const fileUri = cacheDir + filename;
      await FileSystem.writeAsStringAsync(fileUri, base64, {
        encoding: FileSystem.EncodingType.Base64,
      });
      
      return fileUri;
    } catch (error) {
      console.error('Error saving image to cache:', error);
      throw error;
    }
  }

  async getImageFromCache(filename: string): Promise<string | null> {
    try {
      const fileUri = FileSystem.cacheDirectory + 'receipts/' + filename;
      const exists = await FileSystem.getInfoAsync(fileUri);
      
      if (exists.exists) {
        return await FileSystem.readAsStringAsync(fileUri, {
          encoding: FileSystem.EncodingType.Base64,
        });
      }
      
      return null;
    } catch (error) {
      console.error('Error getting image from cache:', error);
      return null;
    }
  }

  async deleteImageFromCache(filename: string): Promise<void> {
    try {
      const fileUri = FileSystem.cacheDirectory + 'receipts/' + filename;
      await FileSystem.deleteAsync(fileUri);
    } catch (error) {
      console.error('Error deleting image from cache:', error);
    }
  }

  async clearImageCache(): Promise<void> {
    try {
      const cacheDir = FileSystem.cacheDirectory + 'receipts/';
      await FileSystem.deleteAsync(cacheDir);
    } catch (error) {
      console.error('Error clearing image cache:', error);
    }
  }

  generateFilename(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return `receipt_${timestamp}_${random}.jpg`;
  }

  async getImageInfo(base64: string): Promise<{ width: number; height: number; size: number }> {
    try {
      // Basic image info extraction
      // In a real app, you might want to use a more sophisticated image processing library
      const size = base64.length * 0.75; // Approximate size in bytes
      
      return {
        width: 0, // Would need image processing library to get actual dimensions
        height: 0,
        size: Math.round(size),
      };
    } catch (error) {
      console.error('Error getting image info:', error);
      return { width: 0, height: 0, size: 0 };
    }
  }
}
