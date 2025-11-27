//in use
import mongoose from 'mongoose';

const MaterialSchema = new mongoose.Schema({
  materialId: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    validate: {
      validator: v => /^RM-[A-Z0-9]{3,10}$/.test(v),
      message: 'Material ID must follow RM-XXX format'
    }
  },
  name: {
    type: String,
    required: true
  },
  description: String,
  unit: {
    type: String,
    required: true,
    enum: ['kg', 'g', 'tons', 'pieces', 'meters']
  },
  currentStock: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  minStockLevel: {
    type: Number,
    min: 0,
    default: 0
  },
  supplier: String,
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret) => {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

const RawMaterial = mongoose.model('RawMaterial', MaterialSchema);
export default RawMaterial;
