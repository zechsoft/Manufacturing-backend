import Batch from '../../models/batch.model.js';

export const updateQuantity =async(req,res)=>{
    const { batchId } = req.params;
    const { quantity } = req.body;
    try {
        // Find the batch by ID
        const batch = await Batch.findById(batchId);
        if (!batch) {
            return res.status(404).json({ message: 'Batch not found' });
        }
        if (quantity < 0) {
            return res.status(400).json({ message: 'Quantity cannot be negative' });
        }
        if(batch.target_quantity < quantity){
            return res.status(400).json({ message: 'Achieved quantity cannot exceed target quantity' });
        }
        if(batch.status === 'approved' || batch.status === 'rejected' || batch.status === 'move_to_scrap'){
            return res.status(400).json({ message: 'Cannot update quantity for batches that are approved, rejected, or moved to scrap' });
        }
        // Update the quantity
        batch.achieved_quantity = quantity;
        await batch.save();

        res.status(200).json({ message: 'Batch quantity updated successfully', batch });
    } catch (error) {
        console.error('Error updating batch quantity:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

export const getAllBatches = async (req, res) => {
    try {
        const batches = await Batch.find().populate('order part');
        res.status(200).json(batches);
    } catch (error) {
        console.error('Error fetching batches:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}