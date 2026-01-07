import * as React from "react"
import { Building2, CheckCircle, Clock, XCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Notification, NotificationIconConfig } from "@/types/notification"

const notificationConfig: Record<string, NotificationIconConfig> = {
    request: {
        icon: Building2,
        color: "text-primary",
        bgColor: "bg-primary-50",
    },
    accepted: {
        icon: CheckCircle,
        color: "text-green-600",
        bgColor: "bg-green-50",
    },
    reminder: {
        icon: Clock,
        color: "text-orange-600",
        bgColor: "bg-orange-50",
    },
    canceled: {
        icon: XCircle,
        color: "text-gray-600",
        bgColor: "bg-gray-50",
    },
}

interface NotificationItemProps {
    notification: Notification
    onClick?: (notification: Notification) => void
}

export function NotificationItem({ notification, onClick }: NotificationItemProps) {
    const config = notificationConfig[notification.type]
    const Icon = config.icon

    const formatTimestamp = (date: Date) => {
        const now = new Date()
        const diff = now.getTime() - date.getTime()
        const minutes = Math.floor(diff / 60000)
        const hours = Math.floor(diff / 3600000)
        const days = Math.floor(diff / 86400000)

        if (minutes < 1) return "방금 전"
        if (minutes < 60) return `${minutes}분 전`
        if (hours < 24) return `${hours}시간 전`
        if (days < 7) return `${days}일 전`
        return date.toLocaleDateString("ko-KR")
    }

    return (
        <button
            onClick={() => onClick?.(notification)}
            className={cn(
                "w-full px-4 py-3 text-left transition-colors hover:bg-gray-50 border-b border-gray-100 last:border-0",
                !notification.read && "bg-primary-50/30"
            )}
        >
            <div className="flex gap-3">
                <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full", config.bgColor)}>
                    <Icon className={cn("h-5 w-5", config.color)} />
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                        <h4 className={cn("text-sm font-medium text-foreground", !notification.read && "font-semibold")}>
                            {notification.title}
                        </h4>
                        {!notification.read && (
                            <div className="h-2 w-2 rounded-full bg-primary shrink-0 mt-1" />
                        )}
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-1">
                        {notification.message}
                    </p>
                    <span className="text-xs text-gray-400">
                        {formatTimestamp(notification.timestamp)}
                    </span>
                </div>
            </div>
        </button>
    )
}
