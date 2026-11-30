import { Router, Request, Response } from 'express';
import path from 'path';
import { upload } from '../middleware/upload';
import { sendSuccess, sendError } from '../utils/response';
import { AiVerificationService } from '../services/aiVerificationService';
import { ChallengeService } from '../services/challengeService';

const router = Router();

// Single file upload (photo/video up to 15MB)
router.post('/upload', upload.single('file'), (req: Request, res: Response) => {
  if (!req.file) {
    return sendError(res, 'No file was uploaded.', 400);
  }

  const fileUrl = `/uploads/${req.file.filename}`;
  const sha256 = AiVerificationService.computeHash(req.file.path);

  return sendSuccess(
    res,
    {
      url: fileUrl,
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimetype: req.file.mimetype,
      sizeBytes: req.file.size,
      sha256Hash: sha256,
      isLiveCapture: false,
      verificationStatus: 'unverified',
    },
    'File uploaded successfully (gallery/unverified)',
    201
  );
});

// Live camera capture upload with AI verification, SHA-256 seal & geotag assessment
router.post('/upload-live', upload.single('file'), async (req: Request, res: Response) => {
  if (!req.file) {
    return sendError(res, 'No camera capture file was provided.', 400);
  }

  try {
    const isLiveCapture = req.body.isLiveCapture === 'true' || req.body.isLiveCapture === true;
    const capturedAt = req.body.capturedAt || new Date().toISOString();
    const capturedLat = req.body.capturedLat ? parseFloat(req.body.capturedLat) : undefined;
    const capturedLng = req.body.capturedLng ? parseFloat(req.body.capturedLng) : undefined;
    const expectedLat = req.body.expectedLat ? parseFloat(req.body.expectedLat) : undefined;
    const expectedLng = req.body.expectedLng ? parseFloat(req.body.expectedLng) : undefined;
    const challengeCode = req.body.challengeCode;
    const beforeFilePath = req.body.beforeFilename
      ? path.join(__dirname, '../../uploads', req.body.beforeFilename)
      : undefined;

    // Run AI Fraud & Integrity Verification
    const assessment = await AiVerificationService.analyzeEvidence({
      filePath: req.file.path,
      isLiveCapture,
      capturedAt,
      capturedLat,
      capturedLng,
      expectedLat,
      expectedLng,
      challengeCode,
      beforeFilePath,
    });

    const fileUrl = `/uploads/${req.file.filename}`;

    return sendSuccess(
      res,
      {
        url: fileUrl,
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimetype: req.file.mimetype,
        sizeBytes: req.file.size,
        sha256Hash: assessment.metadataAnalysis.sha256Hash,
        isLiveCapture,
        capturedAt,
        capturedLat,
        capturedLng,
        verificationStatus: assessment.verdict === 'VERIFIED' ? 'verified' : 'needs_review',
        aiAssessment: assessment,
      },
      assessment.isSuspicious
        ? 'Live evidence uploaded — flagged for manual review due to verification risk factors'
        : 'Live evidence captured and verified with cryptographic seal',
      201
    );
  } catch (error: any) {
    console.error('Error verifying live camera evidence:', error);
    return sendError(res, 'Failed to process and verify camera evidence', 500);
  }
});

// Multiple files upload (up to 5 files)
router.post('/upload-multiple', upload.array('files', 5), (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[];
  if (!files || files.length === 0) {
    return sendError(res, 'No files were uploaded.', 400);
  }

  const uploaded = files.map((f) => ({
    url: `/uploads/${f.filename}`,
    filename: f.filename,
    originalName: f.originalname,
    mimetype: f.mimetype,
    sizeBytes: f.size,
    sha256Hash: AiVerificationService.computeHash(f.path),
    isLiveCapture: false,
    verificationStatus: 'unverified',
  }));

  return sendSuccess(
    res,
    {
      files: uploaded,
      urls: uploaded.map((u) => u.url),
    },
    'Files uploaded successfully',
    201
  );
});

export default router;
