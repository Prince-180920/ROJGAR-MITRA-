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

router.get('/', (req, res) => {
  res.json(readDB().tools);
});

router.post('/', (req, res) => {
  const db = readDB();
  const newTool = { id: Date.now(), ...req.body };
  db.tools.unshift(newTool);
  writeDB(db);
  res.status(201).json(newTool);
});

router.delete('/:id', (req, res) => {
  const db = readDB();
  db.tools = db.tools.filter((t) => String(t.id) !== String(req.params.id));
  writeDB(db);
  res.json({ success: true });
});

export default router;