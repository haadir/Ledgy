// OpenAI service for receipt processing and smart search
const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY;

export class OpenAIService {
  private static instance: OpenAIService;
  private apiKey: string;

  private constructor() {
    this.apiKey = OPENAI_API_KEY || '';
  }

  public static getInstance(): OpenAIService {
    if (!OpenAIService.instance) {
      OpenAIService.instance = new OpenAIService();
    }
    return OpenAIService.instance;
  }

  private async makeRequest(endpoint: string, data: any) {
    const response = await fetch(`https://api.openai.com/v1${endpoint}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API request failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  async processReceiptImage(imageBase64: string, customNote?: string) {
    const prompt = `
      Analyze this receipt image and extract the following information in JSON format:
      {
        "merchant": "store name",
        "date": "YYYY-MM-DD",
        "total": 0.00,
        "items": [
          {
            "name": "item name",
            "price": 0.00,
            "quantity": 1,
            "category": "category name"
          }
        ],
        "tax": 0.00,
        "subtotal": 0.00,
        "payment_method": "cash/card/etc",
        "receipt_number": "receipt number if visible"
      }
      
      ${customNote ? `Additional context: ${customNote}` : ''}
      
      Please be as accurate as possible with the extraction. If any information is not clearly visible, use null for that field.
    `;

    return this.makeRequest('/chat/completions', {
      model: 'gpt-4-vision-preview',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: prompt,
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:image/jpeg;base64,${imageBase64}`,
              },
            },
          ],
        },
      ],
      max_tokens: 1000,
      temperature: 0.1,
    });
  }

  async smartSearch(query: string, receipts: any[]) {
    const prompt = `
      Given this search query: "${query}"
      
      And these receipts data: ${JSON.stringify(receipts, null, 2)}
      
      Please return a JSON array of receipt IDs that match the search query, ordered by relevance.
      The search should be intelligent and understand natural language queries like:
      - "receipts over $50"
      - "food expenses this month"
      - "gas station receipts"
      - "receipts from last week"
      
      Return format: ["receipt_id_1", "receipt_id_2", ...]
    `;

    return this.makeRequest('/chat/completions', {
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: 500,
      temperature: 0.2,
    });
  }

  async generateInsights(receipts: any[], period: string = 'monthly') {
    const prompt = `
      Analyze these receipts data for the ${period} period and provide insights:
      ${JSON.stringify(receipts, null, 2)}
      
      Please provide:
      1. Total spending amount
      2. Top spending categories
      3. Most frequent merchants
      4. Spending trends
      5. Budget recommendations
      6. Unusual spending patterns
      
      Format as a JSON object with clear, actionable insights.
    `;

    return this.makeRequest('/chat/completions', {
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: 800,
      temperature: 0.3,
    });
  }

  async categorizeReceipt(receiptData: any) {
    const prompt = `
      Categorize this receipt data into appropriate expense categories:
      ${JSON.stringify(receiptData, null, 2)}
      
      Use these main categories:
      - Food & Dining
      - Transportation
      - Shopping
      - Entertainment
      - Healthcare
      - Utilities
      - Business
      - Other
      
      Return a JSON object with:
      {
        "primary_category": "main category",
        "subcategory": "specific subcategory",
        "confidence": 0.95,
        "reasoning": "brief explanation"
      }
    `;

    return this.makeRequest('/chat/completions', {
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: 300,
      temperature: 0.1,
    });
  }
}
