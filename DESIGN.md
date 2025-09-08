# Ledgy - Receipt Scanner App Design Document

## Project Overview

Ledgy is a React Native mobile application built with Expo that allows users to scan receipts, aggregate expense data using AI, and provide comprehensive analytics. The app integrates with AWS backend services and ChatGPT for intelligent receipt processing.

## Core Features

### 1. Authentication
- **Google Sign-In Integration**
  - OAuth 2.0 flow with Google
  - Secure token management
  - User profile data retrieval

### 2. Receipt Scanning
- **Camera Integration**
  - Real-time camera preview
  - Photo capture functionality
  - Retake/choose photo options
- **Image Processing**
  - Image optimization before upload
  - Support for multiple image formats
- **AI Processing**
  - ChatGPT integration for receipt analysis
  - Custom note input for context
  - Data extraction (items, prices, merchant, date, total)

### 3. Receipt Management
- **Receipt History**
  - Chronological list of all scanned receipts
  - Thumbnail previews
  - Basic receipt information display
- **Search Functionality**
  - Keyword-based search
  - AI-powered smart search ("receipts over $100")
  - Filter by date range, merchant, category
  - Advanced query processing

### 4. Analytics Dashboard
- **Expense Statistics**
  - Monthly/weekly/daily spending trends
  - Category-wise breakdown
  - Merchant analysis
  - Budget tracking and alerts
- **Visual Charts**
  - Line charts for spending trends
  - Pie charts for category distribution
  - Bar charts for comparative analysis

## App Architecture

### Frontend Structure
```
app/
├── (auth)/
│   ├── login.tsx           # Google Sign-In page
│   └── _layout.tsx         # Auth layout wrapper
├── (main)/
│   ├── (tabs)/
│   │   ├── home.tsx        # Scanning page (main)
│   │   ├── history.tsx     # Receipt history & search
│   │   ├── analytics.tsx   # Analytics dashboard
│   │   └── _layout.tsx     # Tab navigation
│   └── receipt/
│       ├── [id].tsx        # Individual receipt view
│       └── edit/[id].tsx   # Edit receipt details
├── _layout.tsx             # Root layout
└── +not-found.tsx          # 404 page

components/
├── auth/
│   └── GoogleSignInButton.tsx
├── camera/
│   ├── CameraView.tsx
│   ├── PhotoPreview.tsx
│   └── PhotoActions.tsx
├── receipts/
│   ├── ReceiptCard.tsx
│   ├── ReceiptList.tsx
│   └── SearchBar.tsx
├── analytics/
│   ├── SpendingChart.tsx
│   ├── CategoryBreakdown.tsx
│   └── StatCard.tsx
└── common/
    ├── LoadingSpinner.tsx
    └── ErrorMessage.tsx

services/
├── auth.ts                 # Authentication service
├── camera.ts               # Camera/image handling
├── api.ts                  # Backend API calls
├── storage.ts              # Local storage management
└── openai.ts              # ChatGPT integration

types/
├── auth.ts
├── receipt.ts
└── analytics.ts
```

## AWS Backend Architecture

### Core Services

#### 1. **Authentication & User Management**
- **Amazon Cognito**
  - User pools for authentication
  - Google OAuth integration
  - JWT token management
  - User profile storage

#### 2. **API Layer**
- **Amazon API Gateway**
  - RESTful API endpoints
  - Request/response transformation
  - Rate limiting and throttling
  - CORS configuration
  - Authentication integration

#### 3. **Compute Layer**
- **AWS Lambda Functions**
  ```
  Functions:
  ├── auth/
  │   ├── google-oauth-handler
  │   └── user-profile-manager
  ├── receipts/
  │   ├── upload-receipt
  │   ├── process-receipt
  │   ├── get-receipts
  │   ├── search-receipts
  │   └── delete-receipt
  ├── ai/
  │   ├── openai-processor
  │   └── smart-search
  └── analytics/
      ├── calculate-stats
      └── generate-reports
  ```

#### 4. **Data Storage**
- **Amazon DynamoDB**
  ```
  Tables:
  ├── Users
  │   ├── PK: user_id
  │   └── Attributes: profile, preferences, created_at
  ├── Receipts
  │   ├── PK: receipt_id
  │   ├── GSI1: user_id + created_at
  │   └── Attributes: image_url, processed_data, merchant, total, items[]
  ├── ProcessingJobs
  │   ├── PK: job_id
  │   └── Attributes: status, receipt_id, created_at
  └── Analytics
      ├── PK: user_id + period
      └── Attributes: spending_data, categories, trends
  ```

