import { Router, Request, Response } from 'express';
import { upload } from '../middleware/upload';
import { sendSuccess, sendError } from '../utils/response';

const router = Router();

// Single file upload (photo/video up to 15MB)
router.post('/upload', upload.single('file'), (req: Request, res: Response) => {
  if (!req.file) {
    return sendError(res, 'No file was uploaded.', 400);
  }

  const fileUrl = `/uploads/${req.file.filename}`;
  return sendSuccess(
    res,
    {
      url: fileUrl,
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimetype: req.file.mimetype,
      sizeBytes: req.file.size,
    },
    'File uploaded successfully',
    201
  );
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
