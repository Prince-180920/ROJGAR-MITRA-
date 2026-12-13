import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, '..', 'database.json');

function readDB() {
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    return {
      jobs: Array.isArray(parsed.jobs) ? parsed.jobs : [],
      tools: Array.isArray(parsed.tools) ? parsed.tools : [],
      sosLogs: Array.isArray(parsed.sosLogs) ? parsed.sosLogs : []
    };
  } catch {
    return { jobs: [], tools: [], sosLogs: [] };
  }
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// সব জব দেখা
router.get('/', (req, res) => {
  res.json(readDB().jobs);
});

// নতুন জব পোস্ট করা
router.post('/', (req, res) => {
  const db = readDB();
  const newJob = {
    id: Date.now(),
    verified: true,
    appliedUsers: [],
    ...req.body
  };
  db.jobs.unshift(newJob);
  writeDB(db);
  res.status(201).json(newJob);
});

// ভুল জব ডিলিট করা
router.delete('/:id', (req, res) => {
  const db = readDB();
  const targetId = String(req.params.id);
  db.jobs = db.jobs.filter((job) => String(job.id) !== targetId);
  writeDB(db);
  res.json({ success: true });
});


router.post('/:id/apply', (req, res) => {
  const db = readDB();
  const job = db.jobs.find((j) => String(j.id) === String(req.params.id));
  if (!job) return res.status(404).json({ error: 'Job not found' });

  if (!Array.isArray(job.appliedUsers)) job.appliedUsers = [];
  if (!job.appliedUsers.some((u) => u.phone === req.body.phone)) {
    job.appliedUsers.push({
      ...req.body,
      appliedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    writeDB(db);
  }
  res.json({ success: true, job });
});

export default router;