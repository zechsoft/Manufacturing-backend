import mongoose from 'mongoose';
import PurchaseOrder from '../../models/po.model.js'; // adjust path accordingly

const validateMaterials = (materials) => {
  const errors = [];
  if (!Array.isArray(materials)) {
    errors.push('Materials must be an array');
    return errors;
  }
  if (materials.length === 0) {
    errors.push('At least one material is required');
  }
  materials.forEach((mat, idx) => {
    if (mat.srNo === undefined) errors.push(`Material ${idx + 1}: srNo is required`);
    if (!mat.partNumber) errors.push(`Material ${idx + 1}: partNumber is required`);
    if (!mat.materialCode) errors.push(`Material ${idx + 1}: materialCode is required`);
    if (!mat.materialDescriptionSpecification) errors.push(`Material ${idx + 1}: description is required`);
    if (!mat.HsnSacCode) errors.push(`Material ${idx + 1}: HSN/SAC code is required`);
    if (!mat.quantity || mat.quantity < 1) errors.push(`Material ${idx + 1}: quantity must be at least 1`);
    if (!mat.deliverySchedule) errors.push(`Material ${idx + 1}: deliverySchedule is required`);
    if (mat.unitPrice === undefined || mat.unitPrice < 0) errors.push(`Material ${idx + 1}: unitPrice must be non-negative`);
    if (mat.freight === undefined || mat.freight < 0) errors.push(`Material ${idx + 1}: freight must be non-negative`);
    if (mat.gst === undefined || mat.gst < 0) errors.push(`Material ${idx + 1}: gst must be non-negative`);
  });
  return errors;
};

export const putPurchaseOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ error: 'Invalid Purchase Order ID' });
    }

    const existingPO = await PurchaseOrder.findById(id);
    if (!existingPO) {
      return res.status(404).json({ error: 'Purchase Order not found' });
    }

    const { materials, poNumber, poOrderNumber, ...updateData } = req.body;

    if (materials) {
      const materialErrors = validateMaterials(materials);
      if (materialErrors.length > 0) {
        return res.status(400).json({ errors: materialErrors });
      }
      updateData.materials = materials;
    }

    // Check uniqueness of poNumber if changed
    if (poNumber && poNumber !== existingPO.poNumber) {
      const poExists = await PurchaseOrder.findOne({ poNumber, _id: { $ne: id } });
      if (poExists) {
        return res.status(400).json({ error: 'PO number already in use' });
      }
      updateData.poNumber = poNumber;
    }

    // Check uniqueness of poOrderNumber if changed
    if (poOrderNumber && poOrderNumber !== existingPO.poOrderNumber) {
      const orderPoExists = await PurchaseOrder.findOne({ poOrderNumber, _id: { $ne: id } });
      if (orderPoExists) {
        return res.status(400).json({ error: 'PO order number already in use' });
      }
      updateData.poOrderNumber = poOrderNumber;
    }

    // No calculation of netAmount, freightCharges, taxes, totalValue - just save given data

    const updatedPO = await PurchaseOrder.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json(updatedPO);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// Create new PO
