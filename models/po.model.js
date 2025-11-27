import mongoose from 'mongoose';
const materialSchema = new mongoose.Schema({
  srNo: { type: Number, required: true },       
  partNumber: { type: mongoose.Schema.Types.ObjectId, ref: 'Part', required: true },
  materialCode: { type: String, required: true }, 
  materialDescriptionSpecification: { type: String, required: true },
  HsnSacCode: { type: String, required: true, trim: true },
  quantity: { type: Number, required: true, min: 1 },
  deliverySchedule: { type: Date, required: true },
  unitPrice: { type: Number, required: true, min: 0 },
  freight: { type: Number, required: true, min: 0 },
  gst: { type: Number, required: true, min: 0 },
  isDelivered: { type: Boolean, default: false },
});

const poSchema = new mongoose.Schema({
  poNumber: { type: String, required: true, unique: true },
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  poOrderNumber: { type: String, required: true, unique: true },
  poOrderDate: { type: Date, required: true },
  purchaseOrg: { type: String, required: true },
  termsOfDelivery: { type: String, required: true },
  paymentTerms: { type: String, required: true },
  deliveryAddress: { type: String, required: true },
  placeOfSupply: { type: String, required: true },
  materials: [materialSchema],
  netAmount: { type: Number, required: true, min: 0 },
  freightCharges: { type: Number, required: true, min: 0 },
  taxes: { type: Number, required: true, min: 0 },
  totalValue: { type: Number, required: true, min: 0 },
  isOpen: { type: Boolean, default: true },
  isCancelled: { type: Boolean, default: false },
  documents: [{ type: String }],
}, { timestamps: true, versionKey: false });

const PurchaseOrder = mongoose.model('PurchaseOrder', poSchema);
export default PurchaseOrder;
