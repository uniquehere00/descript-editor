import React, { useState, useRef } from 'react';
import { Transcript } from './types/transcript';
import { uploadVideo, uploadTranscript, fetchTranscript, generateEdit } from './api/editorApi';
import TranscriptEditor from './components/TranscriptEditor';
import VideoPlayer from './components/VideoPlayer';
import { useTranscript } from './hooks/useTranscript';

const SERVER = 'http://localhost:5000';

function App() {
  const [videoFilename, setVideoFilename] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<Transcript | null>(null);
  const [outputVideoUrl, setOutputVideoUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string>('');

  const videoInputRef = useRef<HTMLInputElement>(null);
  const transcriptInputRef = useRef<HTMLInputElement>(null);

  const {
    deletedWordIds,
    toggleWord,
    restoreAll,
    deletedCount,
    finalDuration,
    originalDuration,
  } = useTranscript(transcript);

  // Upload video handler — sends videoId so backend registry links them
  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatus('Uploading video...');
    setError(null);
    try {
      // Use transcript's video_id if already loaded, otherwise default
      const videoId = transcript?.video_id || 'sample_001';
      const res = await uploadVideo(file, videoId);
      setVideoFilename(res.filename);
      setStatus('✅ Video uploaded: ' + res.filename);
    } catch {
      setError('Failed to upload video');
      setStatus('');
    }
  };

  // Upload + load transcript handler
  const handleTranscriptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatus('Uploading transcript...');
    setError(null);
    try {
      const uploadRes = await uploadTranscript(file);
      const transcriptData = await fetchTranscript(uploadRes.video_id);
      setTranscript(transcriptData);
      setStatus(`✅ Transcript loaded: ${transcriptData.words.length} words`);

      // If video is already uploaded, re-register it under the correct video_id
      if (videoFilename) {
        setStatus(`✅ Transcript loaded. Re-linking video to ID: ${transcriptData.video_id}...`);
        try {
          const reRegisterRes = await fetch(`${SERVER}/api/reregister-video`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              videoId: transcriptData.video_id,
              filename: videoFilename
            })
          });
          if (reRegisterRes.ok) {
            setStatus(`✅ Transcript loaded: ${transcriptData.words.length} words. Video linked ✓`);
          }
        } catch {
          // Non-fatal — registry link will happen on next video upload
        }
      }
    } catch {
      setError('Failed to load transcript. Check JSON format.');
      setStatus('');
    }
  };

  // Generate edited video
  const handleGenerate = async () => {
    if (!transcript) return;
    setIsGenerating(true);
    setError(null);
    setStatus('Generating edited video with ffmpeg...');
    try {
      const res = await generateEdit(transcript.video_id, Array.from(deletedWordIds));
      setOutputVideoUrl(`${SERVER}/api/output/edited_${transcript.video_id}.mp4?t=${Date.now()}`);
      setStatus(`✅ Done! Removed ${res.edit_decision.removed_ranges.length} segment(s).`);
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Generation failed');
      setStatus('');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div style={{ fontFamily: 'Georgia, serif', minHeight: '100vh', backgroundColor: '#f4f5f7' }}>

      {/* Header */}
      <div style={{
        backgroundColor: '#1a1a2e',
        color: '#fff',
        padding: '18px 32px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <span style={{ fontSize: '24px' }}>✂️</span>
        <div>
          <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 700 }}>
            Descript-Style Video Editor
          </h1>
          <p style={{ margin: 0, fontSize: '13px', opacity: 0.7 }}>
            Edit video by editing text
          </p>
        </div>
      </div>

      <div style={{ maxWidth: '960px', margin: '0 auto', padding: '24px 16px' }}>

        {/* Upload Order Hint */}
        {!transcript && !videoFilename && (
          <div style={{
            padding: '10px 16px', marginBottom: '16px',
            backgroundColor: '#fff8e1', border: '1px solid #ffe082',
            borderRadius: '6px', fontSize: '13px', color: '#7b6000'
          }}>
            💡 <strong>Tip:</strong> Upload your <strong>transcript first</strong>, then your video — this ensures they get linked automatically.
          </div>
        )}

        {/* Upload Section */}
        <div style={{
          display: 'flex',
          gap: '16px',
          marginBottom: '24px',
          flexWrap: 'wrap'
        }}>
          {/* Transcript Upload — moved to step 1 */}
          <div style={{
            flex: 1, minWidth: '260px',
            backgroundColor: '#fff',
            border: transcript ? '2px solid #28a745' : '1px solid #dee2e6',
            borderRadius: '10px',
            padding: '20px'
          }}>
            <h3 style={{ margin: '0 0 8px', fontSize: '15px' }}>1. Upload Transcript JSON</h3>
            <p style={{ color: '#888', fontSize: '13px', margin: '0 0 12px' }}>
              Word-level timestamped transcript (see sample format)
            </p>
            <input
              ref={transcriptInputRef}
              type="file"
              accept=".json"
              onChange={handleTranscriptUpload}
              style={{ display: 'none' }}
            />
            <button
              onClick={() => transcriptInputRef.current?.click()}
              style={{
                padding: '10px 18px',
                backgroundColor: transcript ? '#28a745' : '#6c757d',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 600
              }}
            >
              {transcript ? `✅ ${transcript.words.length} words loaded` : '📄 Choose Transcript'}
            </button>
            {transcript && (
              <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#28a745' }}>
                Video ID: <strong>{transcript.video_id}</strong>
              </p>
            )}
          </div>

          {/* Video Upload — now step 2 */}
          <div style={{
            flex: 1, minWidth: '260px',
            backgroundColor: '#fff',
            border: videoFilename ? '2px solid #28a745' : '1px solid #dee2e6',
            borderRadius: '10px',
            padding: '20px'
          }}>
            <h3 style={{ margin: '0 0 8px', fontSize: '15px' }}>2. Upload Video</h3>
            <p style={{ color: '#888', fontSize: '13px', margin: '0 0 12px' }}>
              MP4 recommended.{' '}
              {transcript
                ? <>Will be linked to ID: <strong>{transcript.video_id}</strong></>
                : 'Upload transcript first to auto-link.'}
            </p>
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              onChange={handleVideoUpload}
              style={{ display: 'none' }}
            />
            <button
              onClick={() => videoInputRef.current?.click()}
              style={{
                padding: '10px 18px',
                backgroundColor: videoFilename ? '#28a745' : '#007bff',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 600
              }}
            >
              {videoFilename ? '✅ ' + videoFilename : '📂 Choose Video'}
            </button>
          </div>
        </div>

        {/* Status / Error */}
        {status && (
          <div style={{
            padding: '10px 16px', marginBottom: '16px',
            backgroundColor: '#e8f5e9', border: '1px solid #c8e6c9',
            borderRadius: '6px', fontSize: '14px', color: '#2e7d32'
          }}>
            {status}
          </div>
        )}
        {error && (
          <div style={{
            padding: '10px 16px', marginBottom: '16px',
            backgroundColor: '#ffebee', border: '1px solid #ffcdd2',
            borderRadius: '6px', fontSize: '14px', color: '#c62828'
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Video Players */}
        {(videoFilename || outputVideoUrl) && (
          <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
            {videoFilename && (
              <VideoPlayer
                title="📹 Original Video"
                src={`${SERVER}/uploads/${videoFilename}`}
              />
            )}
            {outputVideoUrl && (
              <VideoPlayer
                title="✅ Edited Video"
                src={outputVideoUrl}
                highlight
              />
            )}
          </div>
        )}

        {/* Transcript Editor */}
        {transcript && (
          <div style={{
            backgroundColor: '#fff',
            border: '1px solid #dee2e6',
            borderRadius: '10px',
            overflow: 'hidden'
          }}>
            <TranscriptEditor
              transcript={transcript}
              deletedWordIds={deletedWordIds}
              onToggleWord={toggleWord}
              onRestoreAll={restoreAll}
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
              deletedCount={deletedCount}
              originalDuration={originalDuration}
              finalDuration={finalDuration}
            />
          </div>
        )}

        {/* Instructions if nothing loaded yet */}
        {!transcript && (
          <div style={{
            textAlign: 'center', padding: '48px 24px',
            backgroundColor: '#fff', borderRadius: '10px',
            border: '2px dashed #dee2e6', color: '#aaa'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>✂️</div>
            <p style={{ fontSize: '16px', margin: 0 }}>
              Upload a transcript JSON then a video to start editing
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;