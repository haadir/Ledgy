// Local storage service for managing app data
import AsyncStorage from '@react-native-async-storage/async-storage';

export class StorageService {
  private static instance: StorageService;

  public static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  // User data
  async saveUser(user: any) {
    try {
      await AsyncStorage.setItem('user', JSON.stringify(user));
    } catch (error) {
      console.error('Error saving user:', error);
    }
  }

  async getUser() {
    try {
      const user = await AsyncStorage.getItem('user');
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  }

  async clearUser() {
    try {
      await AsyncStorage.removeItem('user');
    } catch (error) {
      console.error('Error clearing user:', error);
    }
  }

  // Receipts data
  async saveReceipts(receipts: any[]) {
    try {
      await AsyncStorage.setItem('receipts', JSON.stringify(receipts));
    } catch (error) {
      console.error('Error saving receipts:', error);
    }
  }

  async getReceipts() {
    try {
      const receipts = await AsyncStorage.getItem('receipts');
      return receipts ? JSON.parse(receipts) : [];
    } catch (error) {
      console.error('Error getting receipts:', error);
      return [];
    }
  }

  async addReceipt(receipt: any) {
    try {
      const receipts = await this.getReceipts();
      receipts.unshift(receipt); // Add to beginning
      await this.saveReceipts(receipts);
    } catch (error) {
      console.error('Error adding receipt:', error);
    }
  }

  async updateReceipt(receiptId: string, updatedReceipt: any) {
    try {
      const receipts = await this.getReceipts();
      const index = receipts.findIndex((r: any) => r.id === receiptId);
      if (index !== -1) {
        receipts[index] = { ...receipts[index], ...updatedReceipt };
        await this.saveReceipts(receipts);
      }
    } catch (error) {
      console.error('Error updating receipt:', error);
    }
  }

  async deleteReceipt(receiptId: string) {
    try {
      const receipts = await this.getReceipts();
      const filteredReceipts = receipts.filter((r: any) => r.id !== receiptId);
      await this.saveReceipts(filteredReceipts);
    } catch (error) {
      console.error('Error deleting receipt:', error);
    }
  }

  // App settings
  async saveSettings(settings: any) {
    try {
      await AsyncStorage.setItem('settings', JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  }

  async getSettings() {
    try {
      const settings = await AsyncStorage.getItem('settings');
      return settings ? JSON.parse(settings) : {};
    } catch (error) {
      console.error('Error getting settings:', error);
      return {};
    }
  }

  // Cache management
  async saveCache(key: string, data: any, ttl: number = 3600000) { // 1 hour default
    try {
      const cacheData = {
        data,
        timestamp: Date.now(),
        ttl,
      };
      await AsyncStorage.setItem(`cache_${key}`, JSON.stringify(cacheData));
    } catch (error) {
      console.error('Error saving cache:', error);
    }
  }

  async getCache(key: string) {
    try {
      const cacheString = await AsyncStorage.getItem(`cache_${key}`);
      if (!cacheString) return null;

      const cacheData = JSON.parse(cacheString);
      const now = Date.now();
      
      if (now - cacheData.timestamp > cacheData.ttl) {
        await AsyncStorage.removeItem(`cache_${key}`);
        return null;
      }

      return cacheData.data;
    } catch (error) {
      console.error('Error getting cache:', error);
      return null;
    }
  }

  async clearCache() {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(key => key.startsWith('cache_'));
      await AsyncStorage.multiRemove(cacheKeys);
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  }

  // Clear all data
  async clearAll() {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Error clearing all data:', error);
    }
  }
}
