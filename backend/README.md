# Backend API Documentation

## Structure

```
backend/
├── app.js                 # Main application entry point
├── config/
│   └── database.js        # Database configuration (Supabase)
├── services/
│   ├── chatbot.service.js    # Chatbot management service
│   ├── interview.service.js   # Interview CRUD operations
│   ├── resume.service.js      # Resume upload and analysis
│   └── analytics.service.js  # Analytics calculation service
├── routes/
│   ├── interview.routes.js   # Interview endpoints
│   ├── analytics.routes.js    # Analytics endpoints
│   └── resume.routes.js      # Resume endpoints
├── middleware/
│   ├── auth.middleware.js    # JWT authentication
│   └── error.middleware.js   # Error handling
├── sockets/
│   └── interview.socket.js   # Socket.io handlers for interviews
└── utils/
    └── [utility functions]
```

## API Endpoints

### Health Check
```
GET /health
```
Check if server is running.

### Interviews

#### Get User Interviews
```
GET /api/interviews/history/:userId
```

#### Get Interview by ID
```
GET /api/interviews/:interviewId
```

#### Create Interview
```
POST /api/interviews
Body: { jobTitle, companyName, settings, ... }
```

#### Update Interview
```
PUT /api/interviews/:interviewId
Body: { ...updateData }
```

#### Complete Interview
```
POST /api/interviews/:interviewId/complete
Body: { finalScore }
```

### Analytics

#### Get User Analytics
```
GET /api/analytics/:userId
```

### Resume

#### Upload Resume
```
POST /api/resume/upload
Content-Type: multipart/form-data
```

#### Analyze Resume
```
POST /api/resume/analyze
Body: { resumeText, jobDescription }
```

## Socket Events

### Client → Server

#### Initialize Interview
```javascript
socket.emit('init-interview', {
  userId: 'user-id',
  settings: { jobTitle, companyName, ... }
})
```

#### Send Message
```javascript
socket.emit('send-message', {
  question: 'What is React?'
})
```

#### Get Stats
```javascript
socket.emit('get-stats')
```

### Server → Client

#### Interview Initialized
```javascript
socket.on('interview-initialized', ({ success, error }) => {
  // Handle response
})
```

#### Receive Message
```javascript
socket.on('receive-message', ({ response, speechData, feedback }) => {
  // Handle message
})
```

#### Stats
```javascript
socket.on('stats', (stats) => {
  // Handle stats
})
```

## Services

### ChatbotService
Manages chatbot instances per user.

**Methods:**
- `createChatbotInstance(userId, publicPath)`
- `getChatbot(userId)`
- `removeChatbot(userId)`
- `getPublicPath()`

### InterviewService
Handles interview database operations.

**Methods:**
- `createInterview(userId, interviewData)`
- `getInterviewById(interviewId, userId)`
- `getUserInterviews(userId)`
- `updateInterview(interviewId, userId, updateData)`
- `completeInterview(interviewId, userId, finalScore)`
- `getInterviewStats(userId)`

### ResumeService
Handles resume upload and analysis.

**Methods:**
- `uploadResume(userId, file)`
- `analyzeResume(resumeText, jobDescription)`

### AnalyticsService
Calculates user analytics and statistics.

**Methods:**
- `getUserAnalytics(userId)`
- `calculateAverageSkills(interviews, type)`
- `calculateImprovementRate(recent, older)`

## Middleware

### Authentication
Verifies JWT tokens from Supabase and attaches `userId` to request.

```javascript
app.use('/api/interviews', authenticateUser, interviewRoutes)
```

### Error Handling
Handles errors and not found routes.

```javascript
app.use(notFound)
app.use(errorHandler)
```

## Database Schema

See `supabase-schema.sql` in root directory for database structure.

## Running the Backend

### Development
```bash
npm run dev:server
```

### Production
```bash
NODE_ENV=production npm start
```

## Environment Variables

Required in `.env`:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GEMINI_API_KEY`
- `AZURE_SPEECH_KEY`
- `AZURE_SPEECH_REGION`
- `PORT` (optional, defaults to 5000)

## Security

- All API routes are protected with `authenticateUser` middleware
- JWT tokens are verified using Supabase
- Row Level Security (RLS) is enforced in Supabase
- CORS is configured based on environment

## Dependencies

- `express` - Web framework
- `socket.io` - Real-time communication
- `@supabase/supabase-js` - Database client
- `cors` - CORS middleware

## Notes

- The backend is designed to work alongside the existing `chatEngine.js`
- All business logic is separated into services
- Socket.io is used for real-time interview communication
- REST APIs are used for CRUD operations
- Modular structure allows easy extension and testing


