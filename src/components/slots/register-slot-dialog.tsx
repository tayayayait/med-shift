import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { Calendar } from "@/components/ui/calendar"
import { Building2 } from "lucide-react"

const DEPARTMENTS = ["내과", "외과", "소아과", "산부인과", "정형외과", "응급의학과", "가정의학과", "피부과"]
const HOURS = Array.from({ length: 24 }, (_, i) => i)

interface RegisterSlotDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onRegister: (data: any) => Promise<void>
}

export function RegisterSlotDialog({ open, onOpenChange, onRegister }: RegisterSlotDialogProps) {
    const [date, setDate] = useState<Date | undefined>(new Date())
    const [department, setDepartment] = useState("")
    const [startHour, setStartHour] = useState(9)
    const [endHour, setEndHour] = useState(18)
    const [pay, setPay] = useState(400000)
    const [isLoading, setIsLoading] = useState(false)

    const handleRegister = async () => {
        if (!date) {
            toast.error("날짜를 선택해주세요")
            return
        }
        if (!department) {
            toast.error("진료과를 선택해주세요")
            return
        }
        if (startHour >= endHour) {
            toast.error("종료 시간은 시작 시간보다 늦어야 합니다")
            return
        }

        setIsLoading(true)
        try {
            const startTime = new Date(date)
            startTime.setHours(startHour, 0, 0, 0)
            const endTime = new Date(date)
            endTime.setHours(endHour, 0, 0, 0)

            await onRegister({
                department,
                startTime: startTime.toISOString(),
                endTime: endTime.toISOString(),
                pay,
                date: date.toLocaleDateString("ko-KR", { year: 'numeric', month: 'long', day: 'numeric' })
            })

            toast.success("슬롯(공고)이 등록되었습니다")
            onOpenChange(false)
            // Reset defaults
            setDepartment("")
            setStartHour(9)
            setEndHour(18)
            setPay(400000)
        } catch (error) {
            toast.error("등록 실패")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Building2 className="h-5 w-5 text-primary" />
                        슬롯(초빙 공고) 등록
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {/* 진료과 선택 */}
                    <div className="space-y-2">
                        <Label htmlFor="department">진료과 *</Label>
                        <Select value={department} onValueChange={setDepartment}>
                            <SelectTrigger id="department">
                                <SelectValue placeholder="진료과 선택" />
                            </SelectTrigger>
                            <SelectContent>
                                {DEPARTMENTS.map((dept) => (
                                    <SelectItem key={dept} value={dept}>
                                        {dept}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* 날짜 선택 */}
                    <div className="space-y-2">
                        <Label>날짜 *</Label>
                        <div className="rounded-md border p-2 flex justify-center">
                            <Calendar
                                mode="single"
                                selected={date}
                                onSelect={setDate}
                                className="rounded-md"
                                disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                            />
                        </div>
                    </div>

                    {/* 시간 선택 */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>시작 시간</Label>
                            <Select
                                value={startHour.toString()}
                                onValueChange={(value) => setStartHour(parseInt(value))}
                            >
                                <SelectTrigger>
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
                            <Label>종료 시간</Label>
                            <Select
                                value={endHour.toString()}
                                onValueChange={(value) => setEndHour(parseInt(value))}
                            >
                                <SelectTrigger>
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

                    {/* 급여 입력 */}
                    <div className="space-y-2">
                        <Label htmlFor="pay">제시 급여 (일당)</Label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₩</span>
                            <Input
                                id="pay"
                                type="number"
                                value={pay}
                                onChange={(e) => setPay(parseInt(e.target.value) || 0)}
                                className="pl-8 text-right font-numeric"
                            />
                        </div>
                        <p className="text-xs text-muted-foreground text-right">
                            {new Intl.NumberFormat("ko-KR").format(pay)}원
                        </p>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
                        취소
                    </Button>
                    <Button onClick={handleRegister} loading={isLoading}>
                        등록하기
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
