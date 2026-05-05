import { saveVideoMapping } from '../services/videoRegistry';
import express, { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = express.Router();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (_req, file, cb) => {
    cb(null, file.originalname);
  }
});

const upload = multer({ storage });

// POST /api/upload-video
router.post('/upload-video', upload.single('video'), (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No video uploaded' });
  }

  // Frontend sends 'videoId' (not 'video_id') — fixed here
  const videoId = req.body.videoId || req.body.video_id || 'sample_001';
  saveVideoMapping(videoId, req.file.filename);

  res.json({
    message: 'Video uploaded successfully',
    filename: req.file.filename,
    videoId: videoId,
    path: `/uploads/${req.file.filename}`
  });
});

// POST /api/reregister-video — re-link already-uploaded file to a video_id
router.post('/reregister-video', (req: Request, res: Response) => {
  const { videoId, filename } = req.body;
  if (!videoId || !filename) {
    return res.status(400).json({ error: 'videoId and filename required' });
  }
  saveVideoMapping(videoId, filename);
  res.json({ message: 'Video re-registered', videoId, filename });
});

// GET /api/video/:filename
router.get('/video/:filename', (req: Request<{ filename: string }>, res: Response) => {
  const filePath = path.join(__dirname, '../../uploads', req.params.filename);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Video not found' });
  }
  res.sendFile(filePath);
});

// GET /api/output/:filename
router.get('/output/:filename', (req: Request<{ filename: string }>, res: Response) => {
  const filePath = path.join(__dirname, '../../outputs', req.params.filename);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Output video not found' });
  }
  res.sendFile(filePath);
});

export default router;