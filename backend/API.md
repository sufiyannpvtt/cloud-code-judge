# Code Judge Platform API Documentation

This document describes the REST API endpoints for the Cloud-Based Code Judge Platform.

## Base URL

- **Development**: `http://localhost:5001/api`
- **Production**: `https://yourdomain.com/api`

## Authentication

Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Response Format

All API responses follow this format:

```json
{
  "success": true|false,
  "message": "Optional message",
  "data": {}, // Response data (if success is true)
  "errors": [] // Validation errors (if success is false)
}
```

## Rate Limiting

- **General API**: 100 requests per 15 minutes per IP
- **Login endpoint**: 5 requests per minute per IP

## Endpoints

### Authentication

#### POST /auth/register
Register a new user.

**Request Body:**
```json
{
  "username": "string (3-20 chars, alphanumeric + underscore)",
  "email": "string (valid email)",
  "password": "string (min 6 chars, must contain uppercase, lowercase, number)"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "string",
      "username": "string",
      "email": "string",
      "role": "user"
    },
    "token": "jwt-token"
  }
}
```

#### POST /auth/login
Login with email and password.

**Request Body:**
```json
{
  "email": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "string",
      "username": "string",
      "email": "string",
      "role": "user",
      "totalSubmissions": 0,
      "acceptedSubmissions": 0,
      "rank": 0
    },
    "token": "jwt-token"
  }
}
```

