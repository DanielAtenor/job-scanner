# Job Scanner Application

Complete job scraping and aggregation application built with Node.js backend and React Native frontend.

## Project Structure

```
job-scanner/
├── backend/              # Node.js/TypeScript Cloud Functions
│   ├── src/
│   │   ├── functions/    # Cloud Function endpoints
│   │   ├── services/     # Job provider integrations & enrichment
│   │   ├── utils/        # Utilities (dedup, merge, salary extraction, etc.)
│   │   ├── config/       # Firebase configuration
│   │   ├── types.ts      # TypeScript type definitions
│   │   └── index.ts      # Cloud Functions entry point
│   ├── package.json
│   ├── tsconfig.json
│   ├── firebase.json
│   └── .env.example
│
└── mobile/               # React Native Mobile App
    ├── src/
    │   ├── screens/      # App screens (Search, Results)
    │   ├── components/   # Reusable components
    │   ├── services/     # API clients & storage
    │   ├── store/        # Redux slices
    │   ├── types/        # TypeScript definitions
    │   ├── utils/        # Utility functions
    │   └── App.tsx       # Main app component
    ├── package.json
    ├── tsconfig.json
    ├── app.json          # Expo configuration
    ├── .env.example
    └── index.ts          # Expo entry point
```

## Getting Started

### Backend Setup

1. **Prerequisites**
   - Node.js 18+
   - Firebase CLI (`npm install -g firebase-tools`)
   - Google Cloud account

2. **Installation**
   ```bash
   cd backend
   npm install
   ```

3. **Configuration**
   ```bash
   cp .env.example .env
   # Edit .env with your Firebase and API credentials
   ```

4. **Environment Variables Needed**
   - `FIREBASE_PROJECT_ID`
   - `FIREBASE_PRIVATE_KEY`
   - `FIREBASE_CLIENT_EMAIL`
   - `GOOGLE_TRANSLATE_API_KEY`
   - `INDEED_API_KEY` (optional)
   - `INDEED_PUBLISHER_ID` (optional)

5. **Deploy to Google Cloud**
   ```bash
   firebase init  # if not already done
   npm run build
   npm run deploy
   ```

### Mobile App Setup

1. **Prerequisites**
   - Node.js 18+
   - Expo CLI (`npm install -g expo-cli`)
   - Android emulator or iOS simulator (or physical device)

2. **Installation**
   ```bash
   cd mobile
   npm install
   ```

3. **Configuration**
   ```bash
   cp .env.example .env
   # Edit .env with your Firebase credentials and Cloud Function URL
   ```

4. **Environment Variables Needed**
   - `EXPO_PUBLIC_FIREBASE_API_KEY`
   - `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `EXPO_PUBLIC_FIREBASE_PROJECT_ID`
   - `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`
   - `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `EXPO_PUBLIC_FIREBASE_APP_ID`
   - `EXPO_PUBLIC_CLOUD_FUNCTION_URL`

5. **Run Development Server**
   ```bash
   npm start
   
   # For Android
   npm run android
   
   # For iOS
   npm run ios
   
   # For Web
   npm run web
   ```

## Features

### Search Capabilities
- **Company**: Filter by company name
- **Job Title**: Search by keywords (required)
- **Description**: Filter by description keywords
- **Location**: Multiple locations support
- **Tools**: Filter by programming languages and frameworks
- **Platforms**: Select which job boards to search (Indeed, RemoteOK, GitHub Jobs, Custom Portals)
- **Minimum Date**: Filter by posting date

### Results Display
- **Job Listing**: Company, title, location, posted date
- **Full Description**: Auto-translated to English if necessary
- **Salary Range**: Extracted from job description
- **Contract Type**: Permanent, contract, or temporary
- **Language Detection**: Detects job posting language
- **English Friendly**: Shows if English is sufficient or other languages required
- **Glassdoor Rating**: Company rating (when available)
- **Tools Required**: Tech stack needed for the position

### Data Management
- **Deduplication**: Automatically removes duplicate job listings
- **Merging**: Combines results from multiple platforms
- **Caching**: Local storage of recent searches and results
- **Persistence**: Saved search configurations for quick reuse

## API Endpoints

### Search
**POST** `/search`

Request body:
```typescript
{
  jobTitle: string;
  company?: string;
  description?: string;
  locations: string[];
  tools?: string[];
  platforms: string[];
  minDate?: Date;
}
```

Response:
```typescript
{
  success: boolean;
  count: number;
  results: JobResult[];
}
```

### Save Search Configuration
**POST** `/saveSearchConfig`

### Get Saved Searches
**POST** `/getSavedSearches`

### Save Search Results
**POST** `/saveSearchResults`

## Job Providers

### Supported Platforms
- **Indeed**: Via Adzuna API (requires publisher ID)
- **RemoteOK**: Direct API access
- **GitHub Jobs**: Public API
- **Custom Portals**: Web scraping support (e.g., twente.com)

### API Limits
- Indeed: ~50 requests/day (free tier)
- RemoteOK: No limits
- GitHub Jobs: 60 requests/hour
- Custom Portals: Dependent on rate limiting

## Data Enrichment Services

### Translation
- Google Translate API (500K characters/month free tier)
- Translates non-English job descriptions to English

### Language Detection
- Built-in pattern recognition
- Supports 12+ languages
- Confidence scoring

### English-Friendly Check
- Analyzes description for language requirements
- Detects if English-only is acceptable
- Identifies specific language requirements (e.g., Dutch, French)

### Salary Extraction
- Parses salary ranges from descriptions
- Supports multiple currency formats
- Extracts min/max values

### Contract Type Detection
- Identifies permanent positions
- Detects contract/temporary work
- Default to permanent if type not specified

### Glassdoor Ratings
- Company-level rating lookup
- Review count
- Local caching (7-day expiration)

## Technology Stack

### Backend
- **Runtime**: Node.js 20
- **Language**: TypeScript
- **Framework**: Firebase Cloud Functions
- **Database**: Firestore
- **APIs**:
  - Google Translate
  - Indeed (Adzuna)
  - RemoteOK
  - GitHub Jobs

### Frontend
- **Framework**: React Native (Expo)
- **Language**: TypeScript
- **State Management**: Redux Toolkit
- **Navigation**: React Navigation
- **Storage**: AsyncStorage
- **Backend Integration**: Firebase SDK + Axios

## Development

### Build Backend
```bash
cd backend
npm run build
```

### Test Backend (coming soon)
```bash
cd backend
npm run test
```

### Build Mobile App
```bash
cd mobile
npm run build
```

## Deployment

### Backend (Google Cloud Functions)
```bash
cd backend
firebase login
firebase init
npm run deploy
```

### Mobile App
```bash
cd mobile
# Android
expo build:android
eas build --platform android

# iOS
expo build:ios
eas build --platform ios
```

## Future Enhancements

- Email notifications for matching jobs
- Advanced job matching with ML recommendations
- Windows/Desktop support (Tauri)
- Multi-user support
- iOS platform support
- Offline mode with local caching
- Advanced filtering and saved filters
- Job application tracking
- Browser extension for LinkedIn integration
- Web dashboard

## License

MIT

## Support

For issues or questions, please refer to the documentation or open an issue on the repository.
