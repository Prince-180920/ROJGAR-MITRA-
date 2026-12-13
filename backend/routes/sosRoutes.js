import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, '..', 'database.json');

router.post('/trigger', (req, res) => {
  const alertData = {
    id: Date.now(),
    user: req.body.user || 'Worker',
    phone: req.body.phone || 'Unknown',
    location: req.body.location || 'Kolkata, WB',
    time: new Date().toISOString()
  };

  try {
    const db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    if (!Array.isArray(db.sosLogs)) db.sosLogs = [];
    db.sosLogs.unshift(alertData);
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } catch {}

  res.json({
    success: true,
    helpline: '112 / 1800-345-6789',
    alert: alertData
  });
});

export default router;