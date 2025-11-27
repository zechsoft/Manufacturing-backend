import ProductionTracking from '../../models/tracking.order.model.js';
import Order from '../../models/order.model.js';
import Part from '../../models/part.model.js';
import mongoose from 'mongoose';

// Create new production tracking
export const createProductionTracking = async (req, res) => {
  try {
    const { orderId, partId } = req.body;
    
    // Validate order and part
    const [order, part] = await Promise.all([
      Order.findById(orderId),
      Part.findById(partId)
    ]);
    
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (!part) return res.status(404).json({ message: 'Part not found' });
    
    // Check if tracking already exists
    const existingTracking = await ProductionTracking.findOne({ 
      order: orderId, 
      part: partId 
    });
    
    if (existingTracking) {
      return res.status(400).json({ 
        message: 'Tracking already exists for this order/part combination' 
      });
    }
    
    // Create steps from part's process steps
    const steps = part.processSteps.map(step => ({
      stepName: step.processName,
      completedQuantity: 0
    }));
    
    // Create new tracking
    const newTracking = new ProductionTracking({
      order: orderId,
      part: partId,
      steps
    });
    
    const savedTracking = await newTracking.save();
    res.status(201).json(savedTracking);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all production trackings
export const getAllProductionTrackings = async (req, res) => {
  try {
    const { status, orderId, partId } = req.query;
    const filter = {};
    
    if (status) filter.status = status;
    if (orderId) filter.order = new mongoose.Types.ObjectId(orderId);
    if (partId) filter.part = new mongoose.Types.ObjectId(partId);
    
    const trackings = await ProductionTracking.find(filter)
      .populate('order', 'order_number status')
      .populate('part', 'partNumber description');
      
    res.json(trackings);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single tracking by ID
export const getTrackingById = async (req, res) => {
  try {
    const tracking = await ProductionTracking.findById(req.params.id)
      .populate('order', 'order_number customer_id company_name delivery_date')
      .populate('part', 'partNumber description rawMaterial');
      
    if (!tracking) {
      return res.status(404).json({ message: 'Tracking record not found' });
    }
    
    res.json(tracking);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update step quantity
export const updateStepQuantity = async (req, res) => {
 try {
    const { trackingId } = req.params;
    const { quantity, stepIndex } = req.body;

    // Validate inputs
    if (isNaN(stepIndex) || stepIndex < 0) {
      console.log('Invalid step index:', stepIndex);
      return res.status(400).json({ message: 'Invalid step index' });
    }
    
    if (typeof quantity !== 'number' || quantity < 0) {
      return res.status(400).json({ message: 'Quantity must be a positive number' });
    }

    // Atomic update operation
    const result = await ProductionTracking.updateOne(
      {
        _id: trackingId,
        [`steps.${stepIndex}`]: { $exists: true } // Ensure step exists
      },
      {
        $set: {
          [`steps.${stepIndex}.completedQuantity`]: quantity,
          [`steps.${stepIndex}.timestamp`]: new Date()
        }
      }
    );

    // Handle results
    if (result.matchedCount === 0) {
      return res.status(404).json({
        message: 'Tracking record not found or step index invalid'
      });
    }

    if (result.modifiedCount === 0) {
      return res.status(200).json({
        message: 'Quantity unchanged (already at specified value)'
      });
    }

    // Optional: Auto-update status if needed
    await updateTrackingStatusIfNeeded(trackingId);

    // Return updated document
    const updatedTracking = await ProductionTracking.findById(trackingId);
    res.json(updatedTracking);
  } catch (error) {
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message 
    });
  }
};

// Helper function to update tracking status
const updateTrackingStatusIfNeeded = async (trackingId) => {
  const tracking = await ProductionTracking.findById(trackingId)
    .populate('order', 'parts')
    .populate('part', '_id');

  if (!tracking) return;

  // Find part quantity in order
  const partItem = tracking.order.parts.find(p => 
    p.part_number.equals(tracking.part._id)
  );
  
  if (!partItem) return;

  const orderedQuantity = partItem.quantity;
  const lastStep = tracking.steps[tracking.steps.length - 1];
  
  // Update status based on completion
  if (lastStep.completedQuantity >= orderedQuantity) {
    await ProductionTracking.updateOne(
      { _id: trackingId },
      { $set: { status: 'completed' } }
    );
  } else if (tracking.status === 'pending') {
    await ProductionTracking.updateOne(
      { _id: trackingId },
      { $set: { status: 'in-progress' } }
    );
  }
};

// Update tracking status
export const updateTrackingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'in-progress', 'completed'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }
    
    const updatedTracking = await ProductionTracking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    
    if (!updatedTracking) {
      return res.status(404).json({ message: 'Tracking record not found' });
    }
    
    res.json(updatedTracking);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete tracking
export const deleteTracking = async (req, res) => {
  try {
    const tracking = await ProductionTracking.findByIdAndDelete(req.params.id);
    
    if (!tracking) {
      return res.status(404).json({ message: 'Tracking record not found' });
    }
    
    res.json({ message: 'Tracking record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get tracking by order and part
export const getTrackingByOrderAndPart = async (req, res) => {
  try {
    const { orderId, partId } = req.params;
    
    const tracking = await ProductionTracking.findOne({
      order: orderId,
      part: partId
    })
    .populate('order', 'order_number status delivery_date')
    .populate('part', 'partNumber description');
    
    if (!tracking) {
      return res.status(404).json({ 
        message: 'Tracking record not found for this order/part combination' 
      });
    }
    
    res.json(tracking);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};