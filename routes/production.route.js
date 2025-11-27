import express from 'express';
import {
  createProductionTracking,
  getAllProductionTrackings,
  getTrackingById,
  updateStepQuantity,
  updateTrackingStatus,
  deleteTracking,
  getTrackingByOrderAndPart
} from '../controllers/production/tracking.controller.js';
import {updateQuantity, getAllBatches} from '../controllers/production/batch.controller.js';
const router = express.Router();

//change batch details
router.patch('/batch/:batchId',updateQuantity);
router.get('/batch', getAllBatches);
///tracking is internal functions
// // Create a new tracking record
// router.post('/', createProductionTracking);

// // Get all tracking records (with optional query params)
router.get('/', getAllProductionTrackings);

// // Get tracking by order and part combination
// router.get('/order/:orderId/part/:partId', getTrackingByOrderAndPart);

// // Get single tracking by ID
// router.get('/:id', getTrackingById);

// // Update step quantity (supports 'set' or 'increment' operations)
// router.patch('/:trackingId', updateStepQuantity);

// // Update tracking status
// router.patch('/:id/status', updateTrackingStatus);

// // Delete tracking record
// router.delete('/:id', deleteTracking);

export default router;