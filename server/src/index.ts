import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import videoRoutes from './routes/videoRoutes';
import transcriptRoutes from './routes/transcriptRoutes';
import editRoutes from './routes/editRoutes';

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Ensure required directories exist
const dirs = ['uploads', 'outputs', 'transcripts'];
dirs.forEach(dir => {
  const fullPath = path.join(__dirname, '..', dir);
  if (!fs.existsSync(fullPath)) fs.mkdirSync(fullPath, { recursive: true });
});

// Serve static video files
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));
app.use('/outputs', express.static(path.join(__dirname, '..', 'outputs')));

// Routes
app.use('/api', videoRoutes);
app.use('/api', transcriptRoutes);
app.use('/api', editRoutes);

// Health check
app.get('/health', (_req, res) => res.json({ status: 'OK' }));

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

export default app;