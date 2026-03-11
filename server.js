require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// ROUTES
app.use("/api/auth", require("./routes/auth"));

// DB
mongoose.connect("mongodb://127.0.0.1:27017/dds_security")
.then(()=>console.log("✅ MongoDB Connected LOCAL"))
.catch(err=>console.log("❌ DB Error:",err.message));

// TEST
app.get("/",(req,res)=>res.send("DDS Running"));

app.listen(5000,()=>console.log("🛡️ Server running on 5000"));
