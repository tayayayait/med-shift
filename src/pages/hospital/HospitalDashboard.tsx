import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { api } from "@/lib/api"
import { Plus, Search, Filter, MapPin, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { ShiftCard } from "@/components/ui/shift-card"
import { StatusBadge, TrustBadge } from "@/components/ui/status-badge"
import { RegisterSlotDialog } from "@/components/slots/register-slot-dialog"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

const mockSlots = [] as any[]; // Legacy mock data kept for reference if needed

const HospitalDashboard = () => {
  const navigate = useNavigate()
  const [activeNav, setActiveNav] = useState("slots")
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [slots, setSlots] = useState<any[]>([]) // Used for "Candidates" (Available Doctors)
  const [mySlots, setMySlots] = useState<any[]>([]) // Hospital's registered slots
  const [requests, setRequests] = useState<any[]>([]) // Hospital's sent requests
  const [showRegisterDialog, setShowRegisterDialog] = useState(false)

  useEffect(() => {
    if (activeNav === "candidates") {
      fetchAvailableSchedules()
    } else if (activeNav === "slots") {
      fetchMySlots()
    } else if (activeNav === "requests") {
      fetchRequests()
    }
  }, [activeNav])

  const fetchAvailableSchedules = async () => {
    try {
      const token = localStorage.getItem("token")
      const data = await api.get("/schedules?status=AVAILABLE", token || "")
      setSlots(data)
    } catch (e) {
      console.error(e)
    }
  }

  const fetchMySlots = async () => {
    try {
      const token = localStorage.getItem("token")
      const data = await api.get("/my-slots", token || "")
      setMySlots(data)
    } catch (e) {
      console.error(e)
    }
  }

  const fetchRequests = async () => {
    try {
      const token = localStorage.getItem("token")
      const data = await api.get("/requests", token || "")
      setRequests(data)
    } catch (e) {
      console.error(e)
    }
  }

  const handleRegisterSlot = async (data: any) => {
    try {
      const token = localStorage.getItem("token")
      await api.post("/slots", data, token || "")
      fetchMySlots()
    } catch (e) {
      throw e // Let dialog handle error toast
    }
  }

  const handleRequestDoctor = async (doctorId: string) => {
    try {
      const token = localStorage.getItem("token")
      await api.post(`/schedules/${doctorId}/request`, {}, token || "")
      toast.success("요청을 보냈습니다", {
        description: "의사가 수락하면 알림을 보내드립니다.",
      })
      fetchAvailableSchedules()
    } catch (e) {
      toast.error("요청 실패")
    }
  }

  const handleRequestConfirm = async (requestId: string) => {
    try {
      const token = localStorage.getItem("token")
      await api.post(`/requests/${requestId}/confirm`, {}, token || "")
      toast.success("근무가 확정되었습니다")
      fetchRequests()
    } catch (e) {
      toast.error("확정 실패")
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <SidebarNav
        role="hospital"
        activeItem={activeNav}
        collapsed={sidebarCollapsed}
        onCollapsedChange={setSidebarCollapsed}
        onNavigate={(route) => {
          if (route === "/") {
            navigate("/")
          } else {
            const item = route.split("/").pop() || "slots"
            setActiveNav(item)
          }
        }}
      />

      {/* Main Content */}
      <main
        className={cn(
          "transition-all duration-300",
          sidebarCollapsed ? "ml-16" : "ml-64"
        )}
      >
        {/* Header */}
        <header className="sticky top-0 z-30 bg-background/95 backdrop-blur-md border-b border-border">
          <div className="flex h-16 items-center justify-between px-6">
            <h1 className="text-xl font-bold text-foreground">
              {activeNav === "slots" && "슬롯 관리"}
              {activeNav === "candidates" && "후보 추천"}
              {activeNav === "requests" && "요청 현황"}
              {activeNav === "settings" && "설정"}
            </h1>
            <div className="flex items-center gap-3">
              <TrustBadge type="org" />
              <div className="h-9 w-9 rounded-full bg-secondary-100 flex items-center justify-center">
                <span className="text-sm font-semibold text-secondary">연</span>
              </div>
            </div>
          </div>
        </header>

        <div className="p-6">
          {/* Slots View */}
          {activeNav === "slots" && (
            <>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-sm text-muted-foreground">
                    총 {mySlots.length}개의 슬롯
                  </p>
                </div>
                <Button onClick={() => setShowRegisterDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  슬롯 등록
                </Button>
              </div>

              <RegisterSlotDialog
                open={showRegisterDialog}
                onOpenChange={setShowRegisterDialog}
                onRegister={handleRegisterSlot}
              />

              {/* Slot Table */}
              <div className="bg-card rounded-xl border border-border shadow-e1 overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border bg-gray-50">
                      <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">
                        진료과
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">
                        날짜
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">
                        시간
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">
                        급여
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">
                        상태
                      </th>
                      <th className="px-4 py-3 text-right text-sm font-semibold text-foreground">
                        액션
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {mySlots.map((slot) => (
                      <tr
                        key={slot.id}
                        className="border-b border-border last:border-0 hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-4 py-4 text-sm text-foreground font-medium">
                          {slot.department}
                        </td>
                        <td className="px-4 py-4 text-sm text-foreground">
                          {slot.date}
                        </td>
                        <td className="px-4 py-4 text-sm text-foreground font-numeric">
                          {new Date(slot.startTime).getHours()}:00 - {new Date(slot.endTime).getHours()}:00
                        </td>
                        <td className="px-4 py-4 text-sm text-foreground font-numeric font-semibold">
                          ₩{new Intl.NumberFormat("ko-KR").format(slot.pay)}
                        </td>
                        <td className="px-4 py-4">
                          <StatusBadge status={slot.status} />
                        </td>
                        <td className="px-4 py-4 text-right">
                          <Button variant="ghost" size="sm">
                            상세
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Candidates View */}
          {activeNav === "candidates" && (
            <>
              {/* Search & Filter */}
              <div className="flex items-center gap-4 mb-6">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="의사 이름, 진료과 검색..."
                    className="pl-10"
                  />
                </div>
                <Button variant="outline">
                  <Filter className="h-4 w-4 mr-2" />
                  필터
                </Button>
              </div>

              {/* Candidate Cards -> Available Slots */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {slots.map((slot) => (
                  <div
                    key={slot.id}
                    className="bg-card rounded-xl border border-border p-5 shadow-e1 hover:shadow-e2 transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-100">
                          <span className="text-lg font-semibold text-primary">
                            Dr
                          </span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground">
                            {slot.doctor?.doctorProfile?.name || "의사"}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {slot.doctor?.doctorProfile?.specialty || "전문의"}
                          </p>
                        </div>
                      </div>
                      <TrustBadge type="license" size="sm" />
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span className="text-muted-foreground">
                          {slot.doctor?.doctorProfile?.locations || "지역 무관"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span className="text-foreground">
                          {new Date(slot.startTime).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <Button
                      className="w-full"
                      onClick={() => handleRequestDoctor(slot.id)}
                    >
                      요청 보내기
                    </Button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Requests View */}
          {activeNav === "requests" && (
            <div className="grid md:grid-cols-2 gap-4">
              {requests.length === 0 ? (
                <div className="col-span-2 text-center py-10 bg-card rounded-xl border border-border border-dashed">
                  <p className="text-muted-foreground">보낸 요청이 없습니다.</p>
                </div>
              ) : (
                requests.map((req) => (
                  <ShiftCard
                    key={req.id}
                    hospitalName={req.doctorName} // Reusing prop for Doctor Name display in Hospital View
                    department={req.department}
                    date={req.date}
                    startTime={req.startTime}
                    endTime={req.endTime}
                    pay={req.pay}
                    status={req.status === 'REQUESTED' ? 'requested' : req.status === 'ACCEPTED' ? 'accepted' : 'confirmed'}
                    onPrimaryAction={
                      req.status === "REQUESTED"
                        ? undefined // No action for hospital yet
                        : req.status === "ACCEPTED"
                          ? () => handleRequestConfirm(req.id)
                          : undefined
                    }
                    primaryActionLabel={
                      req.status === "ACCEPTED" ? "확정하기" : undefined
                    }
                  />
                ))
              )}
            </div>
          )}

          {/* Settings View */}
          {activeNav === "settings" && (
            <div className="max-w-xl">
              <div className="bg-card rounded-xl border border-border p-6 shadow-e1">
                <h2 className="text-lg font-semibold text-foreground mb-6">
                  기관 정보
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      기관명
                    </label>
                    <p className="text-foreground mt-1">연세세브란스병원</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      주소
                    </label>
                    <p className="text-foreground mt-1">
                      서울 서대문구 연세로 50-1
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      인증 상태
                    </label>
                    <div className="mt-1">
                      <TrustBadge type="org" />
                    </div>
                  </div>
                </div>
                <Button variant="outline" className="mt-6">
                  정보 수정
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default HospitalDashboard
