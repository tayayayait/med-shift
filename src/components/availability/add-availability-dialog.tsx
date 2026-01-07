import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Calendar } from "@/components/ui/calendar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { Clock } from "lucide-react"

const QUICK_SLOTS = [
    { label: "오전 (09:00-12:00)", start: 9, end: 12 },
    { label: "오후 (13:00-17:00)", start: 13, end: 17 },
    { label: "저녁 (18:00-21:00)", start: 18, end: 21 },
]

const HOURS = Array.from({ length: 24 }, (_, i) => i)

interface AddAvailabilityDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onAdd: (startTime: Date, endTime: Date) => Promise<void>
    currentDate?: Date
}

export function AddAvailabilityDialog({
    open,
    onOpenChange,
    onAdd,
    currentDate = new Date(),
}: AddAvailabilityDialogProps) {
    const [date, setDate] = useState<Date | undefined>(currentDate)
    const [startHour, setStartHour] = useState(9)
    const [endHour, setEndHour] = useState(17)
    const [isLoading, setIsLoading] = useState(false)

    const handleQuickSelect = (slot: typeof QUICK_SLOTS[0]) => {
        setStartHour(slot.start)
        setEndHour(slot.end)
    }

    const handleAdd = async () => {
        if (!date) {
            toast.error("날짜를 선택해주세요")
            return
        }

        if (startHour >= endHour) {
            toast.error("종료 시간은 시작 시간보다 늦어야 합니다")
            return
        }

        const start = new Date(date)
        start.setHours(startHour, 0, 0, 0)
        const end = new Date(date)
        end.setHours(endHour, 0, 0, 0)

        setIsLoading(true)
        try {
            await onAdd(start, end)
            toast.success("가용 시간이 추가되었습니다")
            onOpenChange(false)
            // Reset form
            setDate(currentDate)
            setStartHour(9)
            setEndHour(17)
        } catch (error) {
            toast.error("추가 실패")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Clock className="h-5 w-5 text-primary" />
                        가용 시간 추가
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {/* 빠른 선택 */}
                    <div className="space-y-2">
                        <Label className="text-sm font-medium">빠른 선택</Label>
                        <div className="flex flex-wrap gap-2">
                            {QUICK_SLOTS.map((slot) => (
                                <Button
                                    key={slot.label}
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleQuickSelect(slot)}
                                    className="text-xs"
                                >
                                    {slot.label}
                                </Button>
                            ))}
                        </div>
                    </div>

                    {/* 날짜 선택 */}
                    <div className="space-y-2">
                        <Label className="text-sm font-medium">날짜</Label>
                        <Calendar
                            mode="single"
                            selected={date}
                            onSelect={setDate}
                            className="rounded-md border"
                            disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                        />
                    </div>

                    {/* 시간 선택 */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="start-time" className="text-sm font-medium">
                                시작 시간
                            </Label>
                            <Select
                                value={startHour.toString()}
                                onValueChange={(value) => setStartHour(parseInt(value))}
                            >
                                <SelectTrigger id="start-time">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {HOURS.map((hour) => (
                                        <SelectItem key={hour} value={hour.toString()}>
                                            {hour.toString().padStart(2, "0")}:00
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="end-time" className="text-sm font-medium">
                                종료 시간
                            </Label>
                            <Select
                                value={endHour.toString()}
                                onValueChange={(value) => setEndHour(parseInt(value))}
                            >
                                <SelectTrigger id="end-time">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {HOURS.filter((h) => h > startHour).map((hour) => (
                                        <SelectItem key={hour} value={hour.toString()}>
                                            {hour.toString().padStart(2, "0")}:00
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* 선택된 시간 미리보기 */}
                    <div className="rounded-lg bg-gray-50 p-3 text-sm">
                        <p className="text-muted-foreground">
                            선택된 시간:{" "}
                            <span className="font-semibold text-foreground">
                                {date?.toLocaleDateString("ko-KR")} {startHour.toString().padStart(2, "0")}:00 -{" "}
                                {endHour.toString().padStart(2, "0")}:00
                            </span>
                        </p>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
                        취소
                    </Button>
                    <Button onClick={handleAdd} loading={isLoading}>
                        추가
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
