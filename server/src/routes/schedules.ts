import express from 'express';
import { getSchedules, createSchedule, requestSchedule, deleteSchedule } from '../controllers/scheduleController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

router.get('/', authenticateToken, getSchedules);
router.post('/', authenticateToken, createSchedule);
router.post('/:id/request', authenticateToken, requestSchedule);
router.delete('/:id', authenticateToken, deleteSchedule);

export default router;