#### GET /auth/profile
Get current user profile. Requires authentication.

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "string",
      "username": "string",
      "email": "string",
      "role": "user",
      "totalSubmissions": 0,
      "acceptedSubmissions": 0,
      "rank": 0,
      "createdAt": "2023-01-01T00:00:00.000Z"
    }
  }
}
```

#### PUT /auth/profile
Update user profile. Requires authentication.

**Request Body:**
```json
{
  "username": "string (optional)",
  "email": "string (optional)"
}
```

#### PUT /auth/change-password
Change user password. Requires authentication.

**Request Body:**
```json
{
  "currentPassword": "string",
  "newPassword": "string"
}
```

### Problems

#### GET /problems
Get list of problems with optional filtering.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 20)
- `difficulty` (string): Filter by difficulty (easy, medium, hard)
- `tags` (array): Filter by tags
- `search` (string): Search in title and description
- `sortBy` (string): Sort field (default: createdAt)
- `sortOrder` (string): Sort order (asc, desc)

**Response:**
```json
{
  "success": true,
  "data": {
    "problems": [
      {
        "id": "string",
        "title": "string",
        "description": "string",
        "difficulty": "easy|medium|hard",
        "timeLimit": 1000,
        "memoryLimit": 128,
        "sampleInput": "string",
        "sampleOutput": "string",
        "constraints": "string",
        "tags": ["string"],
        "totalSubmissions": 0,
        "acceptedSubmissions": 0,
        "createdBy": {
          "username": "string"
        },
        "createdAt": "2023-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "current": 1,
      "pages": 5,
      "total": 100
    }
  }
}
```

#### GET /problems/:id
Get a specific problem by ID.

**Response:**
```json
{
  "success": true,
  "data": {
    "problem": {
      "id": "string",
      "title": "string",
      "description": "string",
      "difficulty": "easy|medium|hard",
      "timeLimit": 1000,
      "memoryLimit": 128,
      "sampleInput": "string",
      "sampleOutput": "string",
      "constraints": "string",
      "tags": ["string"],
      "createdBy": {
        "username": "string"
      },
      "createdAt": "2023-01-01T00:00:00.000Z"
    }
  }
}
```

#### GET /problems/:id/stats
Get problem statistics.

**Response:**
```json
{
  "success": true,
  "data": {
    "problem": {
      "id": "string",
      "title": "string",
      "totalSubmissions": 100,
      "acceptedSubmissions": 50,
      "acceptanceRate": 50
    }
  }
}
```

#### GET /problems/tags
Get all available tags.

**Response:**
```json
{
  "success": true,
  "data": {
    "tags": ["array", "of", "strings"]
  }
}
```

#### POST /problems
Create a new problem. Requires admin authentication.

**Request Body:**
```json
{
  "title": "string",
  "description": "string",
  "difficulty": "easy|medium|hard",
  "timeLimit": 1000,
  "memoryLimit": 128,
  "testCases": [
    {
      "input": "string",
      "expectedOutput": "string",
      "isHidden": true
    }
  ],
  "sampleInput": "string",
  "sampleOutput": "string",
  "constraints": "string",
  "tags": ["string"]
}
```

#### PUT /problems/:id
Update a problem. Requires admin authentication.

#### DELETE /problems/:id
Delete a problem. Requires admin authentication.

### Submissions

#### POST /submissions
Submit code for a problem. Requires authentication.

**Request Body:**
```json
{
  "problemId": "string",
  "code": "string",
  "language": "cpp|python|java|javascript"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Code submitted successfully",
  "data": {
    "submissionId": "string",
    "status": "pending",
    "submittedAt": "2023-01-01T00:00:00.000Z"
  }
}
```

#### POST /submissions/solve
Compile and run a submission against all problem test cases, then store the final verdict. Requires authentication.

**Request Body:**
```json
{
  "problemId": "string",
  "code": "string",
  "language": "cpp|python|java|javascript"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Solution accepted and submitted",
  "data": {
    "submissionId": "string",
    "status": "completed",
    "verdict": "accepted",
    "executionTime": 120,
    "memoryUsed": 64,
    "score": 100,
    "testResults": [
      {
        "testCaseId": 0,
        "status": "passed",
        "executionTime": 50,
        "memoryUsed": 30,
        "output": "string",
        "error": ""
      }
    ],
    "completedAt": "2023-01-01T00:00:00.000Z"
  }
}
```

#### POST /submissions/run
Run code against only public/sample test cases without storing a submission. Requires authentication.

**Request Body:**
```json
{
  "problemId": "string",
  "code": "string",
  "language": "cpp|python|java|javascript"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "passed": true,
    "testResults": [
      {
        "testCaseId": 0,
        "status": "passed|failed|timeout|memory_exceeded|runtime_error|compilation_error",
        "executionTime": 50,
        "memoryUsed": 32,
        "output": "string",
        "error": "string"
      }
    ]
  }
}
```

#### GET /submissions/:id
Get submission details. Requires authentication (own submission or admin).

**Response:**
```json
{
  "success": true,
  "data": {
    "submission": {
      "id": "string",
      "code": "string",
      "language": "cpp|python|java|javascript",
      "status": "pending|running|completed|failed",
      "verdict": "accepted|wrong_answer|time_limit_exceeded|memory_limit_exceeded|runtime_error|compilation_error|internal_error",
      "executionTime": 100,
      "memoryUsed": 64,
      "score": 100,
      "testResults": [
        {
          "testCaseId": 0,
          "status": "passed|failed|timeout|memory_exceeded|runtime_error|compilation_error",
          "executionTime": 50,
          "memoryUsed": 32,
          "output": "string",
          "error": "string"
        }
      ],
      "submittedAt": "2023-01-01T00:00:00.000Z",
      "completedAt": "2023-01-01T00:00:00.000Z",
      "problem": {
        "title": "string",
        "difficulty": "easy|medium|hard"
      },
      "user": {
        "username": "string"
      }
    }
  }
}
```

#### GET /submissions/my-submissions
Get current user's submissions. Requires authentication.

**Query Parameters:**
- `page` (number): Page number
- `limit` (number): Items per page
- `problemId` (string): Filter by problem
- `verdict` (string): Filter by verdict

#### GET /submissions
Get all submissions. Requires admin authentication.

**Query Parameters:**
- `page` (number): Page number
- `limit` (number): Items per page
- `problemId` (string): Filter by problem
- `userId` (string): Filter by user
- `verdict` (string): Filter by verdict
- `status` (string): Filter by status

#### POST /submissions/:id/rejudge
Rejudge a submission. Requires admin authentication.

### Leaderboard

#### GET /leaderboard
Get global leaderboard.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 50)

**Response:**
```json
{
  "success": true,
  "data": {
    "leaderboard": [
      {
        "rank": 1,
        "username": "string",
        "totalSubmissions": 100,
        "acceptedSubmissions": 80,
        "acceptanceRate": 80,
        "joinedAt": "2023-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "current": 1,
      "pages": 10,
      "total": 500
    }
  }
}
```

#### GET /leaderboard/my-stats
Get current user's statistics. Requires authentication.

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "string",
      "username": "string",
      "email": "string",
      "role": "user",
      "totalSubmissions": 50,
      "acceptedSubmissions": 30,
      "rank": 15
    },
    "totalSubmissions": 50,
    "verdictCounts": {
      "accepted": 30,
      "wrong_answer": 15,
      "time_limit_exceeded": 3,
      "runtime_error": 2
    },
    "recentSubmissions": [
      {
        "id": "string",
        "problem": {
          "title": "string",
          "difficulty": "easy"
        },
        "verdict": "accepted",
        "submittedAt": "2023-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

#### GET /leaderboard/my-rank
Get current user's rank. Requires authentication.

#### GET /leaderboard/top-performers
Get top performers.

**Query Parameters:**
- `limit` (number): Number of top performers (default: 10)

#### GET /leaderboard/recent-activity
Get recent platform activity.

#### POST /leaderboard/update-ranks
Update all user ranks. Requires admin authentication.

## WebSocket Events

### Connection
Connect to WebSocket at `/socket.io/`

### Events

#### Client to Server

**join-user-room**
```javascript
socket.emit('join-user-room', userId);
```

**subscribe-submission**
```javascript
socket.emit('subscribe-submission', submissionId);
```

#### Server to Client

**submission-update**
```javascript
socket.on('submission-update', (data) => {
  // data contains submission status and results
});
```

**notification**
```javascript
socket.on('notification', (data) => {
  // data contains notification message and type
});
```

## Error Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 429 | Too Many Requests |
| 500 | Internal Server Error |

## Example Usage

### JavaScript/TypeScript

```javascript
// Login
const response = await fetch('/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
});

