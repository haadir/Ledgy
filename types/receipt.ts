export interface ReceiptItem {
  name: string;
  price: number;
  quantity: number;
  category: string;
}

export interface Receipt {
  id: string;
  userId: string;
  merchant: string;
  date: string;
  total: number;
  items: ReceiptItem[];
  tax?: number;
  subtotal?: number;
  paymentMethod?: string;
  receiptNumber?: string;
  imageUrl?: string;
  processedData?: any;
  createdAt: string;
  updatedAt: string;
  category?: string;
  subcategory?: string;
  confidence?: number;
}

export interface ReceiptUpload {
  imageBase64: string;
  customNote?: string;
  userId: string;
}

export interface ReceiptSearchQuery {
  query: string;
  userId: string;
  filters?: {
    dateRange?: {
      start: string;
      end: string;
    };
    category?: string;
    merchant?: string;
    minAmount?: number;
    maxAmount?: number;
  };
}

export interface ReceiptSearchResult {
  receipts: Receipt[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}
