import express from 'express';
import { getDoctorProfile, getMyDoctorProfile, updateDoctorProfile } from '../controllers/doctorProfileController';
import { getHospitalProfile, getMyHospitalProfile, updateHospitalProfile } from '../controllers/hospitalProfileController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// Doctor profile routes
router.get('/doctor', authenticateToken, getMyDoctorProfile);
router.get('/doctor/:userId', getDoctorProfile);
router.put('/doctor', authenticateToken, updateDoctorProfile);

// Hospital profile routes
router.get('/hospital', authenticateToken, getMyHospitalProfile);
router.get('/hospital/:userId', getHospitalProfile);
router.put('/hospital', authenticateToken, updateHospitalProfile);

export default router;
