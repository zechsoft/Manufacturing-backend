import mongoose from 'mongoose';

const productionTrackingStepSchema = new mongoose.Schema({
  stepName: {
    type: String,
    required: true
  },
  completedQuantity: {
    type: Number,
    default: 0,
    min: 0
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const productionTrackingSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  part: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Part',
    required: true
  },
  steps: [productionTrackingStepSchema],
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed'],
    default: 'pending'
  }
}, {
  timestamps: true
});

// Prevent duplicate tracking entries for same order+part
productionTrackingSchema.index(
  { order: 1, part: 1 },
  { unique: true }
);

const ProductionTracking = mongoose.model('ProductionTracking', productionTrackingSchema);
export default ProductionTracking;