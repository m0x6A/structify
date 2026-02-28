import React, { useCallback, useRef, useState } from 'react';

interface CameraCaptureProps {
  onImageCaptured: (dataUrl: string) => void;
  disabled?: boolean;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({ onImageCaptured, disabled }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      setCameraError('Could not access camera. Please check permissions or use file upload.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraActive(false);
  }, []);

  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')!.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    stopCamera();
    onImageCaptured(dataUrl);
  }, [onImageCaptured, stopCamera]);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = ev.target?.result;
        if (typeof result === 'string') onImageCaptured(result);
      };
      reader.readAsDataURL(file);
      // reset so same file can be re-selected
      e.target.value = '';
    },
    [onImageCaptured],
  );

  return (
    <div className="camera-capture">
      {cameraActive ? (
        <div className="camera-live">
          <video ref={videoRef} className="camera-video" autoPlay playsInline muted />
          <div className="camera-controls">
            <button className="btn btn-primary" onClick={capturePhoto} disabled={disabled}>
              📸 Capture
            </button>
            <button className="btn btn-secondary" onClick={stopCamera}>
              ✕ Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="camera-idle">
          <div className="upload-area">
            <span className="upload-icon">🖼️</span>
            <p className="upload-hint">Upload a photo or take one with your camera</p>
            <div className="capture-buttons">
              <button
                className="btn btn-primary"
                onClick={startCamera}
                disabled={disabled}
                title="Use device camera"
              >
                📷 Open Camera
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => fileInputRef.current?.click()}
                disabled={disabled}
                title="Upload image file"
              >
                📁 Upload Image
              </button>
            </div>
            {cameraError && <p className="error-message">{cameraError}</p>}
          </div>
        </div>
      )}

      {/* Hidden canvas for photo capture */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
    </div>
  );
};
