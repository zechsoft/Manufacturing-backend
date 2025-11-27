import mongoose from 'mongoose';
const partSchema = new mongoose.Schema({
  part_number: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Part'
  },
  quantity: {
    type: Number,
    required: true
  }
});

const orderSchema = new mongoose.Schema({
  order_number: {
    type: String,
    required: true,
    unique: true,
  },
  po_number: {
    type: String,
    required: true
  },
  customer_id: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Customer'
  },
  company_name: {
    type: String,
    required: true
  },
  ordered_date: {
    type: Date,
    required: true
  },
  delivery_date: {
    type: Date,
    required: true
  },
  planning_date: {
    type: Date,
    required: true
  },
  production_date: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'adminApproved', 'productionHeadApproved', 'businessHeadApproved'],
    default: 'pending' 
  },   
  uploaded_by: {
    type: String,
    required: true
  },
  parts: [partSchema]
});

const Order = mongoose.model('Order', orderSchema);
export default Order;