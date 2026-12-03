import { Router } from 'express';
import {
  createRoll,
  cutFromRoll,
  getRoll,
  listRolls,
  updateRollStatus,
} from '../controllers/rollController.js';

const router = Router();

router.get('/', listRolls);
router.get('/:rollId', getRoll);
router.post('/', createRoll);
router.post('/:rollId/cut', cutFromRoll);
router.patch('/:rollId/status', updateRollStatus);

export default router;
