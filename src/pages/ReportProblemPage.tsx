import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useCity } from '@/context/CityContext';
import { reportService } from '@/services/reportService';
import { duplicateService } from '@/services/duplicateService';
import { uploadMedia, uploadLiveCameraMedia } from '@/services/apiClient';
import { ProblemCategory, ReportSeverity, DuplicateReportCandidate, CivicReport, ReportMediaItem } from '@/types/report';
import { LocationPickerMap } from '@/components/map/LocationPickerMap';
import { DuplicateCheckModal } from '@/components/report/DuplicateCheckModal';
import { LiveCameraCapture, LiveCameraCaptureResult } from '@/components/camera/LiveCameraCapture';
import { VerificationBadge } from '@/components/evidence/VerificationBadge';
import { Button } from '@/components/common/Button';
import {
  Upload,
  Camera,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  X,
  ArrowRight,
  ArrowLeft,
  FileText,
  Users,
  Eye,
  Info,
  Clock,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export const ReportProblemPage: React.FC = () => {
  const { user } = useAuth();
  const { currentCity, setCityModalOpen } = useCity();
  const navigate = useNavigate();

  // Wizard Sub-steps: 1: Details & Media -> 2: Map Location -> 3: Review -> 4: Success
  const [formStep, setFormStep] = useState<1 | 2 | 3 | 4>(1);

  // Form Fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ProblemCategory>('roads');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<ReportSeverity>('medium');
  const [approxPeople, setApproxPeople] = useState<number>(50);
  const [landmark, setLandmark] = useState('');
  const [locality, setLocality] = useState(currentCity.localities[0]?.name || '');
  const [ward, setWard] = useState(currentCity.localities[0]?.wards[0]?.number || '151');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  // Location Coordinates
  const [locationCoords, setLocationCoords] = useState<{
    lat: number;
    lng: number;
    isInsideCity: boolean;
    warning?: string;
  }>({
    lat: currentCity.lat,
    lng: currentCity.lng,
    isInsideCity: true,
  });

  // Media Upload State
  const [uploadedFiles, setUploadedFiles] = useState<{
    name: string;
    url: string;
    sizeMb: number;
    isLiveCapture: boolean;
    capturedAt?: string;
    lat?: number;
    lng?: number;
    accuracy?: number;
    sha256Hash?: string;
    verificationStatus: 'verified' | 'unverified';
  }[]>([]);
  const [showLiveCamera, setShowLiveCamera] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Duplicate Check Modal State
  const [duplicateCandidates, setDuplicateCandidates] = useState<DuplicateReportCandidate[]>([]);
  const [isDuplicateModalOpen, setIsDuplicateModalOpen] = useState(false);
  const [isCheckingDuplicates, setIsCheckingDuplicates] = useState(false);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdReport, setCreatedReport] = useState<CivicReport | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Live Camera Capture Handler
  const handleLiveCameraCapture = async (result: LiveCameraCaptureResult) => {
    setIsUploading(true);
    setShowLiveCamera(false);
    setUploadError(null);
    setUploadProgress(20);

    try {
      const uploadRes = await uploadLiveCameraMedia({
        file: result.file,
        filename: result.file.name,
        isLiveCapture: true,
        capturedAt: result.capturedAt,
        capturedLat: result.lat,
        capturedLng: result.lng,
        expectedLat: locationCoords.lat,
        expectedLng: locationCoords.lng,
      });

      setUploadProgress(100);
      const sizeMb = parseFloat((result.file.size / (1024 * 1024)).toFixed(2));

      setUploadedFiles((prev) => [
        ...prev,
        {
          name: result.file.name,
          url: uploadRes.url,
          sizeMb,
          isLiveCapture: true,
          capturedAt: result.capturedAt,
          lat: result.lat,
          lng: result.lng,
          accuracy: result.accuracy,
          sha256Hash: uploadRes.sha256Hash,
          verificationStatus: 'verified',
        },
      ]);

      // If camera acquired verified GPS coordinates, sync location
      if (result.lat && result.lng) {
        setLocationCoords((prev) => ({
          ...prev,
          lat: result.lat!,
          lng: result.lng!,
        }));
      }
    } catch (err: any) {
      setUploadError(err?.message || 'Failed to upload live camera evidence.');
    } finally {
      setIsUploading(false);
    }
  };

  // Gallery File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadError(null);
    const file = files[0];
    const sizeInMb = file.size / (1024 * 1024);

    if (sizeInMb > 15) {
      setUploadError(`File too large (${sizeInMb.toFixed(1)} MB). Maximum allowed size is 15 MB.`);
      return;
    }

    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
      setUploadError('Only images (JPG, PNG, WEBP) and video files (MP4) are supported.');
      return;
    }

    setIsUploading(true);
    setUploadProgress(25);

    uploadMedia(file)
      .then((url) => {
        setUploadProgress(100);
        setUploadedFiles((prev) => [
          ...prev,
          {
            name: file.name,
            url,
            sizeMb: parseFloat(sizeInMb.toFixed(2)),
            isLiveCapture: false,
            verificationStatus: 'unverified',
          },
        ]);
      })
      .catch((err: any) => {
        setUploadError(err?.message || 'Failed to upload media file.');
      })
      .finally(() => {
        setIsUploading(false);
      });
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Validate step 1 and proceed to map
  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setFormError('Please fill in the problem title and description.');
      return;
    }
    setFormError(null);
    setFormStep(2);
  };

  // Run duplicate detection before step 3
  const handleCheckDuplicatesAndProceed = async () => {
    if (!locationCoords.isInsideCity) {
      setFormError(`Problem location is outside ${currentCity.name}. Submissions must be inside the active municipal city.`);
      return;
    }

    setFormError(null);
    setIsCheckingDuplicates(true);

    try {
      const res = await duplicateService.findDuplicates({
        title,
        description,
        category,
        lat: locationCoords.lat,
        lng: locationCoords.lng,
        city: currentCity.name,
      });

      if (res.data.length > 0) {
        setDuplicateCandidates(res.data);
        setIsDuplicateModalOpen(true);
      } else {
        setFormStep(3);
      }
    } catch (e) {
      setFormStep(3);
    } finally {
      setIsCheckingDuplicates(false);
    }
  };

  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    setFormError(null);

    const reporterMasked = user?.name
      ? `${user.name.split(' ')[0]} ${user.name.split(' ')[1]?.[0] || ''}****`
      : 'Verified Citizen';

    try {
      const res = await reportService.createReport({
        title,
        description,
        category,
        severity,
        status: 'submitted',
        location: {
          lat: locationCoords.lat,
          lng: locationCoords.lng,
          address: address || `Near ${locality}, ${currentCity.name}`,
          landmark: landmark || undefined,
          locality: locality || 'Central Ward',
          ward: ward || '01',
          city: currentCity.name,
          district: currentCity.district,
          state: currentCity.state,
        },
        mediaUrls: uploadedFiles.map((f) => f.url),
        mediaItems: uploadedFiles.map((f) => ({
          url: f.url,
          mediaType: f.url.includes('.mp4') ? 'video' : 'image',
          filename: f.name,
          isLiveCapture: f.isLiveCapture,
          capturedAt: f.capturedAt,
          capturedLat: f.lat,
          capturedLng: f.lng,
          capturedAccuracy: f.accuracy,
          sha256Hash: f.sha256Hash,
          verificationStatus: f.verificationStatus,
        })),
        approxPeopleAffected: approxPeople,
        reporterId: user?.id || 'citizen',
        reporterNameMasked: reporterMasked,
        isReporterAnonymous: false,
        department: category === 'roads' ? 'Roads Wing' : category === 'streetlights' ? 'Electrical Wing' : 'Municipal Engineering',
      });

      setCreatedReport(res.data);
      setFormStep(4);
    } catch (err: any) {
      setFormError(err?.message || 'Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Title Header with Active City Guard */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <span className="text-xs font-bold text-civic-600 dark:text-civic-400 uppercase tracking-wider">
            Public Grievance Redressal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-0.5">
            Report a Civic Problem
          </h1>
        </div>

        {/* Selected City Constraint Indicator */}
        <div className="p-2.5 rounded-xl bg-civic-50 dark:bg-civic-950/60 border border-civic-200 dark:border-civic-900 flex items-center gap-2 text-xs">
          <MapPin className="w-4 h-4 text-civic-600 shrink-0" />
          <div>
            <span className="text-slate-500">Submitting in:</span>{' '}
            <strong className="text-slate-900 dark:text-white">{currentCity.name}</strong>
          </div>
          <button
            type="button"
            onClick={() => setCityModalOpen(true)}
            className="text-[11px] text-civic-600 hover:underline font-semibold ml-1"
          >
            Change
          </button>
        </div>
      </div>

      {formError && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{formError}</span>
        </div>
      )}

      {/* STEP 1: PROBLEM DETAILS & EVIDENCE */}
      {formStep === 1 && (
        <form onSubmit={handleStep1Next} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-8 space-y-6 text-xs">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
              1. Issue Details & Photographic Evidence
            </h2>
            <p className="text-slate-500 text-xs">
              Clear titles and photos help municipal engineers triage problems rapidly.
            </p>
          </div>

          {/* Title */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Problem Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Broken pavement and deep pothole near Sony World signal"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-civic-500 text-sm text-slate-900 dark:text-white font-medium"
            />
          </div>

          {/* Category & Severity Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProblemCategory)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-civic-500 text-xs text-slate-900 dark:text-white"
              >
                <option value="roads">Roads, Potholes & Footpaths</option>
                <option value="streetlights">Street Lights & Dark Spots</option>
                <option value="garbage">Garbage Dumps & Solid Waste</option>
                <option value="drainage">Drainage, Manholes & Sewage</option>
                <option value="water_supply">Drinking Water Supply & Pipe Bursts</option>
                <option value="sanitation">Public Sanitation & Toilets</option>
                <option value="public_infrastructure">Public Parks & Civic Infrastructure</option>
                <option value="other">Other Public Hazards</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Severity Level *
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as ReportSeverity)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-civic-500 text-xs text-slate-900 dark:text-white"
              >
                <option value="critical">Critical (Immediate safety hazard or traffic blockage)</option>
                <option value="high">High Priority (Affects entire street or sanitation)</option>
                <option value="medium">Medium (Regular civic repair work)</option>
                <option value="low">Low (Minor cosmetic or maintenance)</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Detailed Description *
            </label>
            <textarea
              required
              rows={4}
              placeholder="Describe the exact location, duration of the issue, and specific hazard it poses..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-civic-500 text-xs text-slate-900 dark:text-white leading-relaxed"
            />
          </div>

          {/* People Affected Estimate */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Approximate Daily Commuters / Neighbors Affected
              </label>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-slate-400" />
                <input
                  type="number"
                  min={1}
                  max={100000}
                  value={approxPeople}
                  onChange={(e) => setApproxPeople(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Nearby Landmark / Prominent Signboard
              </label>
              <input
                type="text"
                placeholder="e.g. Opp. Costa Coffee / Pillar #142"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Photo & Video Upload UI with Live Camera Verification */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <label className="block font-semibold text-slate-700 dark:text-slate-300">
                Photographic / Video Evidence
              </label>
              <span className="text-[11px] text-cyan-600 dark:text-cyan-400 font-medium flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> AI Anti-Fraud Protected
              </span>
            </div>

            {uploadError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{uploadError}</span>
              </div>
            )}

            {/* Live Camera Viewport or Selector Options */}
            {showLiveCamera ? (
              <div className="pt-1">
                <LiveCameraCapture
                  onCapture={handleLiveCameraCapture}
                  onCancel={() => setShowLiveCamera(false)}
                  onSwitchToGallery={() => setShowLiveCamera(false)}
                  title="Citizen Live Evidence Camera"
                  subtitle="Prevents fake AI complaints and binds live GPS & timestamp directly into evidence."
                  expectedLat={locationCoords.lat}
                  expectedLng={locationCoords.lng}
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Primary: Live Camera (Verified) */}
                <div
                  onClick={() => setShowLiveCamera(true)}
                  className="border-2 border-dashed border-cyan-400 dark:border-cyan-600/70 hover:border-cyan-500 rounded-2xl p-5 text-center bg-cyan-50/40 dark:bg-cyan-950/20 cursor-pointer transition-all hover:shadow-md group flex flex-col items-center justify-center"
                >
                  <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                    <Camera className="w-6 h-6" />
                  </div>
                  <div className="font-semibold text-slate-900 dark:text-white text-xs flex items-center gap-1.5">
                    Capture via Live Camera
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold">
                      VERIFIED
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    Live device stream with hardware timestamp & GPS lock to prevent fake AI complaints.
                  </p>
                  <span className="mt-3 text-xs font-semibold text-cyan-700 dark:text-cyan-300 underline underline-offset-4">
                    Open Live Camera
                  </span>
                </div>

                {/* Secondary: Gallery Upload (Unverified) */}
                <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-slate-400 rounded-2xl p-5 text-center bg-slate-50/50 dark:bg-slate-800/40 transition-colors flex flex-col items-center justify-center">
                  <div className="w-12 h-12 rounded-2xl bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center mb-2.5">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div className="font-semibold text-slate-700 dark:text-slate-200 text-xs flex items-center gap-1.5">
                    Upload from Gallery
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400 font-normal">
                      UNVERIFIED
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Upload saved image/video (Max 15MB). Marked as unverified supporting media.
                  </p>
                  <label className="mt-3 inline-block">
                    <span className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-semibold text-slate-700 dark:text-slate-200 shadow-xs cursor-pointer hover:bg-slate-100 text-xs">
                      Select From Files
                    </span>
                    <input
                      type="file"
                      accept="image/*,video/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Upload Progress Bar */}
            {isUploading && (
              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Uploading & computing cryptographic SHA-256 seal...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-cyan-600 h-full rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Uploaded Evidence Cards */}
            {uploadedFiles.length > 0 && (
              <div className="space-y-2 pt-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Attached Evidence ({uploadedFiles.length})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {uploadedFiles.map((file, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 shadow-xs"
                    >
                      <div className="relative w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-slate-100">
                        <img
                          src={file.url}
                          alt={file.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                            {file.name}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleRemoveFile(idx)}
                            className="p-1 rounded-md text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-700"
                            title="Remove file"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <VerificationBadge
                            isLiveCapture={file.isLiveCapture}
                            verificationStatus={file.verificationStatus}
                            size="sm"
                          />
                          <span className="text-[10px] text-slate-400">{file.sizeMb} MB</span>
                        </div>
                        {file.sha256Hash && (
                          <div className="text-[10px] font-mono text-slate-400 truncate">
                            SHA: {file.sha256Hash.substring(0, 12)}...
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <Link to="/explore">
              <Button type="button" variant="ghost">
                Cancel
              </Button>
            </Link>
            <Button type="submit" variant="primary" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Next: Pin Location on Map
            </Button>
          </div>
        </form>
      )}

      {/* STEP 2: INTERACTIVE LOCATION PICKER ON MAP */}
      {formStep === 2 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-8 space-y-6 text-xs">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
              2. Precise Problem Pin Location
            </h2>
            <p className="text-slate-500 text-xs">
              Submissions are restricted to <strong>{currentCity.name}</strong> municipal boundaries. Drag or click the pin to specify exact problem spot.
            </p>
          </div>

          {/* Location Picker Map Component */}
          <LocationPickerMap
            currentCity={currentCity}
            initialLat={locationCoords.lat}
            initialLng={locationCoords.lng}
            onLocationChange={(loc) => {
              setLocationCoords({
                lat: loc.lat,
                lng: loc.lng,
                isInsideCity: loc.isInsideCity,
                warning: loc.warning,
              });
              if (loc.addressHint) setAddress(loc.addressHint);
            }}
          />

          {/* Locality & Ward Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Locality / Sub-Zone *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Koramangala 4th Block"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Ward Number *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 151"
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Street Address / Cross Road
              </label>
              <input
                type="text"
                placeholder="e.g. 80 Feet Main Road"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="ghost" type="button" onClick={() => setFormStep(1)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Back to Details
            </Button>
            <Button
              type="button"
              variant="primary"
              disabled={!locationCoords.isInsideCity}
              isLoading={isCheckingDuplicates}
              onClick={handleCheckDuplicatesAndProceed}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Check Duplicates & Review
            </Button>
          </div>
        </div>
      )}

      {/* STEP 3: REVIEW BEFORE SUBMIT */}
      {formStep === 3 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-8 space-y-6 text-xs">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
              3. Review Report Before Submission
            </h2>
            <p className="text-slate-500 text-xs">
              Please verify all particulars. Once submitted, a municipal ticket number will be generated.
            </p>
          </div>

          <div className="space-y-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 p-5">
            <div>
              <span className="text-[10px] font-bold text-civic-600 uppercase tracking-wider">
                Problem Title
              </span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                {title}
              </h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
              <div>
                <span className="text-slate-400 block">Category:</span>
                <strong className="text-slate-800 dark:text-slate-200 capitalize">
                  {category.replace('_', ' ')}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block">Severity:</span>
                <strong className="text-slate-800 dark:text-slate-200 capitalize">
                  {severity}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block">City & Ward:</span>
                <strong className="text-slate-800 dark:text-slate-200">
                  {currentCity.name} (Ward {ward})
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block">People Affected:</span>
                <strong className="text-slate-800 dark:text-slate-200">
                  ~{approxPeople} citizens
                </strong>
              </div>
            </div>

            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">
                Detailed Description:
              </span>
              <p className="text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                {description}
              </p>
            </div>

            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">
                GPS Coordinates:
              </span>
              <p className="font-mono text-slate-700 dark:text-slate-300 mt-0.5">
                Lat: {locationCoords.lat}, Lng: {locationCoords.lng}
              </p>
            </div>

            {uploadedFiles.length > 0 && (
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold mb-1.5">
                  Attached Photographic Evidence ({uploadedFiles.length} Files):
                </span>
                <div className="flex gap-2">
                  {uploadedFiles.map((f, i) => (
                    <img
                      key={i}
                      src={f.url}
                      alt={f.name}
                      className="w-16 h-16 rounded-lg object-cover border border-slate-200"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Privacy Note */}
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-blue-900 dark:text-blue-200 text-[11px] flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              Your full name and private phone number are masked on public problem explore maps. Only authorized ward officers can inspect audit logs.
            </span>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="ghost" type="button" onClick={() => setFormStep(2)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Back to Location
            </Button>
            <Button
              type="button"
              variant="primary"
              size="lg"
              isLoading={isSubmitting}
              onClick={handleFinalSubmit}
              rightIcon={<CheckCircle2 className="w-4 h-4" />}
            >
              Confirm & Submit Report
            </Button>
          </div>
        </div>
      )}

      {/* STEP 4: SUBMISSION SUCCESS SCREEN */}
      {formStep === 4 && createdReport && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-8 space-y-6 text-center max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Report Submitted Successfully!
            </h2>
            <p className="text-xs text-slate-500">
              Your grievance has been registered with {currentCity.municipalCorporation}.
            </p>
          </div>

          {/* Ticket Number Badge */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
            <span className="text-[11px] text-slate-400 font-semibold uppercase">
              Generated Municipal Ticket Number
            </span>
            <div className="text-2xl font-black text-civic-700 dark:text-civic-400 font-mono tracking-wider">
              #{createdReport.ticketNumber}
            </div>
            <p className="text-[10px] text-slate-400">
              Save this reference number for citizen adalat follow-ups or helpline calls.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200 text-xs text-left">
            <ShieldAlert className="w-4 h-4 text-amber-600 inline mr-1 -mt-0.5" />
            <strong>Demo Mode:</strong> Report recorded in client state. When the real backend API is connected, this will dispatch via <code>/v1/reports</code>.
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link to={`/reports/${createdReport.id}`}>
              <Button variant="primary">
                View Live Report Details
              </Button>
            </Link>
            <Link to="/explore">
              <Button variant="outline">
                Back to Explore Map
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* DUPLICATE REPORT DETECTION MODAL (Requirement 9) */}
      <DuplicateCheckModal
        isOpen={isDuplicateModalOpen}
        onClose={() => setIsDuplicateModalOpen(false)}
        duplicates={duplicateCandidates}
        onProceedAnyway={() => {
          setIsDuplicateModalOpen(false);
          setFormStep(3);
        }}
        onUpvoteCandidate={(candidateId) => {
          // Keep candidate open so user can explore
        }}
      />
    </div>
  );
};
