# DDS - Complete Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment
Create `backend/.env` file (already exists with your credentials)

### 3. Start Server
```bash
cd backend
node server.js
```

### 4. Open Frontend
Open `frontend/index.html` in your browser

---

## System Configuration

### MongoDB Atlas
- **URI**: mongodb+srv://hb495639_db_user:GTEws59TtI1KcsRO@cluster0.mo6zdrm.mongodb.net/dds_security
- **Status**: Connected ✅

### Email Configuration
- **Service**: Gmail
- **Email**: mdaimanshafi492@gmail.com
- **Status**: Configured ✅

### Admin Credentials
- **Email**: mdaimanshafi492@gmail.com
- **Password**: Admin@786

---

## Features

1. **Two-Step Authentication**
   - OTP via Email
   - Password verification
   - JWT token based sessions

2. **Fraud Detection**
   - New device detection
   - Location tracking
   - Multiple login attempt monitoring

3. **Emergency Logout**
   - Logout from all devices
   - Account freeze option
   - Security alerts

4. **Admin Dashboard**
   - User management
   - System statistics
   - Activity monitoring

---

## API Endpoints

### Authentication
- `POST /api/auth/request-signup-otp` - Request OTP for signup
- `POST /api/auth/verify-signup-otp` - Verify signup OTP
- `POST /api/auth/register` - Register new user
- `POST /api/auth/request-otp` - Request login OTP
- `POST /api/auth/verify-otp` - Verify login OTP
- `POST /api/auth/login` - Complete login
- `POST /api/auth/logout` - Logout user

### User
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update profile
- `GET /api/user/sessions` - Get active sessions
- `POST /api/user/apps` - Update protected apps

### Emergency
- `POST /api/emergency/logout` - Emergency logout
- `POST /api/emergency/freeze` - Freeze account
- `POST /api/emergency/unfreeze` - Unfreeze account

### Admin
- `POST /api/admin/login` - Admin login
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/users` - Get all users
- `GET /api/admin/reports` - Get reports
- `GET /api/admin/feedback` - Get feedback
- `GET /api/admin/attacks` - Get attack logs

---

## Testing

### Signup Flow
1. Open `frontend/index.html`
2. Click "Get Started"
3. Fill registration form
4. OTP will be sent to your email
5. Enter OTP to verify
6. Account created successfully

### Login Flow
1. Click "Login"
2. Enter email/phone/userId
3. Enter password
4. OTP sent to email
5. Enter OTP
6. Login successful

### Admin Panel
1. Open `frontend/admin.html`
2. Login with mdaimanshafi492@gmail.com / Admin@786
3. View dashboard and manage users

---

## Tech Stack

**Backend**
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT Authentication
- Nodemailer
- Bcrypt

**Frontend**
- HTML5
- CSS3
- Vanilla JavaScript
- Responsive Design

**Database**
- MongoDB Atlas (Cloud)

---

## Troubleshooting

### MongoDB Connection Error
- Check internet connection
- Verify MongoDB URI in .env
- System will fallback to in-memory storage

### Email OTP Not Received
- Check spam folder
- Verify email configuration in .env
- Check server console for errors

### Login Failed
- Ensure you completed signup first
- Use correct email/phone/userId
- Password is case-sensitive

---

## File Structure

```
DDS/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── data/
│   │   └── store.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── freezeMiddleware.js
│   ├── models/
│   │   ├── userModel.js
│   │   ├── userSchema.js
│   │   ├── sessionModel.js
│   │   └── sessionSchema.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── user.js
│   │   ├── emergency.js
│   │   ├── admin.js
│   │   └── chatbot.js
│   ├── services/
│   │   ├── authService.js
│   │   ├── sessionService.js
│   │   ├── fraudService.js
│   │   └── notificationService.js
│   ├── .env
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── scripts/
│   │   ├── config.js
│   │   ├── auth.js
│   │   ├── landing.js
│   │   ├── dashboard.js
│   │   ├── apps.js
│   │   ├── admin.js
│   │   ├── emergency.js
│   │   └── chatbot.js
│   ├── styles/
│   │   ├── main.css
│   │   ├── landing.css
│   │   ├── dashboard.css
│   │   └── admin.css
│   ├── index.html
│   ├── dashboard.html
│   ├── admin.html
│   ├── apps.html
│   └── [other pages]
└── README.md
```

---

## Production Deployment

### Backend
1. Deploy to Heroku/Render/AWS
2. Set environment variables
3. Configure MongoDB Atlas whitelist
4. Enable HTTPS

### Frontend
1. Deploy to Netlify/Vercel
2. Update API URLs in config.js
3. Enable CORS on backend

---

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- OTP verification
- Session management
- Fraud detection
- Account freeze mechanism
- Emergency logout
- Activity logging

---

## Support

For issues or questions:
1. Check server console for errors
2. Verify all configurations in .env
3. Test with Postman for API debugging
4. Check MongoDB Atlas dashboard for data

---

**System Status: Production Ready ✅**
