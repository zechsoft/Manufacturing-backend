import express from 'express';
import { getAllParts, createPart, updatePart } from '../controllers/engineer/part.controller.js';
import documentController from '../controllers/engineer/document.controller.js';
import multer from 'multer';
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 } // 25MB limit
});
const router = express.Router();

router.get('/', getAllParts);
router.post('/', createPart);
router.patch('/:id', updatePart);



// POST /api/documents - Upload document (requires partId in body)
router.post('/', upload.single('document'), documentController.uploadDocument);

// GET /api/documents/part/:partId - Get documents by part ID
router.get('/part/:partId', documentController.getDocumentsByPartId);

// DELETE /api/documents/:documentId - Delete document
router.delete('/:documentId', documentController.deleteDocument);
export default router;