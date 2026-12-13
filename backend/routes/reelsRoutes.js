import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, '..', 'database.json');
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'reels');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const DEFAULT_REELS = [
  {
    id: 1,
    worker: 'Bikash Das',
    skill: 'House Wiring & Inverter Setup',
    duration: '15 sec',
    ownerPhone: 'system',
    videoUrl: ''
  },
  {
    id: 2,
    worker: 'Suman Mondal',
    skill: 'Tile Cutting & Marble Fitting',
    duration: '20 sec',
    ownerPhone: 'system',
    videoUrl: ''
  }
];

function readDB() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const init = { jobs: [], tools: [], sosLogs: [], reels: DEFAULT_REELS };
      fs.writeFileSync(DB_FILE, JSON.stringify(init, null, 2));
      return init;
    }
    const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    return {
      jobs: Array.isArray(parsed.jobs) ? parsed.jobs : [],
      tools: Array.isArray(parsed.tools) ? parsed.tools : [],
      sosLogs: Array.isArray(parsed.sosLogs) ? parsed.sosLogs : [],
      reels:
        Array.isArray(parsed.reels) && parsed.reels.length > 0
          ? parsed.reels
          : DEFAULT_REELS
    };
  } catch {
    return { jobs: [], tools: [], sosLogs: [], reels: DEFAULT_REELS };
  }
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// সব রিলস দেখা (যেকোনো ইউজার দেখতে পাবে)
router.get('/', (req, res) => {
  res.json(readDB().reels);
});


router.post('/upload-file', (req, res) => {
  try {
    const ext = String(req.query.ext || '.mp4').replace(/[^a-zA-Z0-9.]/g, '') || '.mp4';
    const fileName = `reel_${Date.now()}${ext.startsWith('.') ? ext : '.' + ext}`;
    const filePath = path.join(UPLOAD_DIR, fileName);
    const writeStream = fs.createWriteStream(filePath);

    req.pipe(writeStream);

    writeStream.on('finish', () => {
      const db = readDB();
      const newReel = {
        id: Date.now(),
        worker: decodeURIComponent(String(req.query.worker || 'Verified Worker')),
        skill: decodeURIComponent(String(req.query.skill || 'General Work')),
        duration: '15 sec',
        ownerPhone: decodeURIComponent(String(req.query.ownerPhone || '')).trim(),
        videoUrl: `https://rojgar-mitra-1.onrender.com/uploads/reels/${fileName}`,
      };

      db.reels.unshift(newReel);
      writeDB(db);
      res.status(201).json(newReel);
    });

    writeStream.on('error', (err) => {
      console.error('Stream write error:', err);
      res.status(500).json({ error: 'Video stream failed' });
    });
  } catch (err) {
    console.error('Reel upload error:', err);
    res.status(500).json({ error: 'Failed to save video' });
  }
});


router.delete('/:id', (req, res) => {
  const db = readDB();
  const requesterPhone = String(req.query.phone || '').trim();
  const target = db.reels.find((r) => String(r.id) === String(req.params.id));

  if (!target) return res.status(404).json({ error: 'Not found' });

  if (
    target.ownerPhone &&
    target.ownerPhone !== 'system' &&
    target.ownerPhone !== requesterPhone
  ) {
    return res
      .status(403)
      .json({ error: 'Only the uploader can delete this video' });
  }

  if (target.videoUrl && target.videoUrl.includes('/uploads/reels/')) {
    const fileName = target.videoUrl.split('/uploads/reels/')[1];
    const filePath = path.join(UPLOAD_DIR, fileName);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch {}
    }
  }

  db.reels = db.reels.filter((r) => String(r.id) !== String(req.params.id));
  writeDB(db);
  res.json({ success: true });
});

export default router;