import * as React from "react"
import { Calendar, Inbox, User, CalendarPlus, Users, Send, Settings } from "lucide-react"
import { cn } from "@/lib/utils"

interface NavItem {
  id: string
  label: string
  icon: React.ElementType
  route: string
}

const doctorNavItems: NavItem[] = [
  { id: "calendar", label: "일정", icon: Calendar, route: "/doctor/calendar" },
  { id: "requests", label: "요청", icon: Inbox, route: "/doctor/requests" },
  { id: "profile", label: "프로필", icon: User, route: "/doctor/profile" },
]

const hospitalNavItems: NavItem[] = [
  { id: "slots", label: "슬롯", icon: CalendarPlus, route: "/hospital/slots" },
  { id: "candidates", label: "후보", icon: Users, route: "/hospital/candidates" },
  { id: "requests", label: "요청", icon: Send, route: "/hospital/requests" },
  { id: "settings", label: "설정", icon: Settings, route: "/hospital/settings" },
]

interface MobileNavProps extends React.HTMLAttributes<HTMLElement> {
  role: "doctor" | "hospital"
  activeItem?: string
  onNavigate?: (route: string) => void
}

const MobileNav = React.forwardRef<HTMLElement, MobileNavProps>(
  ({ className, role, activeItem, onNavigate, ...props }, ref) => {
    const navItems = role === "doctor" ? doctorNavItems : hospitalNavItems

    return (
      <nav
        ref={ref}
        className={cn(
          "fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur-md safe-area-pb",
          className
        )}
        role="navigation"
        aria-label="메인 네비게이션"
        {...props}
      >
        <div className="flex items-center justify-around px-2 py-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeItem === item.id

            return (
              <button
                key={item.id}
                onClick={() => onNavigate?.(item.route)}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 px-3 py-2 min-w-[64px] rounded-lg transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                  isActive
                    ? "text-primary"
                    : "text-gray-400 hover:text-gray-600 active:text-gray-800"
                )}
                aria-current={isActive ? "page" : undefined}
                aria-label={item.label}
              >
                <Icon
                  className={cn(
                    "h-6 w-6 transition-colors",
                    isActive && "text-primary"
                  )}
                  strokeWidth={isActive ? 2 : 1.5}
                />
                <span
                  className={cn(
                    "text-[10px] font-medium",
                    isActive ? "text-primary" : "text-gray-500"
                  )}
                >
                  {item.label}
                </span>
              </button>
            )
          })}
        </div>
      </nav>
    )
  }
)
MobileNav.displayName = "MobileNav"

export { MobileNav }
