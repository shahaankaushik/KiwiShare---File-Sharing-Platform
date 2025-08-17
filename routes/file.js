const express = require('express');
const multer = require('multer');
const path = require('path');
const auth = require('../middleware/auth');
const File = require('../models/File');

const router = express.Router();

// Configure Multer for local storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // make sure you have an "uploads" folder in project root
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

// Upload endpoint (protected)
router.post('/upload', auth, upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  // Save file metadata to DB
  const fileDoc = new File({
    filename: req.file.filename,
    originalname: req.file.originalname,
    mimetype: req.file.mimetype,
    size: req.file.size,
    path: req.file.path, // local path instead of S3 URL
    user: req.user.userId
  });

  await fileDoc.save();

  res.json({
    message: 'File uploaded successfully',
    file: fileDoc
  });
});

// List files for the logged-in user
router.get('/my', auth, async (req, res) => {
  const files = await File.find({ user: req.user.userId }).sort({ createdAt: -1 });
  res.json(files);
});

// Download file by ID (serve from local uploads folder)
router.get('/download/:id', async (req, res) => {
  const file = await File.findById(req.params.id);
  if (!file) return res.status(404).json({ message: 'File not found' });

  res.download(file.path, file.originalname); // send file as download
});

module.exports = router;
