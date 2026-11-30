"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const upload_1 = require("../middleware/upload");
const response_1 = require("../utils/response");
const router = (0, express_1.Router)();
// Single file upload (photo/video up to 15MB)
router.post('/upload', upload_1.upload.single('file'), (req, res) => {
    if (!req.file) {
        return (0, response_1.sendError)(res, 'No file was uploaded.', 400);
    }
    const fileUrl = `/uploads/${req.file.filename}`;
    return (0, response_1.sendSuccess)(res, {
        url: fileUrl,
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimetype: req.file.mimetype,
        sizeBytes: req.file.size,
    }, 'File uploaded successfully', 201);
});
// Multiple files upload (up to 5 files)
router.post('/upload-multiple', upload_1.upload.array('files', 5), (req, res) => {
    const files = req.files;
    if (!files || files.length === 0) {
        return (0, response_1.sendError)(res, 'No files were uploaded.', 400);
    }
    const uploaded = files.map((f) => ({
        url: `/uploads/${f.filename}`,
        filename: f.filename,
        originalName: f.originalname,
        mimetype: f.mimetype,
        sizeBytes: f.size,
    }));
    return (0, response_1.sendSuccess)(res, {
        files: uploaded,
        urls: uploaded.map((u) => u.url),
    }, 'Files uploaded successfully', 201);
});
exports.default = router;
