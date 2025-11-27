import express from 'express';
import {
  createCustomer,
  getAllCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer
} from '../controllers/customer.controller.js';
//import { verifyToken } from '../middleware/verifyToken.js';
import { checkRole } from '../middleware/verifyRole.js';
const router = express.Router();

// Customer routes
router.get('/', getAllCustomers);
router.get('/:id', getCustomerById);
router.post('/',  createCustomer);
router.put('/:id',  updateCustomer);
router.delete('/:id', deleteCustomer);


export default router;