const data = await response.json();
const token = data.data.token;

// Submit code
const submissionResponse = await fetch('/api/submissions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    problemId: 'problem-id',
    code: '#include <iostream>\nint main() { return 0; }',
    language: 'cpp'
  })
});
```

### cURL

```bash
# Login
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Submit code
curl -X POST http://localhost:5001/api/submissions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"problemId":"problem-id","code":"#include <iostream>\nint main() { return 0; }","language":"cpp"}'
```

## Rate Limiting

The API implements rate limiting to prevent abuse:

- **General endpoints**: 100 requests per 15 minutes per IP
- **Authentication endpoints**: 5 requests per minute per IP
- **Code submission**: 10 submissions per minute per user

Rate limit headers are included in responses:
- `X-RateLimit-Limit`: Request limit per window
- `X-RateLimit-Remaining`: Remaining requests in current window
- `X-RateLimit-Reset`: Time when the rate limit resets

## Security Considerations

1. **Authentication**: All protected endpoints require valid JWT tokens
2. **Input Validation**: All inputs are validated and sanitized
3. **Rate Limiting**: Prevents abuse and DoS attacks
4. **CORS**: Configured for specific origins
5. **HTTPS**: Required in production
6. **Code Execution**: Runs in isolated Docker containers

## Support

For API support or questions:
1. Check the troubleshooting section in SETUP.md
2. Review error messages and status codes
3. Contact the development team
