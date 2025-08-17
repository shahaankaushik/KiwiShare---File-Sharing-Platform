const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

const authRoutes = require('./routes/auth');
const auth = require('./middleware/auth');
const fileRoutes = require('./routes/file');

// Load environment variables (works locally)
dotenv.config();

const app = express();

// Render sets the port dynamically, fallback to 5000 for local
const PORT = process.env.PORT || 5000;

// MongoDB URI from environment variable
const MONGO_URI = process.env.MONGODB_URL;

if (!MONGO_URI) {
  console.error("❌ Missing MONGODB_URL environment variable");
  process.exit(1);
}

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/files', fileRoutes);

app.get('/api/protected', auth, (req, res) => {
  res.json({ message: 'This is a protected route', user: req.user });
});

app.get("/", (req, res) => {
  res.send("🚀 KiwiShare backend is running!");
});

app.get("/api/ping", (req, res) => {
  res.json({ message: "pong" });
});

// Database connection
async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  }
}

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 KiwiShare backend listening on port ${PORT}`);
  });
});
