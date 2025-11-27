import mongoose from 'mongoose';
import Order from '../../models/order.model.js';
import Customer from '../../models/customer.model.js';

export const createOrder = async (req, res) => {
  try {
    const { customer_id, parts } = req.body;
    
    // Validate customer exists
    const customer = await Customer.findById(customer_id);
    if (!customer) {
      return res.status(400).json({ message: 'Customer not found' });
    }
    
    // Validate all parts are approved for this customer
    const approvedPartIds = customer.partNumbers.map(id => id.toString());
    const invalidParts = [];
    
    for (const partItem of parts) {
      const partId = partItem.part_number.toString();
      if (!approvedPartIds.includes(partId)) {
        invalidParts.push(partId);
      }
    }
    
    if (invalidParts.length > 0) {
      return res.status(400).json({
        message: 'Some parts are not approved for this customer',
        invalidParts
      });
    }
    
    // Auto-generate order number
    const orderNumber = `ORD-${Date.now()}`;

    // Create order with validated data
    const order = new Order({
      ...req.body,
      order_number: orderNumber,
      company_name: customer.companyName,
      status: 'pending',
      uploaded_by: 'system'
    });
    
    const savedOrder = await order.save();
    
    // Populate parts details for response
    const populatedOrder = await Order.findById(savedOrder._id)
      .populate('customer_id')
      .populate('parts.part_number');
    
    res.status(201).json(populatedOrder);
  } catch (error) {
    res.status(400).json({ 
      message: 'Order creation failed',
      error: error.message 
    });
  }
};

export const updateOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { id } = req.params;
    const order = await Order.findById(id).session(session);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Critical fields that should reset status to 'pending'
    const criticalFields = [
      'po_number', 
      'customer_id',
      'ordered_date',
      'delivery_date',
      'planning_date',
      'production_date',
      'parts'
    ];

    // Check if any critical fields are being updated
    const hasCriticalUpdate = Object.keys(req.body).some(field => 
      criticalFields.includes(field)
    );

    // Reset status if critical fields are updated
    if (hasCriticalUpdate) {
      req.body.status = 'pending';
    }

    // Handle customer update
    if (req.body.customer_id) {
      const newCustomer = await Customer.findById(req.body.customer_id).session(session);
      if (!newCustomer) {
        throw new Error('New customer not found');
      }
      req.body.company_name = newCustomer.companyName;
    }

    // Handle parts validation
    if (req.body.parts) {
      const customerId = req.body.customer_id || order.customer_id;
      const customer = await Customer.findById(customerId).session(session);
      
      if (!customer) {
        throw new Error('Customer not found');
      }

      // Get approved part IDs
      const approvedPartIds = customer.partNumbers.map(id => id.toString());
      const invalidParts = [];

      // Validate each part
      for (const partItem of req.body.parts) {
        const partId = partItem.part_number.toString();
        if (!approvedPartIds.includes(partId)) {
          invalidParts.push(partId);
        }
      }

      if (invalidParts.length > 0) {
        throw new Error(`Parts not approved: ${invalidParts.join(', ')}`);
      }
    }

    // Update order fields
    Object.assign(order, req.body);
    const updatedOrder = await order.save({ session });
    
    await session.commitTransaction();
    session.endSession();

    // Populate for response
    const populatedOrder = await Order.findById(updatedOrder._id)
      .populate('customer_id')
      .populate('parts.part_number');

    res.json(populatedOrder);
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ 
      message: 'Order update failed',
      error: error.message 
    });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate({
        path: 'customer_id',
        select: 'companyName email phone'
      })
      .populate({
        path: 'parts.part_number',
        select: 'name description'
      })
      .lean();

    res.json(orders);
  } catch (error) {
    res.status(500).json({ 
      message: 'Failed to retrieve orders',
      error: error.message 
    });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id)
      .populate('customer_id')
      .populate('parts.part_number');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ 
      message: 'Failed to retrieve order',
      error: error.message 
    });
  }
};