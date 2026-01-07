import { Request, Response } from 'express';
import prisma from '../prisma';
import { AuthRequest } from '../middleware/auth';

// GET /api/profiles/hospital/:userId
export const getHospitalProfile = async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;
        const profile = await prisma.hospitalProfile.findUnique({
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

// GET /api/profiles/hospital (get own profile)
export const getMyHospitalProfile = async (req: Request, res: Response) => {
    try {
        const userId = (req as AuthRequest).user?.userId;
        if (!userId) return res.status(401).json({ message: 'Unauthorized' });

        const profile = await prisma.hospitalProfile.findUnique({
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

// PUT /api/profiles/hospital
export const updateHospitalProfile = async (req: Request, res: Response) => {
    try {
        const userId = (req as AuthRequest).user?.userId;
        if (!userId) return res.status(401).json({ message: 'Unauthorized' });

        const { name, address, contact } = req.body;

        const profile = await prisma.hospitalProfile.update({
            where: { userId },
            data: {
                ...(name && { name }),
                ...(address && { address }),
                ...(contact !== undefined && { contact })
            }
        });

        res.json(profile);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
};
