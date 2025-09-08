// AWS API Gateway service
const AWS_API_GATEWAY_URL = process.env.EXPO_PUBLIC_AWS_API_GATEWAY_URL;
const AWS_REGION = process.env.EXPO_PUBLIC_AWS_REGION;

export class ApiService {
  private static instance: ApiService;
  private baseUrl: string;
  private region: string;

  private constructor() {
    this.baseUrl = AWS_API_GATEWAY_URL || '';
    this.region = AWS_REGION || 'us-east-1';
  }

  public static getInstance(): ApiService {
    if (!ApiService.instance) {
      ApiService.instance = new ApiService();
    }
    return ApiService.instance;
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    
    const defaultHeaders = {
      'Content-Type': 'application/json',
      'X-API-Key': process.env.EXPO_PUBLIC_API_KEY || '',
    };

    const response = await fetch(url, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Authentication endpoints
  async googleAuthCallback(authData: any) {
    return this.makeRequest('/auth/google', {
      method: 'POST',
      body: JSON.stringify(authData),
    });
  }

  async getUserProfile(userId: string) {
    return this.makeRequest(`/auth/profile?userId=${userId}`);
  }

  async updateUserProfile(userId: string, profileData: any) {
    return this.makeRequest(`/auth/profile`, {
      method: 'PUT',
      body: JSON.stringify({ userId, ...profileData }),
    });
  }

  // Receipt endpoints
  async uploadReceipt(receiptData: any) {
    return this.makeRequest('/receipts', {
      method: 'POST',
      body: JSON.stringify(receiptData),
    });
  }

  async getReceipts(userId: string, page = 1, limit = 20) {
    return this.makeRequest(`/receipts?userId=${userId}&page=${page}&limit=${limit}`);
  }

  async getReceipt(receiptId: string) {
    return this.makeRequest(`/receipts/${receiptId}`);
  }

  async updateReceipt(receiptId: string, receiptData: any) {
    return this.makeRequest(`/receipts/${receiptId}`, {
      method: 'PUT',
      body: JSON.stringify(receiptData),
    });
  }

  async deleteReceipt(receiptId: string) {
    return this.makeRequest(`/receipts/${receiptId}`, {
      method: 'DELETE',
    });
  }

  async searchReceipts(userId: string, query: string) {
    return this.makeRequest('/receipts/search', {
      method: 'POST',
      body: JSON.stringify({ userId, query }),
    });
  }

  async smartSearchReceipts(userId: string, query: string) {
    return this.makeRequest('/receipts/smart-search', {
      method: 'POST',
      body: JSON.stringify({ userId, query }),
    });
  }

  // Analytics endpoints
  async getAnalyticsOverview(userId: string) {
    return this.makeRequest(`/analytics/overview?userId=${userId}`);
  }

  async getSpendingTrends(userId: string, period: string = 'monthly') {
    return this.makeRequest(`/analytics/spending?userId=${userId}&period=${period}`);
  }

  async getCategoryBreakdown(userId: string, period: string = 'monthly') {
    return this.makeRequest(`/analytics/categories?userId=${userId}&period=${period}`);
  }

  async getMerchantAnalysis(userId: string, period: string = 'monthly') {
    return this.makeRequest(`/analytics/merchants?userId=${userId}&period=${period}`);
  }

  async exportData(userId: string, format: string = 'json') {
    return this.makeRequest(`/analytics/export?userId=${userId}&format=${format}`);
  }
}
