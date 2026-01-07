import * as React from "react"
import { ChevronLeft, ChevronRight, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/ui/status-badge"

interface TimeSlot {
  id: string
  startTime: string
  endTime: string
  type: "availability_free" | "availability_busy" | "confirmed_shift"
  title?: string
  status?: "open" | "requested" | "accepted" | "confirmed" | "done" | "canceled"
}

interface CalendarDayViewProps extends React.HTMLAttributes<HTMLDivElement> {
  date: Date
  slots?: TimeSlot[]
  onDateChange?: (date: Date) => void
  onSlotClick?: (slot: TimeSlot) => void
  onAddSlot?: (hour: number) => void
}

const hours = Array.from({ length: 24 }, (_, i) => i)

const CalendarDayView = React.forwardRef<HTMLDivElement, CalendarDayViewProps>(
  ({ className, date, slots = [], onDateChange, onSlotClick, onAddSlot, ...props }, ref) => {
    const formattedDate = new Intl.DateTimeFormat("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long",
    }).format(date)

    const goToPrevDay = () => {
      const newDate = new Date(date)
      newDate.setDate(newDate.getDate() - 1)
      onDateChange?.(newDate)
    }

    const goToNextDay = () => {
      const newDate = new Date(date)
      newDate.setDate(newDate.getDate() + 1)
      onDateChange?.(newDate)
    }

    const getSlotPosition = (startTime: string, endTime: string) => {
      const [startHour, startMin] = startTime.split(":").map(Number)
      const [endHour, endMin] = endTime.split(":").map(Number)
      
      const top = (startHour * 60 + startMin) * (60 / 60) // 60px per hour
      const height = ((endHour - startHour) * 60 + (endMin - startMin)) * (60 / 60)
      
      return { top, height }
    }

    const getSlotStyle = (type: TimeSlot["type"]) => {
      switch (type) {
        case "availability_free":
          return "bg-secondary-100 border-secondary-300 text-secondary-700"
        case "availability_busy":
          return "bg-gray-100 border-gray-300 text-gray-600"
        case "confirmed_shift":
          return "bg-primary-100 border-primary-300 text-primary-700"
        default:
          return "bg-gray-100 border-gray-300 text-gray-600"
      }
    }

    return (
      <div
        ref={ref}
        className={cn("flex flex-col h-full bg-background", className)}
        {...props}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-background sticky top-0 z-10">
          <Button
            variant="ghost"
            size="icon"
            onClick={goToPrevDay}
            aria-label="이전 날"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h2 className="text-base font-semibold text-foreground">{formattedDate}</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={goToNextDay}
            aria-label="다음 날"
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>

        {/* Time grid */}
        <div className="flex-1 overflow-y-auto">
          <div className="relative" style={{ height: 24 * 60 }}>
            {/* Hour lines */}
            {hours.map((hour) => (
              <div
                key={hour}
                className="absolute left-0 right-0 border-t border-gray-100 flex"
                style={{ top: hour * 60 }}
              >
                <div className="w-14 pr-2 text-right">
                  <span className="text-xs text-gray-400 font-numeric -translate-y-2 inline-block">
                    {hour.toString().padStart(2, "0")}:00
                  </span>
                </div>
                <div className="flex-1 relative h-[60px] group">
                  {/* Add slot button on hover */}
                  <button
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center bg-primary-50/50"
                    onClick={() => onAddSlot?.(hour)}
                    aria-label={`${hour}시에 일정 추가`}
                  >
                    <Plus className="h-5 w-5 text-primary" />
                  </button>
                </div>
              </div>
            ))}

            {/* Slots */}
            {slots.map((slot) => {
              const { top, height } = getSlotPosition(slot.startTime, slot.endTime)
              
              return (
                <button
                  key={slot.id}
                  className={cn(
                    "absolute left-14 right-2 rounded-lg border-l-4 px-3 py-1.5 text-left transition-all hover:shadow-e2",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                    getSlotStyle(slot.type)
                  )}
                  style={{ top, height: Math.max(height, 30) }}
                  onClick={() => onSlotClick?.(slot)}
                  aria-label={`${slot.startTime}부터 ${slot.endTime}까지 ${slot.title || "일정"}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium truncate">
                      {slot.title || (slot.type === "availability_free" ? "가용 시간" : "일정")}
                    </span>
                    {slot.status && <StatusBadge status={slot.status} size="sm" showIcon={false} />}
                  </div>
                  <span className="text-[10px] font-numeric opacity-75">
                    {slot.startTime} - {slot.endTime}
                  </span>
                </button>
              )
            })}

            {/* Current time indicator */}
            <CurrentTimeIndicator />
          </div>
        </div>
      </div>
    )
  }
)
CalendarDayView.displayName = "CalendarDayView"

const CurrentTimeIndicator = () => {
  const [now, setNow] = React.useState(new Date())

  React.useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(interval)
  }, [])

  const top = (now.getHours() * 60 + now.getMinutes()) * (60 / 60)

  return (
    <div
      className="absolute left-12 right-0 flex items-center z-20 pointer-events-none"
      style={{ top }}
    >
      <div className="h-3 w-3 rounded-full bg-error" />
      <div className="flex-1 h-0.5 bg-error" />
    </div>
  )
}

export { CalendarDayView }
export type { TimeSlot }
