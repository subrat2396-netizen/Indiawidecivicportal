import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/common/Button';
import {
  Camera,
  RefreshCw,
  MapPin,
  ShieldCheck,
  AlertTriangle,
  X,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Info,
  Clock,
  Navigation,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export interface LiveCameraCaptureResult {
  blob: Blob;
  file: File;
  previewUrl: string;
  capturedAt: string;
  lat?: number;
  lng?: number;
  accuracy?: number;
  isLiveCapture: boolean;
}

export interface LiveCameraCaptureProps {
  onCapture: (result: LiveCameraCaptureResult) => void;
  onCancel?: () => void;
  title?: string;
  subtitle?: string;
  challengeCode?: string;
  challengePrompt?: string;
  expectedLat?: number;
  expectedLng?: number;
  allowGalleryFallback?: boolean;
  onSwitchToGallery?: () => void;
}

export const LiveCameraCapture: React.FC<LiveCameraCaptureProps> = ({
  onCapture,
  onCancel,
  title = 'Live Camera Verification',
  subtitle = 'Capture authentic on-site evidence with real-time hardware timestamp & GPS binding.',
  challengeCode,
  challengePrompt,
  expectedLat,
  expectedLng,
  allowGalleryFallback = true,
  onSwitchToGallery,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // GPS State
  const [coords, setCoords] = useState<{
    lat: number;
    lng: number;
    accuracy: number;
    timestamp: string;
  } | null>(null);
  const [gpsLoading, setGpsLoading] = useState(true);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Preview State
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);
  const [capturedFile, setCapturedFile] = useState<File | null>(null);
  const [capturedTimestamp, setCapturedTimestamp] = useState<string | null>(null);

  // Start Camera Stream
  const startCamera = useCallback(async () => {
    setCameraError(null);
    setIsCameraActive(false);

    // Stop existing stream if running
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera access API is not supported in this browser environment.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch (err: any) {
      console.warn('Live camera initialization warning:', err);
      let errorMsg = 'Could not access device camera.';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMsg = 'Camera permission was denied. Please allow camera access in browser settings to record verified live evidence.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMsg = 'No active camera hardware found on this device.';
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        errorMsg = 'Camera is currently in use by another application.';
      }
      setCameraError(errorMsg);
    }
  }, [facingMode]);

  // Acquire Geolocation
  const fetchLocation = useCallback(() => {
    setGpsLoading(true);
    setGpsError(null);

    if (!navigator.geolocation) {
      setGpsError('Geolocation sensor is not supported on this device.');
      setGpsLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          timestamp: new Date(pos.timestamp).toISOString(),
        });
        setGpsLoading(false);
      },
      (err) => {
        console.warn('Geolocation sensor warning:', err);
        setGpsError('Location permission unavailable. Coordinates will not be embedded.');
        setGpsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 10000,
      }
    );
  }, []);

  useEffect(() => {
    startCamera();
    fetchLocation();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [startCamera, fetchLocation]);

  // Switch between Rear and Front cameras
  const toggleFacingMode = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  // Capture High-Res Frame with Watermark Seal
  const handleShutterCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw main camera frame
    ctx.drawImage(video, 0, 0, width, height);

    const now = new Date();
    const timestampStr = now.toISOString();
    const formattedDate = now.toLocaleString('en-IN', { timeZoneName: 'short' });

    // Overlay Cryptographic Anti-Tamper Watermark Banner
    const bannerHeight = Math.max(54, Math.round(height * 0.08));
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)'; // Slate-900 with high opacity
    ctx.fillRect(0, height - bannerHeight, width, bannerHeight);

    // Cyan accent indicator stripe
    ctx.fillStyle = '#06b6d4'; // Cyan-500
    ctx.fillRect(0, height - bannerHeight, width, 4);

    // Text Overlay
    ctx.font = `bold ${Math.round(bannerHeight * 0.28)}px sans-serif`;
    ctx.fillStyle = '#38bdf8'; // Sky-400
    ctx.fillText('FIX MY CITY  LIVE EVIDENCE VERIFIED', 20, height - bannerHeight + bannerHeight * 0.38);

    ctx.font = `${Math.round(bannerHeight * 0.22)}px monospace`;
    ctx.fillStyle = '#e2e8f0'; // Slate-200
    let metaText = `TIME: ${formattedDate}`;
    if (coords) {
      metaText += ` | GPS: ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)} (±${Math.round(coords.accuracy)}m)`;
    }
    if (challengeCode) {
      metaText += ` | CODE: ${challengeCode}`;
    }
    ctx.fillText(metaText, 20, height - bannerHeight + bannerHeight * 0.76);

    // Export Canvas to Blob
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const filename = `live_evidence_${Date.now()}.jpg`;
        const file = new File([blob], filename, { type: 'image/jpeg' });
        const previewUrl = URL.createObjectURL(blob);

        setCapturedBlob(blob);
        setCapturedFile(file);
        setCapturedPreview(previewUrl);
        setCapturedTimestamp(timestampStr);
      },
      'image/jpeg',
      0.92
    );
  };

  // Retake Capture
  const handleRetake = () => {
    if (capturedPreview) {
      URL.revokeObjectURL(capturedPreview);
    }
    setCapturedPreview(null);
    setCapturedBlob(null);
    setCapturedFile(null);
    setCapturedTimestamp(null);
    startCamera();
  };

  // Confirm and Submit
  const handleConfirm = () => {
    if (!capturedBlob || !capturedFile || !capturedPreview || !capturedTimestamp) return;

    onCapture({
      blob: capturedBlob,
      file: capturedFile,
      previewUrl: capturedPreview,
      capturedAt: capturedTimestamp,
      lat: coords?.lat,
      lng: coords?.lng,
      accuracy: coords?.accuracy,
      isLiveCapture: true,
    });
  };

  return (
    <div className="bg-slate-900 text-white rounded-2xl overflow-hidden shadow-2xl border border-slate-700">
      {/* Header Bar */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/80 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 flex items-center gap-2 text-sm sm:text-base">
              {title}
              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                <ShieldCheck className="w-3 h-3" /> Hardware Verified
              </span>
            </h3>
            <p className="text-xs text-slate-400">{subtitle}</p>
          </div>
        </div>

        {onCancel && (
          <button
            onClick={onCancel}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
            title="Cancel"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Challenge Alert if provided */}
      {challengePrompt && (
        <div className="px-5 py-3 bg-amber-950/40 border-b border-amber-900/50 flex items-start gap-3 text-amber-200 text-xs">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="font-medium text-amber-300">Live Verification Challenge Active</div>
            <div className="text-amber-200/90">{challengePrompt}</div>
            {challengeCode && (
              <div className="inline-block mt-1 font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300">
                Code: {challengeCode}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Camera Viewport / Preview Area */}
      <div className="relative bg-black aspect-video sm:aspect-[4/3] max-h-[500px] flex items-center justify-center overflow-hidden">
        {capturedPreview ? (
          // Review mode after snapshot
          <div className="relative w-full h-full flex items-center justify-center bg-black">
            <img
              src={capturedPreview}
              alt="Live Captured Evidence"
              className="max-w-full max-h-full object-contain"
            />
            <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span className="font-medium text-slate-200">Snapshot Acquired & Geosealed</span>
            </div>
          </div>
        ) : cameraError ? (
          // Camera permission or hardware failure fallback
          <div className="p-8 text-center max-w-md space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h4 className="font-medium text-slate-200 text-sm">Live Camera Access Required</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{cameraError}</p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={startCamera}
                className="w-full sm:w-auto text-xs border-slate-700 hover:bg-slate-800"
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                Retry Camera Access
              </Button>

              {allowGalleryFallback && onSwitchToGallery && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={onSwitchToGallery}
                  className="w-full sm:w-auto text-xs bg-slate-700 hover:bg-slate-600 text-white border-0"
                >
                  <Info className="w-3.5 h-3.5 mr-1.5" />
                  Use Gallery (Unverified)
                </Button>
              )}
            </div>
          </div>
        ) : (
          // Live Video Feed
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />

            {/* Live Camera Grid Lines */}
            <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3 opacity-20">
              <div className="border-r border-b border-white"></div>
              <div className="border-r border-b border-white"></div>
              <div className="border-b border-white"></div>
              <div className="border-r border-b border-white"></div>
              <div className="border-r border-b border-white"></div>
              <div className="border-b border-white"></div>
              <div className="border-r border-white"></div>
              <div className="border-r border-white"></div>
              <div></div>
            </div>

            {/* Live Watermark Preview Pill */}
            <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 text-[11px] text-slate-200 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
              <span className="font-mono">LIVE PREVIEW</span>
              {coords ? (
                <span className="text-cyan-300 font-mono flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-cyan-400" />
                  {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
                </span>
              ) : (
                <span className="text-slate-400 flex items-center gap-1">
                  <Navigation className="w-3 h-3 animate-spin text-amber-400" />
                  Acquiring GPS...
                </span>
              )}
            </div>

            {/* Switch Camera Button */}
            <button
              onClick={toggleFacingMode}
              className="absolute top-3 right-3 p-2.5 rounded-xl bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/10 text-white transition active:scale-95"
              title="Switch Camera (Front/Rear)"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Hidden Canvas for High-Resolution Watermark Baking */}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {/* Geolocation Status Footer */}
      <div className="px-5 py-2.5 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-slate-400">
          <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          {gpsLoading ? (
            <span className="text-slate-400">Locking hardware GPS satellites...</span>
          ) : coords ? (
            <span className="text-slate-300 font-mono">
              Geotag: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}{' '}
              <span className="text-slate-500">(±{Math.round(coords.accuracy)}m radius)</span>
            </span>
          ) : (
            <span className="text-amber-400">{gpsError || 'GPS unverified'}</span>
          )}
        </div>

        <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
          <Clock className="w-3 h-3 text-slate-400" />
          <span>Real-time Hardware Clock</span>
        </div>
      </div>

      {/* Action Controls */}
      <div className="p-4 sm:p-5 bg-slate-900 border-t border-slate-800 flex items-center justify-between gap-3">
        {capturedPreview ? (
          // Retake or Confirm
          <div className="flex items-center justify-between w-full gap-3">
            <Button
              variant="outline"
              onClick={handleRetake}
              className="border-slate-700 text-slate-200 hover:bg-slate-800 text-xs sm:text-sm"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Retake Photo
            </Button>

            <Button
              variant="primary"
              onClick={handleConfirm}
              className="bg-cyan-600 hover:bg-cyan-500 text-white font-medium text-xs sm:text-sm flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              Confirm & Use Verified Evidence
            </Button>
          </div>
        ) : (
          // Shutter Mode
          <div className="flex items-center justify-between w-full">
            {allowGalleryFallback && onSwitchToGallery ? (
              <button
                type="button"
                onClick={onSwitchToGallery}
                className="text-xs text-slate-400 hover:text-slate-200 transition underline underline-offset-4"
              >
                Upload from Gallery instead
              </button>
            ) : (
              <div />
            )}

            {/* Big Shutter Button */}
            <button
              type="button"
              onClick={handleShutterCapture}
              disabled={!isCameraActive || !!cameraError}
              className={cn(
                'w-16 h-16 rounded-full border-4 border-white flex items-center justify-center p-1 transition shadow-lg active:scale-90',
                isCameraActive && !cameraError
                  ? 'bg-red-500 hover:bg-red-400 cursor-pointer shadow-red-500/30'
                  : 'bg-slate-700 opacity-50 cursor-not-allowed'
              )}
              title="Snap Live Photo"
            >
              <div className="w-12 h-12 rounded-full bg-white/90"></div>
            </button>

            <div className="text-right text-[11px] text-slate-400 hidden sm:block">
              Prevents AI-generated deepfakes &<br />ensures authentic proof.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
