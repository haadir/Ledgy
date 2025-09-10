import Constants from 'expo-constants';

const API_BASE_URL = Constants.expoConfig?.extra?.apiUrl || process.env.EXPO_PUBLIC_AWS_API_GATEWAY_URL;

export interface User {
  userId: string;
  email: string;
  name: string;
  companyName?: string;
  createdAt: string;
  updatedAt?: string;
  isActive: boolean;
  onboardingCompleted: boolean;
  profile?: {
    preferences: Record<string, any>;
    settings: Record<string, any>;
  };
}

export interface CreateUserRequest {
  googleId: string;
  email: string;
  name: string;
  companyName?: string;
}

export interface UpdateUserRequest {
  name?: string;
  companyName?: string;
  onboardingCompleted?: boolean;
  isActive?: boolean;
  profile?: {
    preferences?: Record<string, any>;
    settings?: Record<string, any>;
  };
}

class UserService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_BASE_URL;
    if (!this.baseUrl) {
      console.warn('API_BASE_URL is not configured');
    }
  }

  /**
   * Check if a user exists by email
   */
  async checkUserExists(email: string): Promise<{ exists: boolean; user?: User }> {
    try {
      const encodedEmail = encodeURIComponent(email);
      const response = await fetch(`${this.baseUrl}/users/check/${encodedEmail}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to check user: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error checking user existence:', error);
      throw error;
    }
  }

  /**
   * Create a new user after Google authentication
   */
  async createUser(userData: CreateUserRequest): Promise<User> {
    try {
      const response = await fetch(`${this.baseUrl}/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Failed to create user: ${response.statusText}`);
      }

      const data = await response.json();
      return data.user;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  /**
   * Get user by userId
   */
  async getUser(userId: string): Promise<User> {
    try {
      const response = await fetch(`${this.baseUrl}/users/${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('User not found');
        }
        throw new Error(`Failed to get user: ${response.statusText}`);
      }

      const data = await response.json();
      return data.user;
    } catch (error) {
      console.error('Error getting user:', error);
      throw error;
    }
  }

  /**
   * Update user information
   */
  async updateUser(userId: string, updates: UpdateUserRequest): Promise<User> {
    try {
      const response = await fetch(`${this.baseUrl}/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('User not found');
        }
        throw new Error(`Failed to update user: ${response.statusText}`);
      }

      const data = await response.json();
      return data.user;
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  /**
   * Complete user onboarding
   */
  async completeOnboarding(userId: string, userData: { name: string; companyName?: string }): Promise<User> {
    try {
      return await this.updateUser(userId, {
        ...userData,
        onboardingCompleted: true,
      });
    } catch (error) {
      console.error('Error completing onboarding:', error);
      throw error;
    }
  }

  /**
   * Handle Google authentication result
   * This will check if user exists, and if not, trigger onboarding
   */
  async handleGoogleAuth(googleUser: {
    id: string;
    email: string;
    name: string;
  }): Promise<{ user: User; isFirstTime: boolean }> {
    try {
      // First check if user exists
      const existingUserCheck = await this.checkUserExists(googleUser.email);
      
      if (existingUserCheck.exists && existingUserCheck.user) {
        // User exists, return existing user
        return {
          user: existingUserCheck.user,
          isFirstTime: false,
        };
      }

      // User doesn't exist, this is their first time
      // We'll return a flag indicating they need onboarding
      // The actual user creation will happen after onboarding form
      return {
        user: {
          userId: googleUser.id,
          email: googleUser.email,
          name: googleUser.name,
          isActive: false,
          onboardingCompleted: false,
        } as User,
        isFirstTime: true,
      };
    } catch (error) {
      console.error('Error handling Google auth:', error);
      throw error;
    }
  }
}

export const userService = new UserService();
export default userService;