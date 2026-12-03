import { Router } from 'express';
import {
  getTransactionSparklines,
  listTransactions,
} from '../controllers/transactionController.js';

const router = Router();

router.get('/', listTransactions);
router.get('/sparklines', getTransactionSparklines);

export default router;
