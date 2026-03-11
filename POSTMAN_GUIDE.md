# Postman API Testing Guide

## Base URL
```
http://localhost:5000
```

---

## 1. Signup Flow

### Step 1: Request Signup OTP
```
POST /api/auth/request-signup-otp
Content-Type: application/json

{
  "email": "test@example.com",
  "phone": "+919876543210"
}

Response:
{
  "success": true,
  "message": "OTP sent to your email",
  "otp": "123456"  // Only in development mode
}
```

### Step 2: Verify Signup OTP
```
POST /api/auth/verify-signup-otp
Content-Type: application/json

{
  "email": "test@example.com",
  "otp": "123456"
}

Response:
{
  "success": true,
  "message": "OTP verified successfully"
}
```

### Step 3: Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "userId": "testuser123",
  "email": "test@example.com",
  "phone": "+919876543210",
  "password": "Test@123",
  "name": "Test User"
}

Response:
{
  "success": true,
  "message": "Registration successful"
}
```

---

## 2. Login Flow

### Step 1: Request Login OTP
```
POST /api/auth/request-otp
Content-Type: application/json

{
  "contact": "test@example.com",
  "method": "email"
}

Response:
{
  "success": true,
  "message": "OTP sent via email",
  "otp": "654321"  // Only in development mode
}
```

### Step 2: Verify Login OTP
```
POST /api/auth/verify-otp
Content-Type: application/json

{
  "contact": "test@example.com",
  "otp": "654321"
}

Response:
{
  "success": true,
  "message": "OTP verified",
  "otpToken": "test@example.com"
}
```

### Step 3: Complete Login
```
POST /api/auth/login
Content-Type: application/json

{
  "userId": "test@example.com",
  "password": "Test@123",
  "otpToken": "test@example.com",
  "device": "Desktop",
  "ip": "127.0.0.1",
  "browser": "Chrome",
  "location": "India"
}

Response:
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "userId": "testuser123",
    "name": "Test User",
    "email": "test@example.com",
    "phone": "+919876543210",
    "protectedApps": [],
    "language": "en",
    "appsConfigured": false,
    "accountFrozen": false
  }
}
```

---

## 3. User Profile (Requires Auth Token)

### Get Profile
```
GET /api/user/profile
Authorization: Bearer <token>

Response:
{
  "success": true,
  "user": {
    "userId": "testuser123",
    "name": "Test User",
    "email": "test@example.com",
    "phone": "+919876543210",
    "protectedApps": [],
    "language": "en"
  }
}
```

### Update Profile
```
PUT /api/user/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "language": "hi"
}

Response:
{
  "success": true,
  "message": "Profile updated successfully"
}
```

---

## 4. Protected Apps

### Update Protected Apps
```
POST /api/user/apps
Authorization: Bearer <token>
Content-Type: application/json

{
  "apps": ["Instagram", "WhatsApp", "Facebook"]
}

Response:
{
  "success": true,
  "message": "Apps updated successfully"
}
```

---

## 5. Emergency Actions

### Emergency Logout
```
POST /api/emergency/logout
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Emergency logout successful",
  "sessionsTerminated": 3
}
```

### Freeze Account
```
POST /api/emergency/freeze
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Account frozen successfully"
}
```

### Unfreeze Account
```
POST /api/emergency/unfreeze
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Account unfrozen successfully"
}
```

---

## 6. Admin Endpoints

### Admin Login
```
POST /api/admin/login
Content-Type: application/json

{
  "email": "mdaimanshafi492@gmail.com",
  "password": "Admin@786"
}

Response:
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "admin": {
    "email": "mdaimanshafi492@gmail.com",
    "role": "admin"
  }
}
```

### Get Dashboard Stats
```
GET /api/admin/stats

Response:
{
  "success": true,
  "stats": {
    "totalUsers": 10,
    "totalLogins": 45,
    "attackAttempts": 2,
    "totalFeedback": 5
  }
}
```

### Get All Users
```
GET /api/admin/users

Response:
{
  "success": true,
  "users": [
    {
      "userId": "testuser123",
      "name": "Test User",
      "email": "test@example.com",
      "phone": "+919876543210",
      "createdAt": 1234567890,
      "lastLogin": 1234567890,
      "accountFrozen": false
    }
  ]
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Email and phone required"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

### 409 Conflict
```json
{
  "success": false,
  "message": "Email already registered"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Failed to send OTP"
}
```

---

## Testing Tips

1. **Save Token**: After login, save the token in Postman environment variable
2. **Use Variables**: Create environment for base URL and token
3. **Test Order**: Follow signup → login → protected endpoints
4. **Check Email**: Real OTPs are sent to email in production mode
5. **Console Logs**: Check server console for OTP in development mode

---

## Postman Collection

Import this collection structure:

```
DDS API
├── Auth
│   ├── Request Signup OTP
│   ├── Verify Signup OTP
│   ├── Register
│   ├── Request Login OTP
│   ├── Verify Login OTP
│   └── Login
├── User
│   ├── Get Profile
│   ├── Update Profile
│   └── Update Apps
├── Emergency
│   ├── Emergency Logout
│   ├── Freeze Account
│   └── Unfreeze Account
└── Admin
    ├── Admin Login
    ├── Get Stats
    └── Get Users
```

---

**Happy Testing! 🚀**
