import * as faceapi from 'face-api.js';

export interface CheatingEvent {
  timestamp: string;
  type: 'looking_away' | 'no_face' | 'multiple_faces';
  description: string;
}

export class FaceDetectionService {
  private static readonly LOOKING_AWAY_ANGLE = 30;
  private static readonly FACE_MISSING_THRESHOLD = 1000;
  private videoElement: HTMLVideoElement | null = null;
  private isInitialized = false;
  private lastFaceDetectedTime: number = Date.now();
  private cheatingEvents: CheatingEvent[] = [];
  private onCheatingDetected: ((event: CheatingEvent) => void) | null = null;

  constructor(onCheatingDetected?: (event: CheatingEvent) => void) {
    this.onCheatingDetected = onCheatingDetected || null;
    this.loadModels();
  }

  private async loadModels() {
    try {
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
        faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
        faceapi.nets.faceRecognitionNet.loadFromUri('/models'),
      ]);
      this.isInitialized = true;
      console.log('Face detection models loaded');
    } catch (error) {
      console.error('Error loading face detection models:', error);
    }
  }

  public async startVideo(videoElement: HTMLVideoElement) {
    this.videoElement = videoElement;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: 640,
          height: 480,
          facingMode: 'user'
        } 
      });
      this.videoElement.srcObject = stream;
      await this.startDetection();
    } catch (error) {
      console.error('Error accessing webcam:', error);
      throw new Error('Unable to access webcam');
    }
  }

  private async startDetection() {
    if (!this.videoElement || !this.isInitialized) return;

    const canvas = faceapi.createCanvasFromMedia(this.videoElement);
    canvas.style.position = 'absolute';
    canvas.style.top = this.videoElement.offsetTop + 'px';
    canvas.style.left = this.videoElement.offsetLeft + 'px';
    this.videoElement.parentNode?.appendChild(canvas);

    const displaySize = {
      width: this.videoElement.width,
      height: this.videoElement.height
    };
    faceapi.matchDimensions(canvas, displaySize);

    setInterval(async () => {
      await this.detectFace(canvas, displaySize);
    }, 100);
  }

  private async detectFace(canvas: HTMLCanvasElement, displaySize: any) {
    if (!this.videoElement) return;

    const detections = await faceapi
      .detectAllFaces(this.videoElement, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks();

    const resizedDetections = faceapi.resizeResults(detections, displaySize);

    canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    faceapi.draw.drawDetections(canvas, resizedDetections);
    faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);

    this.analyzeDetections(detections);
  }

  private analyzeDetections(detections: any[]) {
    const currentTime = Date.now();

    // Check for multiple faces
    if (detections.length > 1) {
      this.logCheatingEvent({
        type: 'multiple_faces',
        description: `Multiple faces detected (${detections.length} faces)`
      });
      return;
    }

    // Check for no face
    if (detections.length === 0) {
      if (currentTime - this.lastFaceDetectedTime > FaceDetectionService.FACE_MISSING_THRESHOLD) {
        this.logCheatingEvent({
          type: 'no_face',
          description: 'No face detected in frame'
        });
      }
      return;
    }

    this.lastFaceDetectedTime = currentTime;
    const face = detections[0];

    // Analyze face position
    if (face.landmarks) {
      const rotation = this.calculateFaceRotation(face.landmarks);
      if (Math.abs(rotation.yaw) > FaceDetectionService.LOOKING_AWAY_ANGLE) {
        this.logCheatingEvent({
          type: 'looking_away',
          description: 'Student looking sideways'
        });
      }
      if (Math.abs(rotation.pitch) > FaceDetectionService.LOOKING_AWAY_ANGLE) {
        this.logCheatingEvent({
          type: 'looking_away',
          description: 'Student looking up/down'
        });
      }
    }
  }

  private calculateFaceRotation(landmarks: any) {
    const leftEye = landmarks.getLeftEye();
    const rightEye = landmarks.getRightEye();
    const nose = landmarks.getNose();

    const eyeDistance = Math.sqrt(
      Math.pow(rightEye[0].x - leftEye[0].x, 2) +
      Math.pow(rightEye[0].y - leftEye[0].y, 2)
    );

    return {
      yaw: (rightEye[0].x - leftEye[0].x) / eyeDistance * 45,
      pitch: (nose[0].y - (leftEye[0].y + rightEye[0].y) / 2) / eyeDistance * 45
    };
  }

  private logCheatingEvent(event: Omit<CheatingEvent, 'timestamp'>) {
    const cheatingEvent: CheatingEvent = {
      ...event,
      timestamp: new Date().toISOString()
    };
    
    this.cheatingEvents.push(cheatingEvent);
    this.onCheatingDetected?.(cheatingEvent);
    console.warn('Potential cheating detected:', cheatingEvent);
  }

  public stopVideo() {
    if (this.videoElement?.srcObject) {
      const stream = this.videoElement.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      this.videoElement.srcObject = null;
    }
  }

  public getCheatingEvents(): CheatingEvent[] {
    return this.cheatingEvents;
  }
}