import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { 
  CalendarPlus, 
  Send, 
  UserCheck, 
  BadgeCheck, 
  Check, 
  X,
  ShieldCheck,
  Building2,
  Clock,
  AlertTriangle
} from "lucide-react"

import { cn } from "@/lib/utils"

const statusBadgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full text-xs font-medium transition-colors",
  {
    variants: {
      status: {
        open: "bg-blue-100 text-blue-700",
        requested: "bg-amber-100 text-amber-700",
        accepted: "bg-cyan-100 text-cyan-700",
        confirmed: "bg-emerald-100 text-emerald-700",
        done: "bg-gray-100 text-gray-600",
        canceled: "bg-red-100 text-red-700",
        pending: "bg-amber-50 text-amber-600",
        approved: "bg-emerald-50 text-emerald-600",
        rejected: "bg-red-50 text-red-600",
        unverified: "bg-gray-100 text-gray-500",
      },
      size: {
        sm: "px-2 py-0.5 text-[10px]",
        default: "px-2.5 py-1",
        lg: "px-3 py-1.5 text-sm",
      },
    },
    defaultVariants: {
      status: "open",
      size: "default",
    },
  }
)

const statusIcons = {
  open: CalendarPlus,
  requested: Send,
  accepted: UserCheck,
  confirmed: BadgeCheck,
  done: Check,
  canceled: X,
  pending: Clock,
  approved: ShieldCheck,
  rejected: AlertTriangle,
  unverified: AlertTriangle,
}

const statusLabels = {
  open: "모집중",
  requested: "요청발송",
  accepted: "의사수락",
  confirmed: "확정",
  done: "완료",
  canceled: "취소",
  pending: "승인대기",
  approved: "승인완료",
  rejected: "반려",
  unverified: "미인증",
}

export interface StatusBadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof statusBadgeVariants> {
  showIcon?: boolean
  customLabel?: string
}

const StatusBadge = React.forwardRef<HTMLSpanElement, StatusBadgeProps>(
  ({ className, status, size, showIcon = true, customLabel, ...props }, ref) => {
    const Icon = status ? statusIcons[status] : null
    const label = customLabel || (status ? statusLabels[status] : "")

    return (
      <span
        ref={ref}
        className={cn(statusBadgeVariants({ status, size, className }))}
        {...props}
      >
        {showIcon && Icon && <Icon className="h-3 w-3" />}
        {label}
      </span>
    )
  }
)
StatusBadge.displayName = "StatusBadge"

// Trust badges
const TrustBadge = React.forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement> & {
    type: "license" | "org"
    size?: "sm" | "default" | "lg"
  }
>(({ className, type, size = "default", ...props }, ref) => {
  const Icon = type === "license" ? ShieldCheck : Building2
  const label = type === "license" ? "면허 인증" : "기관 인증"

  const sizeClasses = {
    sm: "px-2 py-0.5 text-[10px]",
    default: "px-2.5 py-1 text-xs",
    lg: "px-3 py-1.5 text-sm",
  }

  return (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-primary-50 text-primary-700 font-medium",
        sizeClasses[size],
        className
      )}
      {...props}
    >
      <Icon className="h-3 w-3" />
      {label}
    </span>
  )
})
TrustBadge.displayName = "TrustBadge"

export { StatusBadge, TrustBadge, statusBadgeVariants }