export const createPurchaseOrder = async (req, res) => {
  try {
    const { poNumber, poOrderNumber, materials, ...otherData } = req.body;
    
    // Validate PO number uniqueness
    const existingPo = await PurchaseOrder.findOne({ poNumber });
    if (existingPo) {
      return res.status(400).json({ error: 'PO number must be unique' });
    }
    
    // Validate PO order number uniqueness
    const existingOrderPo = await PurchaseOrder.findOne({ poOrderNumber });
    if (existingOrderPo) {
      return res.status(400).json({ error: 'PO order number must be unique' });
    }
    
    // Validate materials
    const materialErrors = validateMaterials(materials);
    if (materialErrors.length > 0) {
      return res.status(400).json({ errors: materialErrors });
    }
    
    // Calculate totals
    const netAmount = materials.reduce((sum, mat) => sum + (mat.unitPrice * mat.quantity), 0);
    const freightCharges = materials.reduce((sum, mat) => sum + mat.freight, 0);
    const taxes = materials.reduce(
      (sum, mat) => sum + ((mat.unitPrice * mat.quantity) * (mat.gst / 100)), 
      0
    );
    const totalValue = netAmount + freightCharges + taxes;
    
    // Create new PO
    const newPO = await PurchaseOrder.create({
      poNumber,
      poOrderNumber,
      materials,
      netAmount,
      freightCharges,
      taxes,
      totalValue,
      ...otherData
    });
    
    res.status(201).json(newPO);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Update existing PO
export const updatePurchaseOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { materials, ...updateData } = req.body;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ error: 'Invalid PO ID' });
    }
    
    const existingPO = await PurchaseOrder.findById(id);
    if (!existingPO) {
      return res.status(404).json({ error: 'PO not found' });
    }
    
    // Validate materials if being updated
    if (materials) {
      const materialErrors = validateMaterials(materials);
      if (materialErrors.length > 0) {
        return res.status(400).json({ errors: materialErrors });
      }
      
      // Recalculate totals
      updateData.netAmount = materials.reduce(
        (sum, mat) => sum + (mat.unitPrice * mat.quantity), 
        0
      );
      updateData.freightCharges = materials.reduce(
        (sum, mat) => sum + mat.freight, 
        0
      );
      updateData.taxes = materials.reduce(
        (sum, mat) => sum + ((mat.unitPrice * mat.quantity) * (mat.gst / 100)), 
        0
      );
      updateData.totalValue = updateData.netAmount + 
                              updateData.freightCharges + 
                              updateData.taxes;
    }
    
    // Check for PO number conflict
    if (updateData.poNumber && updateData.poNumber !== existingPO.poNumber) {
      const poExists = await PurchaseOrder.findOne({ 
        poNumber: updateData.poNumber,
        _id: { $ne: id }
      });
      if (poExists) {
        return res.status(400).json({ error: 'PO number already in use' });
      }
    }
    
    // Check for PO order number conflict
    if (updateData.poOrderNumber && updateData.poOrderNumber !== existingPO.poOrderNumber) {
      const orderPoExists = await PurchaseOrder.findOne({ 
        poOrderNumber: updateData.poOrderNumber,
        _id: { $ne: id }
      });
      if (orderPoExists) {
        return res.status(400).json({ error: 'PO order number already in use' });
      }
    }
    
    const updatedPO = await PurchaseOrder.findByIdAndUpdate(
      id, 
      { ...updateData, materials: materials || existingPO.materials },
      { new: true, runValidators: true }
    );
    
    res.json(updatedPO);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Get all POs
export const getAllPurchaseOrders = async (req, res) => {
  try {
    console.log('Fetching all purchase orders', req.query);
    const { status } = req.query;
    let filter = {};
    
    if (status === 'open') filter = { isOpen: true };
    if (status === 'closed') filter = { isOpen: false };
    if (status === 'cancelled') filter = { isCancelled: true };
    
    const purchaseOrders = await PurchaseOrder.find(filter)
      .populate('company', 'name gstin address')
      .populate('materials.partNumber', 'partName specifications');
      
    res.json(purchaseOrders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single PO
export const getPurchaseOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ error: 'Invalid PO ID' });
    }
    
    const po = await PurchaseOrder.findById(id)
      .populate('company', 'name gstin address stateCode pan')
      .populate('materials.partNumber', 'partName specifications hsnCode unitPrice');
    
    if (!po) {
      return res.status(404).json({ error: 'PO not found' });
    }
    
    res.json(po);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete PO
export const deletePurchaseOrder = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ error: 'Invalid PO ID' });
    }
    
    const po = await PurchaseOrder.findByIdAndDelete(id);
    
    if (!po) {
      return res.status(404).json({ error: 'PO not found' });
    }
    
    res.json({ message: 'PO deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};