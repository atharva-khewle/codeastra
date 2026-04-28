import React, { useEffect, useRef, useState } from 'react';
import { FaceDetectionService, CheatingEvent } from '../services/FaceDetectionService';

const FaceMonitor: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cheatingEvents, setCheatingEvents] = useState<CheatingEvent[]>([]);
  const faceDetectionService = useRef<FaceDetectionService | null>(null);

  useEffect(() => {
    faceDetectionService.current = new FaceDetectionService((event) => {
      setCheatingEvents(prev => [...prev, event]);
    });
    
    if (videoRef.current) {
      faceDetectionService.current.startVideo(videoRef.current)
        .catch(error => console.error('Failed to start video:', error));
    }

    return () => {
      if (faceDetectionService.current) {
        faceDetectionService.current.stopVideo();
      }
    };
  }, []);

  return (
    <div style={{ position: 'relative' }}>
      <div style={{ position: 'relative' }}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{
            width: '640px',
            height: '480px',
          }}
        />
      </div>
      <div style={{ marginTop: '20px' }}>
        <h3>Cheating Events:</h3>
        <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
          {cheatingEvents.map((event, index) => (
            <div key={index} style={{ 
              padding: '8px', 
              margin: '4px', 
              backgroundColor: '#ffebee',
              borderRadius: '4px'
            }}>
              <strong>{new Date(event.timestamp).toLocaleTimeString()}</strong>: {event.description}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FaceMonitor;