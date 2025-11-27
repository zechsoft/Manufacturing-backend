import { v2 as cloudinary } from "cloudinary";
import streamifier from "streamifier";
import sanitizeFilename from 'sanitize-filename';
import mongoose from 'mongoose';
import Document from '../../models/document.model.js'; // Create this model
import Part from '../../models/part.model.js'; // Your existing part model

// Upload document and associate with part
const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Validate part ID
    const { partId } = req.body;
    if (!partId || !mongoose.Types.ObjectId.isValid(partId)) {
      return res.status(400).json({ error: 'Valid part ID is required' });
    }

    // Verify part exists
    const part = await Part.findById(partId);
    if (!part) {
      return res.status(404).json({ error: 'Part not found' });
    }

    // Generate safe filename
    const originalName = req.file.originalname;
    const extension = originalName.split('.').pop() || '';
    const baseName = sanitizeFilename(originalName.replace(/\.[^/.]+$/, ""));
    const sanitizedFilename = `${baseName}_${Date.now()}.${extension}`;

    const streamUpload = (fileBuffer) => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            resource_type: 'raw',
            public_id: `parts/${partId}/documents/${sanitizedFilename}`,
            overwrite: false,
            access_mode: 'public',
            context: `filename=${originalName}|attachment=true`,
            tags: ['part_document']
          },
          (error, result) => {
            if (result) {
              resolve(result);
            } else {
              reject(error);
            }
          }
        );
        streamifier.createReadStream(fileBuffer).pipe(stream);
      });
    };

    const result = await streamUpload(req.file.buffer);
    
    // Create download-friendly URL
    const downloadUrl = cloudinary.url(result.public_id, {
      resource_type: 'raw',
      flags: 'attachment',
      secure: true,
      sign_url: false
    });

    // Create document record
    const newDocument = new Document({
      url: downloadUrl,
      public_id: result.public_id,
      original_name: originalName,
      part: partId
    });
    
    const savedDocument = await newDocument.save();

    // Add document to part
    part.documents.push(savedDocument._id);
    await part.save();

    res.status(201).json({ 
      _id: savedDocument._id,
      url: downloadUrl,
      original_name: originalName,
      part: partId
    });
    
  } catch (error) {
    console.error('Document upload error:', error);
    res.status(500).json({ 
      error: 'Document upload failed',
      details: error.message
    });
  }
};

// Get all documents for a specific part
const getDocumentsByPartId = async (req, res) => {
  try {
    const { partId } = req.params;
    
    // Validate part ID
    if (!mongoose.Types.ObjectId.isValid(partId)) {
      return res.status(400).json({ error: 'Invalid part ID' });
    }

    // Verify part exists
    const part = await Part.findById(partId);
    if (!part) {
      return res.status(404).json({ error: 'Part not found' });
    }

    // Get documents with pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const documents = await Document.find({ part: partId })
      .skip(skip)
      .limit(limit)
      .lean();

    const totalDocuments = await Document.countDocuments({ part: partId });

    res.status(200).json({
      total: totalDocuments,
      page,
      pages: Math.ceil(totalDocuments / limit),
      documents
    });
    
  } catch (error) {
    console.error('Error fetching documents:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Delete a specific document
const deleteDocument = async (req, res) => {
  try {
    const { documentId } = req.params;
    
    // Validate document ID
    if (!mongoose.Types.ObjectId.isValid(documentId)) {
      return res.status(400).json({ error: 'Invalid document ID' });
    }

    // Find and delete document
    const document = await Document.findById(documentId);
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Delete from Cloudinary
    await cloudinary.uploader.destroy(document.public_id, {
      resource_type: 'raw'
    });

    // Remove from part
    await Part.findByIdAndUpdate(document.part, {
      $pull: { documents: documentId }
    });

    // Delete document record
    await Document.findByIdAndDelete(documentId);

    res.status(200).json({ message: 'Document deleted successfully' });
    
  } catch (error) {
    console.error('Error deleting document:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

export default {
  uploadDocument,
  getDocumentsByPartId,
  deleteDocument
};