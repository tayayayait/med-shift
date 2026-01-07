import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { findMatches, createMatch, updateMatchStatus } from '../services/matchingService';
import { notifyMatchFound, notifyMatchRequest, notifyMatchAccepted, notifyMatchConfirmed } from '../services/notificationService';
import prisma from '../prisma';

// GET /api/matches/find?scheduleId=X&specialty=Y&location=Z
export const findMatchesForSchedule = async (req: Request, res: Response) => {
    try {
        const { scheduleId, specialty, location } = req.query;

        if (!scheduleId) {
            return res.status(400).json({ message: 'scheduleId is required' });
        }

        const matches = await findMatches({
            scheduleId: Number(scheduleId),
            specialty: specialty as string,
            location: location as string
        });

        res.json(matches);
    } catch (error: any) {
        console.error(error);
        res.status(500).json({ error: error.message || 'Failed to find matches' });
    }
};

// POST /api/matches
export const createMatchRequest = async (req: Request, res: Response) => {
    try {
        const { scheduleId, doctorId } = req.body;
        const hospitalId = (req as AuthRequest).user?.userId;

        if (!hospitalId) return res.status(401).json({ message: 'Unauthorized' });
        if (!scheduleId || !doctorId) {
            return res.status(400).json({ message: 'scheduleId and doctorId are required' });
        }

        const match = await createMatch(scheduleId, doctorId, hospitalId);

        // Send notifications
        const schedule = await prisma.schedule.findUnique({
            where: { id: scheduleId },
            include: {
                doctor: { include: { doctorProfile: true } },
                hospital: { include: { hospitalProfile: true } }
            }
        });

        if (schedule) {
            await notifyMatchFound(
                doctorId,
                schedule.hospital?.hospitalProfile?.name || 'Hospital',
                schedule
            );
            await notifyMatchRequest(
                hospitalId,
                schedule.doctor.doctorProfile?.name || 'Doctor',
                schedule
            );
        }

        res.status(201).json(match);
    } catch (error: any) {
        console.error(error);
        res.status(500).json({ error: error.message || 'Failed to create match' });
    }
};

// PUT /api/matches/:id
export const updateMatch = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const userId = (req as AuthRequest).user?.userId;

        if (!userId) return res.status(401).json({ message: 'Unauthorized' });
        if (!status) return res.status(400).json({ message: 'status is required' });

        const match = await updateMatchStatus(Number(id), status, userId);

        // Send notifications based on status
        if (status === 'ACCEPTED') {
            await notifyMatchAccepted(
                match.hospitalId,
                'Doctor' // Would fetch actual name in production
            );
        } else if (status === 'CONFIRMED') {
            await notifyMatchConfirmed(match.doctorId, match);
            await notifyMatchConfirmed(match.hospitalId, match);
        }

        res.json(match);
    } catch (error: any) {
        console.error(error);
        res.status(500).json({ error: error.message || 'Failed to update match' });
    }
};

// GET /api/matches
export const getMatches = async (req: Request, res: Response) => {
    try {
        const userId = (req as AuthRequest).user?.userId;
        if (!userId) return res.status(401).json({ message: 'Unauthorized' });

        const matches = await prisma.match.findMany({
            where: {
                OR: [
                    { doctorId: userId },
                    { hospitalId: userId }
                ]
            },
            include: {
                schedule: {
                    include: {
                        doctor: { include: { doctorProfile: true } },
                        hospital: { include: { hospitalProfile: true } }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json(matches);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch matches' });
    }
};
