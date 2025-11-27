import fs from "fs";
import path from "path";
import { Upload } from "../models/upload.model.js";

const uploadDir = path.join(process.cwd(), "backend/uploads/files");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// 📥 Upload file
export const uploadFile = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const newFile = new Upload({
      originalName: req.file.originalname,
      filePath: req.file.path,
      mimeType: req.file.mimetype,
      size: req.file.size,
      uploadedBy: req.user?._id || null,
    });

    await newFile.save();
    res.status(201).json({ message: "File uploaded successfully", file: newFile });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// 📄 Get all files
export const getAllFiles = async (req, res) => {
  try {
    const files = await Upload.find().sort({ createdAt: -1 });
    res.json(files);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch files" });
  }
};

// 📤 Download file
export const downloadFile = async (req, res) => {
  try {
    const file = await Upload.findById(req.params.id);
    if (!file) return res.status(404).json({ message: "File not found" });

    res.download(file.filePath, file.originalName);
  } catch (error) {
    res.status(500).json({ message: "Download failed" });
  }
};

// ❌ Delete file
export const deleteFile = async (req, res) => {
  try {
    const file = await Upload.findById(req.params.id);
    if (!file) return res.status(404).json({ message: "File not found" });

    fs.unlinkSync(file.filePath);
    await file.deleteOne();
    res.json({ message: "File deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete file" });
  }
};
