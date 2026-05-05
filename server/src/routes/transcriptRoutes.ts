import express, { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = express.Router();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(__dirname, '../../transcripts'));
  },
  filename: (_req, file, cb) => {
    cb(null, file.originalname);
  }
});

const upload = multer({ storage });

// POST /api/upload-transcript
router.post('/upload-transcript', upload.single('transcript'), (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No transcript uploaded' });
  }

  try {
    const content = fs.readFileSync(req.file.path, 'utf-8');
    const parsed = JSON.parse(content);

    if (!parsed.video_id || !parsed.words || !Array.isArray(parsed.words)) {
      return res.status(400).json({ error: 'Invalid transcript format' });
    }

    res.json({
      message: 'Transcript uploaded successfully',
      video_id: parsed.video_id,
      word_count: parsed.words.length
    });
  } catch (err) {
    res.status(400).json({ error: 'Failed to parse transcript JSON' });
  }
});

// GET /api/transcript/:videoId
router.get('/transcript/:videoId', (req: Request, res: Response) => {
  const transcriptDir = path.join(__dirname, '../../transcripts');
  const files = fs.readdirSync(transcriptDir);

  // Find transcript file matching the videoId
  let found = null;
  for (const file of files) {
    if (!file.endsWith('.json')) continue;
    const content = fs.readFileSync(path.join(transcriptDir, file), 'utf-8');
    const parsed = JSON.parse(content);
    if (parsed.video_id === req.params.videoId) {
      found = parsed;
      break;
    }
  }

  if (!found) {
    return res.status(404).json({ error: 'Transcript not found' });
  }

  res.json(found);
});

export default router;