import Part from '../../models/part.model.js';
import Customer from '../../models/customer.model.js';

// Helper: Validate required fields for POST
const validatePartInput = (body) => {
  const errors = [];

  if (!body.partNumber) errors.push('partNumber is required');
  if (!body.rawMaterial) errors.push('rawMaterial is required');
  if (body.quantityPerScrew === undefined) errors.push('quantityPerScrew is required');
  if (!Array.isArray(body.processSteps) || body.processSteps.length === 0) {
    errors.push('At least one processStep is required');
  } else {
    body.processSteps.forEach((step, index) => {
      if (!step.processName) errors.push(`processSteps[${index}].processName is required`);
      if (!Array.isArray(step.incomingVariation)) errors.push(`processSteps[${index}].incomingVariation must be an array`);
      if (!Array.isArray(step.desiredOutcome)) errors.push(`processSteps[${index}].desiredOutcome must be an array`);
    });
  }

  return errors;
};

// GET all parts
export const getAllParts = async (req, res) => {
  try {
    const parts = await Part.find()
      .populate('customer')
      .populate('documents'); // Add this to populate documents
    
    // Transform the data to match frontend expectations
    const transformedParts = parts.map(part => ({
      ...part.toObject(),
      documents: part.documents || [] // Ensure documents is always an array
    }));
    
    res.status(200).json(transformedParts);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
};

// POST create a new part
export const createPart = async (req, res) => {
  const validationErrors = validatePartInput(req.body);
  if (validationErrors.length > 0) {
    return res.status(422).json({ error: 'Validation failed', details: validationErrors });
  }

  try {
    // Ensure documents is always an array
    const partData = {
      ...req.body,
      documents: req.body.documents || []
    };
    
    const part = new Part(partData);
    await part.save();
    await Customer.findByIdAndUpdate(
       part.customer,         
       { $addToSet: { partNumbers: part._id } },  
       { new: true }
    );
    console.log("Part created successfully:", part);
    res.status(201).json(part);
  } catch (err) {
    const isDuplicate = err.code === 11000;
    res.status(400).json({
      error: isDuplicate ? 'Duplicate partNumber' : 'Failed to create part',
      details: err.message
    });
  }
};

// PATCH update part by ID
export const updatePart = async (req, res) => {
  const { id } = req.params;
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({ error: 'Invalid part ID format' });
  }

  try {
    // Ensure documents is always an array
    const updateData = {
      ...req.body,
      documents: req.body.documents || []
    };
    
    const updatedPart = await Part.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true
    }).populate('customer').populate('documents');

    if (!updatedPart) {
      return res.status(404).json({ error: 'Part not found' });
    }

    // Transform the data to match frontend expectations
    const transformedPart = {
      ...updatedPart.toObject(),
      documents: updatedPart.documents || []
    };

    res.status(200).json(transformedPart);
  } catch (err) {
    res.status(400).json({ error: 'Failed to update part', details: err.message });
  }
};