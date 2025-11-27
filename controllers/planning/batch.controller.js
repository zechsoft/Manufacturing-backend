import mongoose from 'mongoose';
import Batch from '../../models/batch.model.js';
import Order from '../../models/order.model.js';
import Part from '../../models/part.model.js';

// Helper: Validate railway time format (HH:MM)
const isValidTimeFormat = (timeString) => {
  return /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(timeString.trim());
};

// Helper: Parse date and time to create Date object
const parseDateTime = (dateString, timeString) => {
  const [year, month, day] = dateString.split('-').map(Number);
  const [hours, minutes] = timeString.split(':').map(Number);
  return new Date(year, month - 1, day, hours, minutes);
};

// Helper: Generate process steps from part's process steps using indices
const generateProcessSteps = (partProcessSteps, indices) => {
  return indices.map(index => {
    const step = partProcessSteps[index];
    if (!step) {
      throw new Error(`Process step at index ${index} not found in part`);
    }
    
    return {
      processName: step.processName,
      incomingVariation: step.incomingVariation?.map(iv => ({
        qualityParameterName: iv.qualityParameterName,
        description: iv.description || '',
        status: false, // Default to false
        notes: ''
      })) || [],
      desiredOutcome: step.desiredOutcome?.map(outcome => ({
        qualityParameterName: outcome.qualityParameterName,
        description: outcome.description || '',
        status: false, // Default to false
        notes: ''
      })) || [],
      toolsMaterials: step.toolsMaterials ? [...step.toolsMaterials] : [] // Copy the array safely
    };
  });
};

// Create a new batch with railway time
export const createBatch = async (req, res) => {
  try {
    const { 
      order, 
      part, 
      target_quantity, 
      planned_start_date,  // Date part only (YYYY-MM-DD)
      planned_end_date,    // Date part only (YYYY-MM-DD)
      planned_start_time,  // Railway time (HH:MM)
      planned_end_time,    // Railway time (HH:MM)
      processStepIndices   // Array of indices like [0, 2, 3] for 1st, 3rd, 4th steps
    } = req.body;

    // Validate required fields
    if (!planned_start_date || !planned_end_date || 
        !planned_start_time || !planned_end_time) {
      return res.status(400).json({
        error: 'All date and time fields are required'
      });
    }

    // Validate process step indices
    if (!processStepIndices || !Array.isArray(processStepIndices) || 
        processStepIndices.length === 0 || processStepIndices.length > 4) {
      return res.status(400).json({
        error: 'processStepIndices must be an array with 1-4 valid indices'
      });
    }

    // Validate all indices are numbers
    if (!processStepIndices.every(index => typeof index === 'number' && index >= 0)) {
      return res.status(400).json({
        error: 'All process step indices must be non-negative numbers'
      });
    }

    // Validate time formats
    if (!isValidTimeFormat(planned_start_time) || !isValidTimeFormat(planned_end_time)) {
      return res.status(400).json({
        error: 'Time format must be 24-hour "HH:MM" (e.g., "08:00" or "13:30")'
      });
    }

    // Create datetime objects
    const planned_start = parseDateTime(planned_start_date, planned_start_time);
    const planned_end = parseDateTime(planned_end_date, planned_end_time);

    // Validate order exists
    const orderExists = await Order.findById(order)
      .populate('parts.part_number', 'partNumber');
    if (!orderExists) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Validate part exists and get full part data including processSteps
    const partExists = await Part.findById(part);
    if (!partExists) {
      return res.status(404).json({ error: 'Part not found' });
    }

    // Validate part belongs to order
    const partInOrder = orderExists.parts.find(p => 
      p.part_number._id.equals(part)
    );
    
    if (!partInOrder) {
      return res.status(400).json({ 
        error: 'This part is not associated with the specified order' 
      });
    }

    // Validate process step indices against part's process steps
    const maxIndex = partExists.processSteps.length - 1;
    const invalidIndices = processStepIndices.filter(index => index > maxIndex);
    
    if (invalidIndices.length > 0) {
      return res.status(400).json({
        error: `Invalid process step indices: ${invalidIndices.join(', ')}. Part has ${partExists.processSteps.length} process steps (indices 0-${maxIndex})`
      });
    }

    // Generate process steps from part's process steps
    let generatedProcessSteps;
    try {
      generatedProcessSteps = generateProcessSteps(partExists.processSteps, processStepIndices);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }

    // Validate target quantity
    if (target_quantity > partInOrder.quantity) {
      return res.status(400).json({
        error: `Target quantity exceeds ordered quantity. Ordered: ${partInOrder.quantity}`
      });
    }

    // Validate time consistency
    if (planned_start >= planned_end) {
      return res.status(400).json({
        error: 'Start datetime must be before end datetime'
      });
    }

    // Create batch with auto-generated process steps
    const batch = new Batch({
      order,
      part,
      target_quantity,
      planned_start,
      planned_end,
      status: 'in_progress',
      batch_number: `BATCH-${Date.now()}`,
      processSteps: generatedProcessSteps
    });

    await batch.save();
    
    // Populate references for response
    const newBatch = await Batch.findById(batch._id)
      .populate('order', 'order_number po_number')
      .populate('part', 'partNumber description');

    res.status(201).json(newBatch);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Batch number must be unique' });
    }
    res.status(400).json({ error: error.message });
  }
};

