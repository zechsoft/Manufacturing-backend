import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema({
  customerId: {
    type: String,
    required: true,
    unique: true,
    default: () => `CUST${Math.floor(100 + Math.random() * 900)}` // Generates CUSTXXX
  },
  companyName: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  address: {
    type: String,
    required: true,
    trim: true
  },
  partNumbers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Part'
  }],
  GST: {
    type: String,
    required: true,
    trim: true,
    match: [/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GST format']
  },
  PAN: {
    type: String,
    required: true,
    trim: true,
    uppercase: true,
    match: [/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format']
  },
  TAN: {
    type: String,
    required: true,
    trim: true,
    uppercase: true,
    match: [/^[A-Z]{4}[0-9]{5}[A-Z]{1}$/, 'Invalid TAN format']
  },
  commercialEmail: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  creditTerms: {
    type: String,
    required: true,
    enum: ['Advance', 'Net 7', 'Net 10', 'Net 15', 'Net 30', 'Net 60'],
    default: 'Net 30'
  },
  creditDays: {
    type: Number,
    required: true,
    min: 0,
    default: 30
  },
  vendorType: {
    type: String,
    required: true,
    trim: true
  },
  vendorCode: {
    type: Number,
    required: true,
    unique: true,
    trim: true
  },
  accountHolderName: {
    type: String,
    trim: true
  },
  bankName: {
    type: String,
    trim: true
  },
  accountNumber: {
    type: String,
    trim: true
  },
  ifscCode: {
    type: String,
    trim: true,
    uppercase: true
  },
  branch: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Auto-generate customer ID before saving
customerSchema.pre('save', function(next) {
  if (!this.customerId) {
    this.customerId = `CUST${Math.floor(100 + Math.random() * 900)}`;
  }
  next();
});

const Customer = mongoose.model('Customer', customerSchema);

export default Customer;
