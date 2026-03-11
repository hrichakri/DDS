require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

// ROUTES
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");
const adminRoutes = require("./routes/admin");
const protectionRoutes = require("./routes/protection");
const emergencyRoutes = require("./routes/emergency");
const fraudTraceRoutes = require("./routes/fraudTrace");
const appProtectionRoutes = require("./routes/appProtection");
const securityRoutes = require("./routes/security");
const appsRoutes = require("./routes/apps");
const sessionRoutes = require("./routes/session");
const adminSecurityRoutes = require("./routes/adminSecurity");

const app = express();

// middleware
app.use(cors());
app.use(express.json());

// DB CONNECT
mongoose.connect(process.env.MONGODB_URI)
.then(()=>console.log("✅ MongoDB Connected"))
.catch(err=>console.log("❌ DB Error:", err.message));

// TEST
app.get("/", (req,res)=>{
    res.send("DDS API RUNNING");
});

// ================= ROUTES =================
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/protection", protectionRoutes);
app.use("/api/protection", appProtectionRoutes);
app.use("/api/emergency", emergencyRoutes);
app.use("/api/fraud-trace", fraudTraceRoutes);
app.use("/api/app-protection", appProtectionRoutes);
app.use("/api/security", securityRoutes);
app.use("/api/apps", appsRoutes);
app.use("/api/session", sessionRoutes);
app.use("/api/admin", adminSecurityRoutes);

// START
const PORT = process.env.PORT || 5000;
app.listen(PORT, ()=> console.log("🛡️ Server running on "+PORT));
