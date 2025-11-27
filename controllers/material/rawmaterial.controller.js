import RawMaterial from '../../models/rawmaterial.model.js';

// Create new raw material
export const createMaterial = async (req, res) => {
  try {
    // Validate materialId format
    if (!/^RM-[A-Z0-9]{3,10}$/.test(req.body.materialId)) {
      return res.status(400).json({
        message: 'Material ID must follow RM-XXX format (3-10 uppercase alphanumeric characters)'
      });
    }

    const material = new RawMaterial({
      ...req.body,
      materialId: req.body.materialId.toUpperCase() // Ensure uppercase
    });
    
    await material.save();
    res.status(201).json(material);
  } catch (error) {
    handleControllerError(error, res);
  }
};

// Get all materials
export const getAllMaterials = async (req, res) => {
  try {
    const materials = await RawMaterial.find().sort({ lastUpdated: -1 });
    res.json(materials);
  } catch (error) {
    handleControllerError(error, res);
  }
};

// Update raw material
export const updateMaterial = async (req, res) => {
  try {
    const { materialId } = req.params;
    const updates = { ...req.body, lastUpdated: Date.now() };

    console.log('Updating material with ID:', materialId);
    console.log('Updates:', updates);
    const material = await RawMaterial.findOneAndUpdate(
      { _id: materialId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }

    res.json(material);
  } catch (error) {
    handleControllerError(error, res);
  }
};

// Delete raw material
export const deleteMaterial = async (req, res) => {
  try {
    const { materialId } = req.params;
    const material = await RawMaterial.findOneAndDelete({ 
      _id: materialId 
    });

    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }

    res.json({ 
      message: 'Material deleted successfully',
      deletedMaterial: material
    });
  } catch (error) {
    handleControllerError(error, res);
  }
};

// Centralized error handler
const handleControllerError = (error, res) => {
  console.error('Controller Error:', error);
  
  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map(err => err.message);
    return res.status(400).json({ message: 'Validation error', errors });
  }
  
  if (error.code === 11000) {
    return res.status(400).json({ 
      message: 'Duplicate key error', 
      field: Object.keys(error.keyPattern)[0]
    });
  }
  
  res.status(500).json({ 
    message: 'Server error', 
    error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
  });
};

