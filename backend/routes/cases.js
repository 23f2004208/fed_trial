import express from 'express';
import {
  getAllCases,
  getCaseById,
  createCase,
  assignCase,
  updateCaseStatus,
  updateCase,
  deleteCase
} from '../controllers/caseController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getAllCases)
  .post(protect, admin, createCase);

router.route('/:id')
  .get(protect, getCaseById)
  .put(protect, admin, updateCase)
  .delete(protect, admin, deleteCase);

router.put('/:id/assign', protect, admin, assignCase);
router.put('/:id/status', protect, updateCaseStatus);

export default router;
