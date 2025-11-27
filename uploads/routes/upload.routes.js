import express from "express";
import multer from "multer";
import {
  uploadFile,
  getAllFiles,
  downloadFile,
  deleteFile,
} from "../controllers/upload.controller.js";

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "backend/uploads/files"),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// Routes
router.post("/upload", upload.single("file"), uploadFile);
router.get("/", getAllFiles);
router.get("/:id/download", downloadFile);
router.delete("/:id", deleteFile);

export default router;
