import * as React from "react"
import { 
  CalendarPlus, 
  Users, 
  Send, 
  Settings, 
  Shield, 
  HelpCircle, 
  BarChart3, 
  FileText,
  ChevronLeft,
  ChevronRight,
  Stethoscope
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface NavItem {
  id: string
  label: string
  icon: React.ElementType
  route: string
  badge?: number
}

const hospitalNavItems: NavItem[] = [
  { id: "slots", label: "슬롯 관리", icon: CalendarPlus, route: "/hospital/slots" },
  { id: "candidates", label: "후보 추천", icon: Users, route: "/hospital/candidates" },
  { id: "requests", label: "요청 현황", icon: Send, route: "/hospital/requests", badge: 3 },
  { id: "settings", label: "설정", icon: Settings, route: "/hospital/settings" },
]

const adminNavItems: NavItem[] = [
  { id: "approvals", label: "회원 심사", icon: Shield, route: "/admin/approvals", badge: 12 },
  { id: "tickets", label: "분쟁/문의", icon: HelpCircle, route: "/admin/tickets", badge: 5 },
  { id: "metrics", label: "운영 지표", icon: BarChart3, route: "/admin/metrics" },
  { id: "policies", label: "정책 관리", icon: FileText, route: "/admin/policies" },
]

interface SidebarNavProps extends React.HTMLAttributes<HTMLElement> {
  role: "hospital" | "admin"
  activeItem?: string
  onNavigate?: (route: string) => void
  collapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
}

const SidebarNav = React.forwardRef<HTMLElement, SidebarNavProps>(
  ({ 
    className, 
    role, 
    activeItem, 
    onNavigate, 
    collapsed = false, 
    onCollapsedChange,
    ...props 
  }, ref) => {
    const navItems = role === "hospital" ? hospitalNavItems : adminNavItems

    return (
      <aside
        ref={ref}
        className={cn(
          "fixed left-0 top-0 z-40 h-screen border-r border-border bg-sidebar transition-all duration-300",
          collapsed ? "w-16" : "w-64",
          className
        )}
        role="navigation"
        aria-label="사이드바 네비게이션"
        {...props}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          {!collapsed && (
            <button
              onClick={() => onNavigate?.("/")}
              className="flex items-center gap-2 rounded-lg px-2 py-1 transition-colors hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              aria-label="메인 화면으로 이동"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Stethoscope className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-bold text-foreground">MedShift</span>
            </button>
          )}
          {collapsed && (
            <button
              onClick={() => onNavigate?.("/")}
              className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-primary transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              aria-label="메인 화면으로 이동"
            >
              <Stethoscope className="h-4 w-4 text-primary-foreground" />
            </button>
          )}
          {onCollapsedChange && !collapsed && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onCollapsedChange(true)}
              aria-label="사이드바 접기"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex flex-col gap-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeItem === item.id

            return (
              <button
                key={item.id}
                onClick={() => onNavigate?.(item.route)}
                className={cn(
                  "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  collapsed && "justify-center px-2"
                )}
                aria-current={isActive ? "page" : undefined}
                title={collapsed ? item.label : undefined}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {!collapsed && (
                  <>
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.badge && (
                      <span
                        className={cn(
                          "flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs font-semibold",
                          isActive
                            ? "bg-primary-foreground/20 text-primary-foreground"
                            : "bg-primary/10 text-primary"
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
                {collapsed && item.badge && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Expand button when collapsed */}
        {collapsed && onCollapsedChange && (
          <div className="absolute bottom-4 left-0 right-0 flex justify-center">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onCollapsedChange(false)}
              aria-label="사이드바 펼치기"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </aside>
    )
  }
)
SidebarNav.displayName = "SidebarNav"

export { SidebarNav }
