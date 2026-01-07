/**
 * Mock Notification Service for MVP
 * In production, this would integrate with email/SMS/push notification services
 */

export enum NotificationType {
    MATCH_FOUND = 'MATCH_FOUND',
    MATCH_REQUEST = 'MATCH_REQUEST',
    MATCH_ACCEPTED = 'MATCH_ACCEPTED',
    MATCH_REJECTED = 'MATCH_REJECTED',
    MATCH_CONFIRMED = 'MATCH_CONFIRMED',
    SCHEDULE_CREATED = 'SCHEDULE_CREATED',
    SCHEDULE_UPDATED = 'SCHEDULE_UPDATED',
    SCHEDULE_DELETED = 'SCHEDULE_DELETED'
}

interface NotificationData {
    userId: number;
    type: NotificationType;
    title: string;
    message: string;
    data?: any;
}

/**
 * Send notification (mock implementation - logs to console)
 */
export const sendNotification = async (notification: NotificationData): Promise<void> => {
    console.log('📧 [NOTIFICATION]', {
        timestamp: new Date().toISOString(),
        userId: notification.userId,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        data: notification.data
    });

    // In production, this would:
    // - Send email via SendGrid/AWS SES
    // - Send SMS via Twilio
    // - Send push notification via Firebase Cloud Messaging
    // - Store in-app notification in database
};

/**
 * Send match found notification to doctor
 */
export const notifyMatchFound = async (
    doctorId: number,
    hospitalName: string,
    scheduleDetails: any
): Promise<void> => {
    await sendNotification({
        userId: doctorId,
        type: NotificationType.MATCH_FOUND,
        title: '새로운 매칭 요청',
        message: `${hospitalName}에서 근무 요청이 도착했습니다.`,
        data: scheduleDetails
    });
};

/**
 * Send match request notification to hospital
 */
export const notifyMatchRequest = async (
    hospitalId: number,
    doctorName: string,
    scheduleDetails: any
): Promise<void> => {
    await sendNotification({
        userId: hospitalId,
        type: NotificationType.MATCH_REQUEST,
        title: '매칭 요청 발송',
        message: `${doctorName} 의사에게 근무 요청을 보냈습니다.`,
        data: scheduleDetails
    });
};

/**
 * Send match accepted notification
 */
export const notifyMatchAccepted = async (
    userId: number,
    otherPartyName: string
): Promise<void> => {
    await sendNotification({
        userId,
        type: NotificationType.MATCH_ACCEPTED,
        title: '매칭 수락',
        message: `${otherPartyName}이(가) 근무 요청을 수락했습니다.`,
        data: {}
    });
};

/**
 * Send match confirmed notification
 */
export const notifyMatchConfirmed = async (
    userId: number,
    scheduleDetails: any
): Promise<void> => {
    await sendNotification({
        userId,
        type: NotificationType.MATCH_CONFIRMED,
        title: '근무 확정',
        message: '근무가 최종 확정되었습니다.',
        data: scheduleDetails
    });
};

/**
 * Send schedule created notification
 */
export const notifyScheduleCreated = async (
    userId: number,
    scheduleDetails: any
): Promise<void> => {
    await sendNotification({
        userId,
        type: NotificationType.SCHEDULE_CREATED,
        title: '스케줄 등록 완료',
        message: '새로운 가용 시간이 등록되었습니다.',
        data: scheduleDetails
    });
};
