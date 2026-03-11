# Admin Panel - Complete Guide

## 🔐 Admin Login Credentials

**Email**: `admin@dds.com` OR `mdaimanshafi492@gmail.com`  
**Password**: `Admin@123` OR `Admin@786`

## 🚀 How to Access

1. **Start Backend Server**:
   ```bash
   cd backend
   npm start
   ```

2. **Open Admin Panel**:
   - Open `frontend/admin.html` in browser
   - OR visit `http://localhost:5000/admin.html`

3. **Login**: Use credentials above

## ✅ Working Features

### 📊 Dashboard
- **Total Users**: Shows all registered users from MongoDB
- **Total Logins**: Tracks all login sessions
- **Attack Attempts**: Shows fraud detection alerts
- **Total Feedback**: User feedback count
- **Auto-refresh**: Updates every 30 seconds

### 👥 Users Management
- **View All Users**: Complete user list with details
- **Search Users**: Search by User ID, Name, Email, or Phone
- **User Status**: Active/Frozen status with color coding
- **View Details**: Click "View" button to see full user info
- **Export CSV**: Download users data as CSV file
- **Real-time Data**: Fetches from MongoDB (persistent storage)

### 📝 Reports Section
- User-submitted reports (currently empty)
- Export functionality ready

### 💬 Feedback Section
- User feedback display
- Export functionality ready

### ⚠️ Attack Logs
- **Security Alerts**: Shows all fraud detection attempts
- **Details**: Time, User ID, Type, IP, Device, Severity
- **Color Coding**: High (Red), Medium (Yellow)
- **Export CSV**: Download attack logs

## 🔄 All Working Buttons

✅ **Refresh Button**: Refreshes current section data  
✅ **Export CSV**: Downloads data as CSV file  
✅ **Search**: Real-time user search  
✅ **View User**: Shows detailed user information  
✅ **Logout**: Clears session and returns to login  
✅ **Navigation**: All sidebar links work properly

## 💾 Data Persistence

- **MongoDB Atlas**: All user data saved permanently
- **No Data Loss**: Data persists across server restarts
- **Automatic Sync**: In-memory + MongoDB dual storage
- **Last Login**: Tracks and updates on every login

## 🎯 Key Features

1. **JWT Authentication**: Secure admin access
2. **Protected Routes**: All admin APIs require valid token
3. **Real-time Updates**: Auto-refresh dashboard
4. **Search & Filter**: Find users quickly
5. **Export Data**: CSV export for users and attacks
6. **Responsive Design**: Works on all screen sizes
7. **Error Handling**: Proper error messages
8. **Session Management**: Auto-logout on token expiry

## 📈 Data Flow

```
User Signup/Login → MongoDB → Admin Panel
                  ↓
            In-Memory Cache (Fast Access)
                  ↓
            Admin Dashboard (Real-time Display)
```

## 🛠️ Technical Details

- **Backend**: Node.js + Express + MongoDB
- **Frontend**: Vanilla JavaScript (No frameworks)
- **Database**: MongoDB Atlas (Cloud)
- **Authentication**: JWT tokens
- **API Endpoints**: RESTful with proper middleware
- **Security**: Admin-only access with role verification

## ✨ All Fixed Issues

✅ Admin login working with both email options  
✅ Dashboard stats showing real data  
✅ Users table loading from MongoDB  
✅ Search functionality implemented  
✅ Export CSV working properly  
✅ View user details functional  
✅ Attack logs displaying correctly  
✅ Refresh button updates data  
✅ Navigation between sections smooth  
✅ Data persistence across restarts  
✅ Last login tracking enabled  
✅ Auto-refresh for dashboard  

## 🎉 Status: FULLY FUNCTIONAL

All features are working properly. Admin panel is production-ready!
