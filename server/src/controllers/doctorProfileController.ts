import { Request, Response } from 'express';
import prisma from '../prisma';
import { AuthRequest } from '../middleware/auth';

// GET /api/profiles/doctor/:userId
export const getDoctorProfile = async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;
        const profile = await prisma.doctorProfile.findUnique({
            where: { userId: Number(userId) },
            include: { user: { select: { email: true, role: true } } }
        });

        if (!profile) {
            return res.status(404).json({ message: 'Profile not found' });
        }

        res.json(profile);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
};

// GET /api/profiles/doctor (get own profile)
export const getMyDoctorProfile = async (req: Request, res: Response) => {
    try {
        const userId = (req as AuthRequest).user?.userId;
        if (!userId) return res.status(401).json({ message: 'Unauthorized' });

        const profile = await prisma.doctorProfile.findUnique({
            where: { userId },
            include: { user: { select: { email: true, role: true } } }
        });

        if (!profile) {
            return res.status(404).json({ message: 'Profile not found' });
        }

        res.json(profile);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
};

// PUT /api/profiles/doctor
export const updateDoctorProfile = async (req: Request, res: Response) => {
    try {
        const userId = (req as AuthRequest).user?.userId;
        if (!userId) return res.status(401).json({ message: 'Unauthorized' });

        const { name, specialty, bio, locations } = req.body;

        const profile = await prisma.doctorProfile.update({
            where: { userId },
            data: {
                ...(name && { name }),
                ...(specialty && { specialty }),
                ...(bio !== undefined && { bio }),
                ...(locations !== undefined && { locations })
            }
        });

        res.json(profile);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
};
