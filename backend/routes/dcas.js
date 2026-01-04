import express from 'express';
import {
  getAllDCAs,
  getDCAById,
  createDCA,
  updateDCA,
  deleteDCA
} from '../controllers/dcaController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getAllDCAs)
  .post(protect, admin, createDCA);

router.route('/:id')
  .get(protect, getDCAById)
  .put(protect, admin, updateDCA)
  .delete(protect, admin, deleteDCA);

export default router;
