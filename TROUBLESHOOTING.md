# 🔧 Troubleshooting - Dashboard Navigation Not Working

## Problem
The dashboard navigation (📊 Dashboard, 📱 Protected Apps, etc.) is not working.

## Root Cause
You need to be **logged in** to access the dashboard pages. The system requires authentication.

## Solution - Follow These Steps

### Step 1: Start Backend Server
```bash
cd backend
npm start
```

**Expected output:**
```
✅ MongoDB Connected
🛡️ Server running on 5000
```

### Step 2: Open Frontend
Open `frontend/index.html` in your browser

### Step 3: Check System Status
Open browser console (Press F12) and you'll see:
```
🛡️ DDS System Status Check
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Authentication Status
2. Backend Connection
3. Protection Manager
4. Current Page
5. Navigation Status
6. Quick Actions
```

### Step 4: Sign Up / Login

#### Option A: New User (Sign Up)
1. Click **"Get Started"** button on homepage
2. Fill in:
   - Name
   - Email
   - Phone
   - Password
3. Click "Request OTP"
4. Check your email for OTP code
5. Enter OTP and click "Verify & Register"
6. Account created! ✅

#### Option B: Existing User (Login)
1. Click **"Login"** button on homepage
2. Enter email or phone
3. Click "Request OTP"
4. Check email for OTP
5. Enter OTP
6. Enter password
7. Click "Login"
8. Logged in! ✅

### Step 5: Select Apps to Protect
After login, you'll be redirected to:
1. **Apps Selection Page**
2. Select apps you want to protect (Gmail, Facebook, etc.)
3. Click **"Save Changes"**
4. Protection activated! ✅

### Step 6: Access Dashboard
Now you can access:
- 📊 Dashboard
- 📱 Protected Apps
- 📋 Activity
- 🔐 Sessions
- ⚙️ Settings
- ❓ Help

## Quick Console Commands

Open browser console (F12) and use these:

```javascript
// Check system status
checkStatus()

// Clear all data and restart
clearData()

// Go to dashboard (if logged in)
goToDashboard()

// Test login flow
testLogin()
```

## Common Issues & Fixes

### Issue 1: Backend Not Running
**Symptom:** "❌ Backend is NOT running" in console

**Fix:**
```bash
cd backend
npm install
npm start
```

### Issue 2: MongoDB Not Connected
**Symptom:** "❌ DB Error" in backend console

**Fix:**
```bash
# Windows
net start MongoDB

# Mac/Linux
brew services start mongodb-community
```

### Issue 3: Not Logged In
**Symptom:** "⚠️ Not logged in - Dashboard navigation disabled"

**Fix:**
1. Go to homepage (index.html)
2. Click "Get Started"
3. Complete signup/login
4. Then access dashboard

### Issue 4: Token Expired
**Symptom:** Redirected to login page

**Fix:**
```javascript
// In console
clearData()
// Then login again
```

### Issue 5: Stuck on Apps Page
**Symptom:** Can't proceed after login

**Fix:**
1. Select at least 1 app
2. Click "Save Changes"
3. Wait for confirmation
4. You'll be redirected to dashboard

## Verification Checklist

After following steps, verify:

- [ ] Backend server is running (port 5000)
- [ ] MongoDB is connected
- [ ] You can see homepage (index.html)
- [ ] You can click "Get Started"
- [ ] You receive OTP email
- [ ] You can complete signup
- [ ] You can select apps
- [ ] You can access dashboard
- [ ] Navigation links work

## Test Flow

### Complete Test (5 minutes)

1. **Start Backend**
   ```bash
   cd backend && npm start
   ```

2. **Open Frontend**
   ```bash
   open frontend/index.html
   ```

3. **Sign Up**
   - Click "Get Started"
   - Fill form
   - Verify OTP
   - Register

4. **Select Apps**
   - Choose 2-3 apps
   - Save changes

5. **Access Dashboard**
   - Click "📊 Dashboard"
   - See security score
   - View protected apps

6. **Test Navigation**
   - Click "📱 Protected Apps" ✅
   - Click "📋 Activity" ✅
   - Click "🔐 Sessions" ✅
   - Click "⚙️ Settings" ✅

## Still Not Working?

### Debug Steps

1. **Check Console for Errors**
   ```javascript
   // Press F12, go to Console tab
   // Look for red error messages
   ```

2. **Check Network Tab**
   ```javascript
   // Press F12, go to Network tab
   // Try to navigate
   // Check if API calls are failing
   ```

3. **Verify Authentication**
   ```javascript
   // In console
   console.log('Token:', localStorage.getItem('dds_token'));
   console.log('User:', localStorage.getItem('dds_user'));
   ```

4. **Test Backend Directly**
   ```bash
   # In terminal
   curl http://localhost:5000
   # Should return: "DDS API RUNNING"
   ```

### Reset Everything

If nothing works, reset:

```javascript
// In browser console
localStorage.clear();
sessionStorage.clear();
location.reload();
```

Then start from Step 1 again.

## Expected Behavior

### When NOT Logged In
- ❌ Dashboard links don't work
- ❌ Redirected to login page
- ⚠️ Alert: "Please login to access this page"

### When Logged In
- ✅ Dashboard links work
- ✅ Can navigate freely
- ✅ See your data

## Contact Support

If you've tried everything and it still doesn't work:

1. Check `SETUP_GUIDE.md` for detailed setup
2. Check `QUICK_START.md` for quick start
3. Review `README.md` for overview

## Summary

**The dashboard navigation requires authentication!**

1. ✅ Start backend
2. ✅ Open frontend
3. ✅ Sign up / Login
4. ✅ Select apps
5. ✅ Access dashboard
6. ✅ Navigation works!

---

**Remember:** You MUST be logged in to access dashboard pages! 🔐
