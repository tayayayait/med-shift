import prisma from '../prisma';

interface MatchCriteria {
    scheduleId: number;
    specialty?: string;
    location?: string;
    maxDistance?: number; // km
}

interface MatchResult {
    scheduleId: number;
    doctorId: number;
    hospitalId: number;
    matchScore: number;
    reasons: string[];
}

/**
 * Find matching schedules based on time, specialty, and location
 */
export const findMatches = async (criteria: MatchCriteria): Promise<MatchResult[]> => {
    try {
        const schedule = await prisma.schedule.findUnique({
            where: { id: criteria.scheduleId },
            include: {
                doctor: {
                    include: { doctorProfile: true }
                }
            }
        });

        if (!schedule) {
            throw new Error('Schedule not found');
        }

        // Find available schedules from other doctors that match criteria
        const potentialMatches = await prisma.schedule.findMany({
            where: {
                status: 'AVAILABLE',
                id: { not: criteria.scheduleId },
                // Time overlap check
                OR: [
                    {
                        AND: [
                            { startTime: { lte: schedule.startTime } },
                            { endTime: { gte: schedule.startTime } }
                        ]
                    },
                    {
                        AND: [
                            { startTime: { lte: schedule.endTime } },
                            { endTime: { gte: schedule.endTime } }
                        ]
                    }
                ]
            },
            include: {
                doctor: {
                    include: { doctorProfile: true }
                }
            }
        });

        // Score and filter matches
        const matches: MatchResult[] = potentialMatches.map(match => {
            let score = 0;
            const reasons: string[] = [];

            // Time match (base score)
            score += 50;
            reasons.push('시간 일치');

            // Specialty match
            if (criteria.specialty && match.doctor.doctorProfile?.specialty === criteria.specialty) {
                score += 30;
                reasons.push('전문과목 일치');
            }

            // Location match (simplified for MVP - just check if locations string contains criteria)
            if (criteria.location && match.doctor.doctorProfile?.locations?.includes(criteria.location)) {
                score += 20;
                reasons.push('지역 일치');
            }

            return {
                scheduleId: match.id,
                doctorId: match.doctorId,
                hospitalId: schedule.hospitalId || 0,
                matchScore: score,
                reasons
            };
        });

        // Sort by score descending
        return matches.sort((a, b) => b.matchScore - a.matchScore);
    } catch (error) {
        console.error('Error finding matches:', error);
        throw error;
    }
};

/**
 * Create a match record
 */
export const createMatch = async (
    scheduleId: number,
    doctorId: number,
    hospitalId: number
): Promise<any> => {
    try {
        const match = await prisma.match.create({
            data: {
                scheduleId,
                doctorId,
                hospitalId,
                status: 'PENDING'
            }
        });

        return match;
    } catch (error) {
        console.error('Error creating match:', error);
        throw error;
    }
};

/**
 * Update match status
 */
export const updateMatchStatus = async (
    matchId: number,
    status: string,
    userId: number
): Promise<any> => {
    try {
        const match = await prisma.match.findUnique({ where: { id: matchId } });

        if (!match) {
            throw new Error('Match not found');
        }

        // Verify user has permission to update
        if (match.doctorId !== userId && match.hospitalId !== userId) {
            throw new Error('Unauthorized');
        }

        const updated = await prisma.match.update({
            where: { id: matchId },
            data: {
                status,
                ...(status === 'ACCEPTED' && { respondedAt: new Date() }),
                ...(status === 'CONFIRMED' && { confirmedAt: new Date() })
            }
        });

        return updated;
    } catch (error) {
        console.error('Error updating match status:', error);
        throw error;
    }
};
