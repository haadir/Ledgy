export interface SpendingData {
  total: number;
  count: number;
  average: number;
  trend: 'up' | 'down' | 'stable';
  percentageChange: number;
}

export interface CategoryBreakdown {
  category: string;
  amount: number;
  percentage: number;
  count: number;
  trend: 'up' | 'down' | 'stable';
}

export interface MerchantAnalysis {
  merchant: string;
  amount: number;
  count: number;
  average: number;
  lastVisit: string;
  trend: 'up' | 'down' | 'stable';
}

export interface SpendingTrend {
  period: string;
  amount: number;
  count: number;
  categories: CategoryBreakdown[];
}

export interface AnalyticsOverview {
  totalSpending: SpendingData;
  monthlySpending: SpendingData;
  weeklySpending: SpendingData;
  topCategories: CategoryBreakdown[];
  topMerchants: MerchantAnalysis[];
  recentTrends: SpendingTrend[];
  insights: string[];
  recommendations: string[];
}

export interface AnalyticsFilters {
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate?: string;
  endDate?: string;
  categories?: string[];
  merchants?: string[];
}

export interface BudgetAlert {
  id: string;
  type: 'category' | 'total' | 'merchant';
  threshold: number;
  current: number;
  percentage: number;
  message: string;
  isActive: boolean;
}
