import mongoose from 'mongoose';

const batchSchema = new mongoose.Schema({
  batch_number: {
    type: String,
    required: true,
    unique: true
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Order'
  },
  part: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Part'
  },
  target_quantity: {
    type: Number,
    required: true,
    min: 1
  },
  achieved_quantity: {
    type: Number,
    default: 0,
    min: 0
  },
  planned_start: {
    type: Date,
    required: true
  },
  planned_end: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    required: true,
    enum: ['rework', 'in_progress', 'approved', 'rejected', 'move_to_scrap'],
    default: 'scheduled'
  },
  processSteps: {
    type: [{
      processName: {
        type: String,
        required: true
      },
      incomingVariation: {
        type: [{
          qualityParameterName: { type: String, required: true },
          description: String,
          status: {
            type: Boolean,
            default: false
          },
          notes: {
            type: String
          }
        }],
        default: []
      },
      desiredOutcome: {
        type: [{
          qualityParameterName: { type: String, required: true },
          description: String,
          status: {
            type: Boolean,
            default: false
          },
          notes: {
            type: String
          }
        }],
        default: []
      },
      toolsMaterials: {
        type: [String],
        default: []
      }
    }],
    required: true,
    validate: {
      validator: function(steps) {
        return steps.length >= 1 && steps.length <= 4;
      },
      message: 'Batch must have between 1 and 4 process steps'
    }
  },
  description: {
    type: String,
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true }
});

const Batch = mongoose.model('Batch', batchSchema);
export default Batch;