import { Request, Response } from 'express';
import prisma from '../prisma';
import { notifyScheduleCreated } from '../services/notificationService';

// GET /api/schedules
export const getSchedules = async (req: Request, res: Response) => {
    try {
        const { doctorId, status } = req.query;

        const where: any = {};
        if (doctorId) where.doctorId = Number(doctorId);
        if (status) where.status = String(status);

        const schedules = await prisma.schedule.findMany({
            where,
            include: {
                doctor: {
                    include: {
                        doctorProfile: true
                    }
                },
                hospital: {
                    include: {
                        hospitalProfile: true
                    }
                }
            },
            orderBy: { startTime: 'asc' }
        });
        res.json(schedules);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch schedules' });
    }
};

// POST /api/schedules
import { AuthRequest } from '../middleware/auth';

// POST /api/schedules
export const createSchedule = async (req: Request, res: Response) => {
    try {
        const { startTime, endTime } = req.body;
        const userId = (req as AuthRequest).user?.userId;

        if (!userId) return res.status(401).json({ message: 'Unauthorized' });

        const schedule = await prisma.schedule.create({
            data: {
                doctorId: userId,
                startTime: new Date(startTime),
                endTime: new Date(endTime),
                status: 'AVAILABLE'
            }
        });

        // Send notification
        await notifyScheduleCreated(userId, schedule);

        res.status(201).json(schedule);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create schedule' });
    }
};

// POST /api/schedules/:id/request
export const requestSchedule = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const hospitalId = (req as AuthRequest).user?.userId;

        if (!hospitalId) return res.status(401).json({ message: 'Unauthorized' });

        const schedule = await prisma.schedule.findUnique({ where: { id: Number(id) } });
        if (!schedule) return res.status(404).json({ message: 'Schedule not found' });
        if (schedule.status !== 'AVAILABLE') return res.status(400).json({ message: 'Schedule not available' });

        const updated = await prisma.schedule.update({
            where: { id: Number(id) },
            data: {
                status: 'REQUESTED',
                hospitalId: hospitalId
            }
        });

        res.json(updated);
    } catch (error) {
        res.status(500).json({ error: 'Failed to request schedule' });
    }
};

// DELETE /api/schedules/:id
export const deleteSchedule = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const userId = (req as AuthRequest).user?.userId;

        if (!userId) return res.status(401).json({ message: 'Unauthorized' });

        // Check if schedule belongs to user
        const schedule = await prisma.schedule.findUnique({ where: { id: Number(id) } });
        if (!schedule) return res.status(404).json({ message: 'Schedule not found' });
        if (schedule.doctorId !== userId) return res.status(403).json({ message: 'Forbidden' });

        await prisma.schedule.delete({ where: { id: Number(id) } });

        res.json({ message: 'Schedule deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete schedule' });
    }
};

