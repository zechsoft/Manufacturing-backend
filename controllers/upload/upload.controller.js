import { v2 as cloudinary } from "cloudinary";
import streamifier from "streamifier";

const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const originalExtension = req.file.originalname.split('.').pop();
    const sanitizedFilename = req.file.originalname
      .replace(/[^\w\s.-]/gi, '') // Remove special characters
      .replace(/\s+/g, '_');       // Replace spaces with underscores

    const streamUpload = (fileBuffer) => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            resource_type: 'raw',
            public_id: `documents/${sanitizedFilename}`,
            overwrite: true,
            access_mode: 'public',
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
    
    // Create download-friendly URL with forced attachment and original extension
    const downloadUrl = cloudinary.url(result.public_id, {
      resource_type: 'raw',
      flags: 'attachment',
      secure: true,
      sign_url: false,
      transformation: [
        { 
          fetch_format: originalExtension,
          type: 'fetch'
        }
      ]
    });

    res.status(200).json({ 
      url: downloadUrl,
      public_id: result.public_id,
      original_name: req.file.originalname,
      download_url: downloadUrl
    });
    
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ 
      error: 'Document upload failed',
      details: error.message
    });
  }
};

export default uploadDocument;