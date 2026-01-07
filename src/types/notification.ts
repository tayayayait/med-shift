export type NotificationType = "request" | "accepted" | "reminder" | "canceled"

export interface Notification {
    id: string
    type: NotificationType
    title: string
    message: string
    timestamp: Date
    read: boolean
    relatedId?: string // Schedule ID or Request ID
}

export interface NotificationIconConfig {
    icon: React.ComponentType<{ className?: string }>
    color: string
    bgColor: string
}