- **Amazon S3**
  - Receipt image storage
  - Processed data backups
  - Static assets hosting

#### 5. **AI Integration**
- **OpenAI API Integration**
  - Receipt text extraction
  - Data structuring
  - Smart search capabilities
  - Natural language processing

#### 6. **Background Processing**
- **Amazon SQS**
  - Receipt processing queue
  - Analytics calculation queue
  - Notification queue

- **Amazon EventBridge**
  - Scheduled analytics updates
  - User engagement events

#### 7. **Monitoring & Logging**
- **Amazon CloudWatch**
  - Application logs
  - Performance metrics
  - Error tracking
  - Custom dashboards

### API Endpoints

```
Authentication:
POST   /auth/google              # Google OAuth callback
GET    /auth/profile             # Get user profile
PUT    /auth/profile             # Update user profile

Receipts:
POST   /receipts                 # Upload new receipt
GET    /receipts                 # Get user receipts (paginated)
GET    /receipts/:id             # Get specific receipt
PUT    /receipts/:id             # Update receipt
DELETE /receipts/:id             # Delete receipt
POST   /receipts/search          # Search receipts
POST   /receipts/smart-search    # AI-powered search

Analytics:
GET    /analytics/overview       # Dashboard overview
GET    /analytics/spending       # Spending trends
GET    /analytics/categories     # Category breakdown
GET    /analytics/merchants      # Merchant analysis
GET    /analytics/export         # Export data
```

### Data Flow

#### Receipt Processing Flow
1. User captures receipt image
2. Image uploaded to S3
3. Lambda processes image with ChatGPT
4. Extracted data stored in DynamoDB
5. Analytics data updated asynchronously
6. User notified of completion

#### Search Flow
1. User enters search query
2. API Gateway routes to appropriate Lambda
3. For AI search: OpenAI processes query
4. DynamoDB queried with processed parameters
5. Results returned with relevance scoring

## Technical Implementation Details

### Required Dependencies
```json
{
  "expo-camera": "latest",
  "expo-image-picker": "latest",
  "expo-auth-session": "latest",
  "expo-web-browser": "latest",
  "react-native-chart-kit": "latest",
  "react-native-vector-icons": "latest",
  "@react-navigation/native": "latest",
  "@react-navigation/bottom-tabs": "latest",
  "aws-amplify": "latest",
  "react-native-paper": "latest"
}
```

### Environment Configuration
```
EXPO_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
EXPO_PUBLIC_AWS_REGION=us-east-1
EXPO_PUBLIC_AWS_API_GATEWAY_URL=your_api_gateway_url
EXPO_PUBLIC_OPENAI_API_KEY=your_openai_key
```

### Security Considerations
- Image data encrypted in transit and at rest
- JWT tokens with proper expiration
- API rate limiting and authentication
- Sensitive data sanitization
- GDPR compliance for user data

### Performance Optimization
- Image compression before upload
- Lazy loading for receipt history
- Caching for analytics data
- Background processing for AI tasks
- Optimized DynamoDB queries with proper indexing

## Development Phases

### Phase 1: Core Infrastructure
- [ ] AWS backend setup
- [ ] Authentication system
- [ ] Basic camera functionality
- [ ] API integration

### Phase 2: Receipt Processing
- [ ] ChatGPT integration
- [ ] Receipt data extraction
- [ ] Basic receipt management

### Phase 3: Search & Analytics
- [ ] Search functionality
- [ ] Analytics dashboard
- [ ] Data visualization

### Phase 4: Enhancement & Polish
- [ ] Performance optimization
- [ ] UI/UX improvements
- [ ] Testing and bug fixes
- [ ] App store preparation

## Deployment Strategy

### Backend Deployment
- Infrastructure as Code using AWS CDK or Terraform
- CI/CD pipeline with AWS CodePipeline
- Environment separation (dev/staging/prod)
- Automated testing and deployment

### Mobile App Deployment
- EAS Build for app compilation
- App Store and Google Play Store submission
- Over-the-air updates with Expo Updates
- Beta testing with TestFlight/Internal Testing

This design document serves as the foundation for the Ledgy receipt scanner app development and will be continuously updated throughout the project lifecycle.