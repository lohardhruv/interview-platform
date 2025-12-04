# Backend Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client (Frontend)                        │
│                                                                   │
│  React App → API Calls + Socket.io Events                        │
└──────────────────┬───────────────────────────┬─────────────────┘
                   │                             │
                   ▼                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                         API Gateway                              │
│                       (Express App)                              │
│                                                                   │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              Middleware Layer                          │    │
│  │                                                         │    │
│  │  • Authentication (JWT verification)                    │    │
│  │  • Error Handling                                      │    │
│  │  • CORS                                                │    │
│  └────────────────────────────────────────────────────────┘    │
└──────────────────┬────────────────────┬─────────────────────────┘
                   │                    │
                   ▼                    ▼
    ┌─────────────────────┐   ┌──────────────────────┐
    │   REST API Routes    │   │  Socket.io Handlers  │
    │                      │   │                      │
    │ • Interviews         │   │ • Real-time chat     │
    │ • Analytics          │   │ • Interview events    │
    │ • Resume             │   │ • Statistics         │
    └──────────┬───────────┘   └───────────┬──────────┘
               │                            │
               ▼                            ▼
    ┌─────────────────────┐   ┌──────────────────────┐
    │    Services Layer   │   │   Services Layer     │
    │                      │   │                      │
    │ • Business Logic    │   │ • ChatbotService     │
    │ • Database Ops      │   │ • Chatbot instances  │
    │ • Calculations      │   │ • Real-time mgmt     │
    └──────────┬──────────┘   └───────────┬──────────┘
               │                            │
               └────────┬───────────────────┘
                        │
                        ▼
    ┌───────────────────────────────────────┐
    │         Database Layer                │
    │                                        │
    │  ┌────────────────────────────────┐  │
    │  │      Supabase (PostgreSQL)     │  │
    │  │                                 │  │
    │  │  • user_profiles                │  │
    │  │  • interviews                   │  │
    │  │  • feedback_scores (JSONB)     │  │
    │  └────────────────────────────────┘  │
    │                                        │
    │  ┌────────────────────────────────┐  │
    │  │      Supabase Storage          │  │
    │  │                                 │  │
    │  │  • resumes/                     │  │
    │  │  • chat logs/                   │  │
    │  └────────────────────────────────┘  │
    └────────────────────────────────────────┘

```

## Request Flow

### HTTP Request
```
1. Client makes HTTP request
   ↓
2. CORS middleware
   ↓
3. Authentication middleware (JWT)
   ↓
4. Route handler
   ↓
5. Service layer (business logic)
   ↓
6. Database (Supabase)
   ↓
7. Response to client
```

### Socket Event
```
1. Client emits socket event
   ↓
2. Socket handler receives event
   ↓
3. Service layer processes
   ↓
4. Emit response back to client
```

## Service Responsibilities

### InterviewService
- Create, read, update interviews
- Calculate statistics
- Handle interview completion

### ChatbotService
- Manage chatbot instances per user
- Initialize/cleanup chatbots
- Handle real-time communication

### ResumeService
- Upload resumes to storage
- Analyze resumes with AI
- Generate improvement suggestions

### AnalyticsService
- Calculate user analytics
- Process performance trends
- Generate statistics

## Socket Handlers

### Interview Socket (`interview.socket.js`)
- `init-interview` → Initialize chatbot
- `send-message` → Process user message
- `get-stats` → Calculate and return stats
- `disconnect` → Cleanup resources

## Database Schema

### Tables
- `user_profiles` - User information
- `interviews` - Interview sessions
- Storage: `resumes/` bucket

### Security
- Row Level Security (RLS) enabled
- Users can only access their own data
- Service role key for admin operations

## File Structure

```
backend/
├── app.js              # Entry point, setup Express + Socket.io
├── config/             # Configuration
│   └── database.js    # Supabase client
├── services/           # Business logic (stateless)
│   ├── chatbot.service.js
│   ├── interview.service.js
│   ├── resume.service.js
│   └── analytics.service.js
├── routes/             # API routes
│   ├── interview.routes.js
│   ├── analytics.routes.js
│   └── resume.routes.js
├── middleware/         # Request processing
│   ├── auth.middleware.js
│   └── error.middleware.js
└── sockets/            # Real-time handlers
    └── interview.socket.js
```

## Benefits

✅ **Separation of Concerns** - Each layer has single responsibility
✅ **Testability** - Services can be unit tested
✅ **Scalability** - Easy to add new features
✅ **Maintainability** - Clear, well-documented structure
✅ **Security** - Auth middleware on all protected routes


