import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { X } from "lucide-react"
import type { DoctorProfile } from "@/types/profile"

const SPECIALTIES = ["내과", "외과", "소아과", "산부인과", "정형외과", "응급의학과", "가정의학과", "피부과"]
const REGIONS = ["서울 강남구", "서울 서초구", "서울 송파구", "서울 강동구", "서울 마포구", "서울 용산구"]

interface ProfileEditDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    profile: DoctorProfile
    onSave: (profile: DoctorProfile) => Promise<void>
}

export function ProfileEditDialog({ open, onOpenChange, profile, onSave }: ProfileEditDialogProps) {
    const [formData, setFormData] = useState<DoctorProfile>(profile)
    const [isLoading, setIsLoading] = useState(false)

    const toggleSpecialty = (specialty: string) => {
        setFormData(prev => ({
            ...prev,
            specialties: prev.specialties.includes(specialty)
                ? prev.specialties.filter(s => s !== specialty)
                : [...prev.specialties, specialty]
        }))
    }

    const toggleRegion = (region: string) => {
        setFormData(prev => ({
            ...prev,
            regions: prev.regions.includes(region)
                ? prev.regions.filter(r => r !== region)
                : [...prev.regions, region]
        }))
    }

    const handleSave = async () => {
        // Validation
        if (!formData.name.trim()) {
            toast.error("이름을 입력해주세요")
            return
        }
        if (!formData.phone.trim()) {
            toast.error("전화번호를 입력해주세요")
            return
        }
        if (formData.specialties.length === 0) {
            toast.error("희망 진료과를 최소 1개 선택해주세요")
            return
        }
        if (formData.regions.length === 0) {
            toast.error("희망 지역을 최소 1개 선택해주세요")
            return
        }

        setIsLoading(true)
        try {
            await onSave(formData)
            toast.success("프로필이 저장되었습니다")
            onOpenChange(false)
        } catch (error) {
            toast.error("저장 실패")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>프로필 수정</DialogTitle>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* 기본 정보 */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-foreground border-b pb-2">기본 정보</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">이름 *</Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="홍길동"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">전화번호 *</Label>
                                <Input
                                    id="phone"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    placeholder="010-1234-5678"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">이메일</Label>
                            <Input
                                id="email"
                                type="email"
                                value={formData.email}
                                disabled
                                className="bg-gray-50"
                            />
                            <p className="text-xs text-muted-foreground">이메일은 변경할 수 없습니다</p>
                        </div>
                    </div>

                    {/* 희망 조건 */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-semibold text-foreground border-b pb-2">희망 조건</h3>

                        {/* 희망 진료과 */}
                        <div className="space-y-2">
                            <Label>희망 진료과 *</Label>
                            <div className="flex flex-wrap gap-2">
                                {SPECIALTIES.map((specialty) => (
                                    <button
                                        key={specialty}
                                        type="button"
                                        onClick={() => toggleSpecialty(specialty)}
                                        className={`inline-flex items-center rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${formData.specialties.includes(specialty)
                                                ? "bg-primary text-primary-foreground"
                                                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                            }`}
                                    >
                                        {specialty}
                                        {formData.specialties.includes(specialty) && (
                                            <X className="ml-1 h-3 w-3" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* 희망 지역 */}
                        <div className="space-y-2">
                            <Label>희망 지역 *</Label>
                            <div className="flex flex-wrap gap-2">
                                {REGIONS.map((region) => (
                                    <button
                                        key={region}
                                        type="button"
                                        onClick={() => toggleRegion(region)}
                                        className={`inline-flex items-center rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${formData.regions.includes(region)
                                                ? "bg-secondary text-secondary-foreground"
                                                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                            }`}
                                    >
                                        {region}
                                        {formData.regions.includes(region) && (
                                            <X className="ml-1 h-3 w-3" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* 최소 희망 급여 */}
                        <div className="space-y-2">
                            <Label htmlFor="minPay">최소 희망 급여 (일당)</Label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₩</span>
                                <Input
                                    id="minPay"
                                    type="number"
                                    value={formData.minPay}
                                    onChange={(e) => setFormData({ ...formData, minPay: parseInt(e.target.value) || 0 })}
                                    className="pl-8"
                                    placeholder="400000"
                                />
                            </div>
                        </div>

                        {/* 자기소개 */}
                        <div className="space-y-2">
                            <Label htmlFor="bio">자기소개</Label>
                            <Textarea
                                id="bio"
                                value={formData.bio || ""}
                                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                placeholder="간단한 자기소개를 입력해주세요"
                                rows={3}
                            />
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
                        취소
                    </Button>
                    <Button onClick={handleSave} loading={isLoading}>
                        저장
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