// Update batch with railway time
export const updateBatch = async (req, res) => {
  try {
    const { 
      planned_start_date,
      planned_end_date,
      planned_start_time,
      planned_end_time,
      processStepIndices, // Allow updating process steps
      ...updateData
    } = req.body;
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'Invalid batch ID' });
    }

    const batch = await Batch.findById(req.params.id);
    if (!batch) {
      return res.status(404).json({ error: 'Batch not found' });
    }

    let planned_start = batch.planned_start;
    let planned_end = batch.planned_end;

    // Handle process steps update
    if (processStepIndices) {
      if (!Array.isArray(processStepIndices) || 
          processStepIndices.length === 0 || processStepIndices.length > 4) {
        return res.status(400).json({
          error: 'processStepIndices must be an array with 1-4 valid indices'
        });
      }

      if (!processStepIndices.every(index => typeof index === 'number' && index >= 0)) {
        return res.status(400).json({
          error: 'All process step indices must be non-negative numbers'
        });
      }

      // Get part data to validate indices and generate new process steps
      const partExists = await Part.findById(batch.part);
      if (!partExists) {
        return res.status(404).json({ error: 'Associated part not found' });
      }

      const maxIndex = partExists.processSteps.length - 1;
      const invalidIndices = processStepIndices.filter(index => index > maxIndex);
      
      if (invalidIndices.length > 0) {
        return res.status(400).json({
          error: `Invalid process step indices: ${invalidIndices.join(', ')}. Part has ${partExists.processSteps.length} process steps (indices 0-${maxIndex})`
        });
      }

      try {
        updateData.processSteps = generateProcessSteps(partExists.processSteps, processStepIndices);
      } catch (error) {
        return res.status(400).json({ error: error.message });
      }
    }

    // Handle datetime updates
    if (planned_start_date || planned_start_time) {
      const datePart = planned_start_date || 
        batch.planned_start.toISOString().split('T')[0];
      const timePart = planned_start_time || 
        `${batch.planned_start.getHours().toString().padStart(2, '0')}:${batch.planned_start.getMinutes().toString().padStart(2, '0')}`;
      
      if (!isValidTimeFormat(timePart)) {
        return res.status(400).json({
          error: 'Start time format must be 24-hour "HH:MM"'
        });
      }

      planned_start = parseDateTime(datePart, timePart);
      updateData.planned_start = planned_start;
    }

    if (planned_end_date || planned_end_time) {
      const datePart = planned_end_date || 
        batch.planned_end.toISOString().split('T')[0];
      const timePart = planned_end_time || 
        `${batch.planned_end.getHours().toString().padStart(2, '0')}:${batch.planned_end.getMinutes().toString().padStart(2, '0')}`;
      
      if (!isValidTimeFormat(timePart)) {
        return res.status(400).json({
          error: 'End time format must be 24-hour "HH:MM"'
        });
      }

      planned_end = parseDateTime(datePart, timePart);
      updateData.planned_end = planned_end;
    }

    // Validate time consistency
    if (planned_start >= planned_end) {
      return res.status(400).json({
        error: 'Start datetime must be before end datetime'
      });
    }

    // Handle quantity validation if updating target_quantity
    if (updateData.target_quantity) {
      const order = await Order.findById(batch.order)
        .populate('parts.part_number', '_id');
      
      const partInOrder = order.parts.find(p => 
        p.part_number._id.equals(batch.part)
      );
      
      if (!partInOrder) {
        return res.status(400).json({ 
          error: 'Part no longer associated with order' 
        });
      }
      
      if (updateData.target_quantity > partInOrder.quantity) {
        return res.status(400).json({
          error: `Target quantity exceeds ordered quantity. Ordered: ${partInOrder.quantity}`
        });
      }
    }

    // Prevent changing order/part relationships
    if (updateData.order || updateData.part) {
      return res.status(400).json({
        error: 'Cannot change order or part associations after creation'
      });
    }

    const updatedBatch = await Batch.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    )
      .populate('order', 'order_number po_number')
      .populate('part', 'partNumber description');

    if (!updatedBatch) {
      return res.status(404).json({ error: 'Batch not found' });
    }

    res.status(200).json(updatedBatch);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Batch number must be unique' });
    }
    res.status(400).json({ error: error.message });
  }
};

// Get all batches
export const getAllBatches = async (req, res) => {
  try {
    const batches = await Batch.find({})
      .populate('order', 'order_number po_number customer_id company_name')
      .populate('part', 'partNumber description rawMaterial')
      .sort({ createdAt: -1 });
    
    res.status(200).json(batches);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single batch
export const getBatchById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'Invalid batch ID' });
    }

    const batch = await Batch.findById(req.params.id)
      .populate('order', 'order_number po_number customer_id company_name delivery_date')
      .populate('part', 'partNumber description rawMaterial processSteps');
    
    if (!batch) {
      return res.status(404).json({ error: 'Batch not found' });
    }
    
    res.status(200).json(batch);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete batch
export const deleteBatch = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'Invalid batch ID' });
    }

    const batch = await Batch.findByIdAndDelete(req.params.id);
    
    if (!batch) {
      return res.status(404).json({ error: 'Batch not found' });
    }
    
    res.status(200).json({ 
      message: 'Batch deleted successfully',
      batch_number: batch.batch_number
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};