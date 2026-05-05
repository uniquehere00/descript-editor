import React, { useRef } from 'react';

interface VideoPlayerProps {
  title: string;
  src: string;
  highlight?: boolean;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ title, src, highlight }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  return (
    <div style={{
      flex: 1,
      minWidth: '280px',
      border: highlight ? '2px solid #28a745' : '1px solid #dee2e6',
      borderRadius: '10px',
      overflow: 'hidden',
      backgroundColor: '#000'
    }}>
      <div style={{
        padding: '10px 14px',
        backgroundColor: highlight ? '#28a745' : '#343a40',
        color: '#fff',
        fontSize: '13px',
        fontWeight: 600
      }}>
        {title}
      </div>
      <video
        ref={videoRef}
        src={src}
        controls
        style={{ width: '100%', display: 'block', maxHeight: '260px' }}
      />
    </div>
  );
};

export default VideoPlayer;