import { Router } from 'express';
import {
  createEnquiry,
  listEnquiries,
} from '../controllers/enquiryController.js';

const router = Router();

router.get('/', listEnquiries);
router.post('/', createEnquiry);

export default router;
