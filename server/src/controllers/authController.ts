import { Request, Response } from 'express';
import prisma from '../prisma';
import bcrypt from 'bcryptjs'; // Need to install
import jwt from 'jsonwebtoken';

const SECRET_KEY = process.env.JWT_SECRET || 'secret';

export const register = async (req: Request, res: Response) => {
    try {
        const { email, password, role } = req.body;

        // Check if user exists
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: { email, password: hashedPassword, role },
        });

        // Create profile stub
        if (role === 'doctor') {
            await prisma.doctorProfile.create({
                data: { userId: user.id, name: 'Doctor', specialty: 'General' }
            });
        } else {
            await prisma.hospitalProfile.create({
                data: { userId: user.id, name: 'Hospital', address: 'Seoul' }
            });
        }

        res.status(201).json({ message: 'User created' });
    } catch (error) {
        res.status(500).json({ error: 'Registration failed' });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ userId: user.id, role: user.role }, SECRET_KEY, { expiresIn: '1d' });
        res.json({ token, role: user.role, userId: user.id });
    } catch (error) {
        res.status(500).json({ error: 'Login failed' });
    }
};
