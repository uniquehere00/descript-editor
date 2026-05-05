import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { buildEditDecision } from '../services/editDecisionService';
import { generateEditedVideo } from '../services/ffmpegService';
import { getVideoFilename } from '../services/videoRegistry';

const router = express.Router();

router.post('/generate-edit', async (req: Request, res: Response) => {
  const { video_id, removed_word_ids } = req.body;

  if (!video_id || !removed_word_ids || !Array.isArray(removed_word_ids)) {
    return res.status(400).json({ error: 'video_id and removed_word_ids are required' });
  }

  try {
    const transcriptDir = path.join(__dirname, '../../transcripts');
    const files = fs.readdirSync(transcriptDir);
    let transcript = null;

    for (const file of files) {
      if (!file.endsWith('.json')) continue;
      const content = fs.readFileSync(path.join(transcriptDir, file), 'utf-8');
      const parsed = JSON.parse(content);
      if (parsed.video_id === video_id) {
        transcript = parsed;
        break;
      }
    }

    if (!transcript) {
      return res.status(404).json({ error: 'Transcript not found for this video' });
    }

    const editDecision = buildEditDecision(
      video_id,
      transcript.words,
      removed_word_ids,
      transcript.clip_start,
      transcript.clip_end
    );

    const decisionPath = path.join(__dirname, '../../outputs', `edit_decision_${video_id}.json`);
    fs.writeFileSync(decisionPath, JSON.stringify(editDecision, null, 2));

    if (editDecision.kept_ranges.length === 0) {
      return res.status(400).json({ error: 'No content left after removals' });
    }

    const uploadsDir = path.join(__dirname, '../../uploads');
    const registeredFilename = getVideoFilename(video_id);
    const sourceFilename = registeredFilename || transcript.source_video;
    const sourceVideo = path.join(uploadsDir, sourceFilename);

    console.log('Looking for video at:', sourceVideo);
    console.log('File exists:', fs.existsSync(sourceVideo));

    if (!fs.existsSync(sourceVideo)) {
      return res.status(404).json({
        error: `Source video not found. Please re-upload your video.`,
        looked_for: sourceFilename
      });
    }

    const outputFilename = `edited_${video_id}.mp4`;
    console.log('Starting ffmpeg generation...');
    
    await generateEditedVideo(sourceVideo, editDecision.kept_ranges, outputFilename);
    
    console.log('Generation complete!');

    res.json({
      message: 'Edited video generated successfully',
      edit_decision: editDecision,
      output_video: `/outputs/${outputFilename}`,
      download_url: `http://localhost:5000/api/output/${outputFilename}`
    });

  } catch (err: any) {
    console.error('FULL ERROR:', JSON.stringify(err, null, 2));
    console.error('ERROR MESSAGE:', err.message);
    console.error('ERROR STACK:', err.stack);
    res.status(500).json({ error: err.message || 'Failed to generate edit' });
  }
});

export default router;