import * as React from "react"
import { Calendar, Clock, MapPin, Banknote, Building2, Stethoscope } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "./button"
import { StatusBadge } from "./status-badge"

export interface ShiftCardProps extends React.HTMLAttributes<HTMLDivElement> {
  hospitalName: string
  department: string
  date: string
  startTime: string
  endTime: string
  pay: number
  status: "open" | "requested" | "accepted" | "confirmed" | "done" | "canceled"
  address?: string
  onPrimaryAction?: () => void
  onSecondaryAction?: () => void
  primaryActionLabel?: string
  secondaryActionLabel?: string
  isLoading?: boolean
}

const ShiftCard = React.forwardRef<HTMLDivElement, ShiftCardProps>(
  (
    {
      className,
      hospitalName,
      department,
      date,
      startTime,
      endTime,
      pay,
      status,
      address,
      onPrimaryAction,
      onSecondaryAction,
      primaryActionLabel = "확정하기",
      secondaryActionLabel = "상세보기",
      isLoading = false,
      ...props
    },
    ref
  ) => {
    const formattedPay = new Intl.NumberFormat("ko-KR").format(pay)

    return (
      <div
        ref={ref}
        className={cn(
          "bg-card rounded-xl border border-border p-4 shadow-e1 transition-all duration-200 hover:shadow-e2 card-elevated-hover",
          className
        )}
        {...props}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold text-foreground">{hospitalName}</h4>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Stethoscope className="h-3.5 w-3.5" />
                <span>{department}</span>
              </div>
            </div>
          </div>
          <StatusBadge status={status} />
        </div>

        {/* Body - Key Values */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-gray-400" />
            <span className="text-foreground">{date}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-gray-400" />
            <span className="text-foreground font-numeric">
              {startTime} - {endTime}
            </span>
          </div>
          {address && (
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4 text-gray-400" />
              <span className="text-muted-foreground truncate">{address}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-sm">
            <Banknote className="h-4 w-4 text-gray-400" />
            <span className="text-foreground font-semibold font-numeric">
              ₩{formattedPay}
            </span>
          </div>
        </div>

        {/* Footer - CTA Buttons */}
        <div className="flex gap-2">
          {onSecondaryAction && (
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={onSecondaryAction}
            >
              {secondaryActionLabel}
            </Button>
          )}
          {onPrimaryAction && (
            <Button
              variant={status === "confirmed" ? "secondary" : "default"}
              size="sm"
              className="flex-1"
              onClick={onPrimaryAction}
              loading={isLoading}
            >
              {primaryActionLabel}
            </Button>
          )}
        </div>
      </div>
    )
  }
)
ShiftCard.displayName = "ShiftCard"

export { ShiftCard }
