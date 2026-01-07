import express from 'express';
import { findMatchesForSchedule, createMatchRequest, updateMatch, getMatches } from '../controllers/matchController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

router.get('/find', findMatchesForSchedule);
router.get('/', authenticateToken, getMatches);
router.post('/', authenticateToken, createMatchRequest);
router.put('/:id', authenticateToken, updateMatch);

export default router;
