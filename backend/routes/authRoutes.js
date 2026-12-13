import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, '..', 'database.json');

const otpStore = new Map();

function readDB() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      return { users: [], jobs: [], tools: [], reels: [], sosLogs: [] };
    }
    const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      jobs: Array.isArray(parsed.jobs) ? parsed.jobs : [],
      tools: Array.isArray(parsed.tools) ? parsed.tools : [],
      reels: Array.isArray(parsed.reels) ? parsed.reels : [],
      sosLogs: Array.isArray(parsed.sosLogs) ? parsed.sosLogs : []
    };
  } catch {
    return { users: [], jobs: [], tools: [], reels: [], sosLogs: [] };
  }
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

function normalizePhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  return digits.slice(-10);
}

// ১. নম্বর দিলে নতুন র‍্যান্ডম ৪-সংখ্যার OTP পাঠানো
router.post('/send-otp', (req, res) => {
  const clean10 = normalizePhone(req.body.phone);
  if (clean10.length !== 10) {
    return res.status(400).json({ error: 'Invalid 10-digit phone number' });
  }

  const generatedOtp = String(Math.floor(1000 + Math.random() * 9000));
  otpStore.set(clean10, generatedOtp);

  console.log(`[OTP] +91 ${clean10} -> ${generatedOtp}`);

  res.json({
    success: true,
    demoOtp: generatedOtp
  });
});

// ২. OTP যাচাই করা ও users / jobs / reels থেকে পুরনো অ্যাকাউন্ট খুঁজে বের করা
router.post('/verify-otp', (req, res) => {
  const clean10 = normalizePhone(req.body.phone);
  const enteredOtp = String(req.body.otp || '').trim();
  const savedOtp = otpStore.get(clean10);

  if (!savedOtp || savedOtp !== enteredOtp) {
    return res.status(400).json({ error: 'Invalid OTP! Please enter the exact code.' });
  }

  otpStore.delete(clean10);
  const db = readDB();

  // প্রথমে users লিস্টে খোঁজা
  let existingUser = db.users.find(
    (u) => normalizePhone(u.phone) === clean10
  );

  // যদি users লিস্টে না থাকে, তবে পুরনো jobs বা reels থেকে তথ্য নিয়ে প্রোফাইল বানিয়ে নেওয়া
  if (!existingUser) {
    const oldReel = db.reels.find((r) => normalizePhone(r.ownerPhone) === clean10);
    const oldJob = db.jobs.find(
      (j) => normalizePhone(j.ownerPhone) === clean10 || normalizePhone(j.phone) === clean10
    );

    if (oldReel || oldJob) {
      existingUser = {
        id: Date.now(),
        name: oldReel?.worker || oldJob?.company || 'Verified User',
        phone: `+91 ${clean10}`,
        role: oldJob ? 'employer' : 'worker',
        skill: oldReel?.skill || 'General Worker',
        location: 'Kolkata'
      };
      db.users.push(existingUser);
      writeDB(db);
    }
  }

  if (existingUser) {
    return res.json({
      verified: true,
      isExisting: true,
      user: existingUser
    });
  }

  return res.json({
    verified: true,
    isExisting: false
  });
});

// ৩. নতুন ইউজার হলে প্রোফাইল সেভ করা
router.post('/register', (req, res) => {
  const clean10 = normalizePhone(req.body.phone);
  const db = readDB();

  let existingUser = db.users.find(
    (u) => normalizePhone(u.phone) === clean10
  );
  if (existingUser) {
    return res.json({ user: existingUser });
  }

  const newUser = {
    id: Date.now(),
    name: req.body.name,
    phone: `+91 ${clean10}`,
    role: req.body.role || 'worker',
    skill: req.body.skill || 'General Worker',
    location: req.body.location || 'Kolkata'
  };
  db.users.push(newUser);
  writeDB(db);
  res.status(201).json({ user: newUser });
});

export default router;