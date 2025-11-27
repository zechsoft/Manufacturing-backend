import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  url: { 
    type: String, 
    required: true 
  },
  public_id: { 
    type: String, 
    required: true 
  },
  original_name: { 
    type: String, 
    required: true 
  },
  part: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Part', 
    required: true 
  },
  uploaded_at: { 
    type: Date, 
    default: Date.now 
  }
});

const Document = mongoose.model('Document', documentSchema);
export default Document;