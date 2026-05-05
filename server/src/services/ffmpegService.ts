import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { TimeRange } from './editDecisionService';

const FFMPEG = 'C:\\Users\\91947\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-8.1-full_build\\bin\\ffmpeg.exe';

function runFfmpeg(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    console.log('Running ffmpeg with args:', args.join(' '));
    const proc = spawn(FFMPEG, args, {
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: false
    });
    proc.stderr.on('data', (d) => console.log('ffmpeg:', d.toString()));
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with code ${code}`));
    });
    proc.on('error', (err) => reject(err));
  });
}

export async function generateEditedVideo(
  sourceVideoPath: string,
  keptRanges: TimeRange[],
  outputFilename: string
): Promise<string> {
  const outputDir = path.join(__dirname, '../../outputs');
  const outputPath = path.join(outputDir, outputFilename);
  const segmentPaths: string[] = [];

  // Cut each kept range into a segment
  for (let i = 0; i < keptRanges.length; i++) {
    const range = keptRanges[i];
    const duration = range.end - range.start;
    const segmentPath = path.join(outputDir, `segment_${i}_${Date.now()}.mp4`);
    segmentPaths.push(segmentPath);

    await runFfmpeg([
      '-y',
      '-i', sourceVideoPath,
      '-ss', String(range.start),
      '-t', String(duration),
      '-c:v', 'libx264',
      '-c:a', 'aac',
      segmentPath
    ]);
    console.log(`Segment ${i} done`);
  }

  // If only one segment, just rename it
  if (segmentPaths.length === 1) {
    fs.renameSync(segmentPaths[0], outputPath);
  } else {
    // Write concat list and join all segments
    const listPath = path.join(outputDir, `list_${Date.now()}.txt`);
    const listContent = segmentPaths.map(p => `file '${p.replace(/\\/g, '/')}'`).join('\n');
    fs.writeFileSync(listPath, listContent);
    console.log('Concat list:', listContent);

    await runFfmpeg([
      '-y',
      '-f', 'concat',
      '-safe', '0',
      '-i', listPath,
      '-c', 'copy',
      outputPath
    ]);

    // Cleanup
    segmentPaths.forEach(p => { if (fs.existsSync(p)) fs.unlinkSync(p); });
    if (fs.existsSync(listPath)) fs.unlinkSync(listPath);
  }

  console.log('All done! Output:', outputPath);
  return outputPath;
}