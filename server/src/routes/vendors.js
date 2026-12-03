import { Router } from 'express';
import {
  createVendor,
  deleteVendor,
  getVendor,
  listVendors,
  updateVendor,
} from '../controllers/vendorController.js';

const router = Router();

router.get('/', listVendors);
router.get('/:id', getVendor);
router.post('/', createVendor);
router.put('/:id', updateVendor);
router.patch('/:id', updateVendor);
router.delete('/:id', deleteVendor);

export default router;
