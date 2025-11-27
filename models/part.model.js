import mongoose from 'mongoose';

const partSchema = new mongoose.Schema({
  partNumber: { type: String, unique: true },
  description: String,
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  // Change documents to be an array of strings instead of ObjectIds
  // This matches what the frontend expects
  documents: { 
    type: [String], 
    default: [] // Ensure it's always an array
  },
  rawMaterial: { type: String, required: true },
  quantityPerScrew: { type: Number, required: true },
  processSteps: {
    type: [{
      processName: { type: String, required: true },
      incomingVariation: {
        type: [{
          qualityParameterName: { type: String, required: true },
          description: String,
        }],
        default: [] // Ensure it's always an array
      },
      desiredOutcome: {
        type: [{
          qualityParameterName: { type: String, required: true },
          description: String,
        }],
        default: [] // Ensure it's always an array
      },
      toolsMaterials: {
        type: [String],
        default: [] // Ensure it's always an array
      }
    }],
    required: true,
    default: [] // Ensure it's always an array
  }
}, {
  timestamps: true // Add createdAt and updatedAt automatically
});

const Part = mongoose.model('Part', partSchema);
export default Part;