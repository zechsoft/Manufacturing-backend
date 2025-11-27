import express from 'express';

// --- OLD CONTROLLERS (already in your project) ---
import {
  createOrder,
  getAllOrders,
  updateOrder
} from '../controllers/planning/order.controller.js';

import {
  createPurchaseOrder,
  updatePurchaseOrder,
  getAllPurchaseOrders,
  getPurchaseOrderById,
  deletePurchaseOrder,
  putPurchaseOrder
} from '../controllers/planning/po.controller.js';

import {
  createBatch,
  getAllBatches,
  getBatchById,
  updateBatch,
  deleteBatch
} from '../controllers/planning/batch.controller.js';

// --- NEW CONTROLLERS (Planning Plans Module) ---
import {
  createPlan,
  getPlans,
  getPlanById,
  updatePlan,
  deletePlan
} from '../controllers/planning/plan.controller.js';

import { verifyToken } from "../middleware/verifyToken.js";
import { checkRole } from "../middleware/verifyRole.js";

const router = express.Router();


// --------------------------------------------------
// PURCHASE ORDER ROUTES (EXISTING)
// --------------------------------------------------
router.post('/po', createPurchaseOrder);
router.patch('/po/:id', updatePurchaseOrder);
router.put('/po/:id', putPurchaseOrder);
router.get('/po', getAllPurchaseOrders);
router.get('/po/:id', getPurchaseOrderById);
router.delete('/po/:id', deletePurchaseOrder);


// --------------------------------------------------
// ORDERS ROUTES (EXISTING)
// --------------------------------------------------
router.post('/', createOrder);
router.get('/', getAllOrders);
router.put('/:id', updateOrder);


// --------------------------------------------------
// BATCH ROUTES (EXISTING)
// --------------------------------------------------
router.post('/batch', createBatch);
router.get('/batch', getAllBatches);
router.get('/batch/:id', getBatchById);
router.patch('/batch/:id', updateBatch);
router.delete('/batch/:id', deleteBatch);


// --------------------------------------------------
// NEW PLANNING MODULE ROUTES (PLANS)
// --------------------------------------------------
// GET all plans
router.get('/plans', verifyToken, getPlans);

// GET single plan
router.get('/plans/:id', verifyToken, getPlanById);

// CREATE plan (only planning/admin allowed)
router.post(
  '/plans',
  verifyToken,
  checkRole(['planning', 'admin']),
  createPlan
);

// UPDATE plan
router.patch(
  '/plans/:id',
  verifyToken,
  checkRole(['planning', 'admin']),
  updatePlan
);

// DELETE plan
router.delete(
  '/plans/:id',
  verifyToken,
  checkRole(['planning', 'admin']),
  deletePlan
);


export default router;
