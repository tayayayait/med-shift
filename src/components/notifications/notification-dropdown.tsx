import { useState, useEffect } from "react"
import { Bell, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { NotificationItem } from "./notification-item"
import type { Notification } from "@/types/notification"

interface NotificationDropdownProps {
    notifications: Notification[]
    onMarkAsRead?: (id: string) => void
    onMarkAllAsRead?: () => void
    onNotificationClick?: (notification: Notification) => void
}

export function NotificationDropdown({
    notifications,
    onMarkAsRead,
    onMarkAllAsRead,
    onNotificationClick,
}: NotificationDropdownProps) {
    const [open, setOpen] = useState(false)
    const unreadCount = notifications.filter((n) => !n.read).length

    const handleNotificationClick = (notification: Notification) => {
        if (!notification.read && onMarkAsRead) {
            onMarkAsRead(notification.id)
        }
        onNotificationClick?.(notification)
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative" aria-label="알림">
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-error text-[10px] font-semibold text-white flex items-center justify-center">
                            {unreadCount > 9 ? "9+" : unreadCount}
                        </span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="end">
                <div className="flex items-center justify-between border-b px-4 py-3">
                    <h3 className="font-semibold text-foreground">알림</h3>
                    {unreadCount > 0 && onMarkAllAsRead && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onMarkAllAsRead}
                            className="h-8 text-xs"
                        >
                            <Check className="h-3 w-3 mr-1" />
                            모두 읽음
                        </Button>
                    )}
                </div>
                <ScrollArea className="h-[400px]">
                    {notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                            <Bell className="h-12 w-12 text-gray-300 mb-3" />
                            <p className="text-sm text-muted-foreground">알림이 없습니다</p>
                        </div>
                    ) : (
                        <div>
                            {notifications.map((notification) => (
                                <NotificationItem
                                    key={notification.id}
                                    notification={notification}
                                    onClick={handleNotificationClick}
                                />
                            ))}
                        </div>
                    )}
                </ScrollArea>
            </PopoverContent>
        </Popover>
    )
}
