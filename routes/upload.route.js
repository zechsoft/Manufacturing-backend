import express from "express";
const router = express.Router();
import multer from "multer";
import uploadDocument from "../controllers/upload/upload.controller.js"

const upload = multer(); // Store files in memory

// POST /api/upload/document
router.post('/document', upload.single('document'), uploadDocument);

export default router; 