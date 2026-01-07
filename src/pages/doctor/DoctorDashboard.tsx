import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { api } from "@/lib/api"
import { Bell, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MobileNav } from "@/components/layout/mobile-nav"
import { CalendarDayView, TimeSlot } from "@/components/calendar/calendar-day-view"
import { ShiftCard } from "@/components/ui/shift-card"
import { TrustBadge } from "@/components/ui/status-badge"
import { Stethoscope } from "lucide-react"
import { toast } from "sonner"
import { NotificationDropdown } from "@/components/notifications/notification-dropdown"
import { AddAvailabilityDialog } from "@/components/availability/add-availability-dialog"
import { ProfileEditDialog } from "@/components/profile/profile-edit-dialog"
import type { Notification } from "@/types/notification"
import type { DoctorProfile } from "@/types/profile"

// Mock notifications data
const mockNotifications: Notification[] = [
  {
    id: "1",
    type: "request",
    title: "새로운 대진 요청",
    message: "연세세브란스병원에서 1월 10일 오전 근무 요청을 보냈습니다.",
    timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30분 전
    read: false,
  },
  {
    id: "2",
    type: "accepted",
    title: "요청이 수락되었습니다",
    message: "서울대병원에서 1월 8일 오후 근무 요청을 수락했습니다.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2시간 전
    read: false,
  },
  {
    id: "3",
    type: "reminder",
    title: "근무 시작 알림",
    message: "내일 오전 9시 삼성서울병원 근무가 예정되어 있습니다.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5), // 5시간 전
    read: true,
  },
]

const mockProfile: DoctorProfile = {
  id: "1",
  name: "김의사",
  email: "doctor@medshift.com",
  phone: "010-1234-5678",
  specialty: "내과",
  specialties: ["내과", "응급의학과", "가정의학과"],
  regions: ["서울 강남구", "서울 서초구", "서울 송파구"],
  minPay: 400000,
  bio: "10년 경력의 내과 전문의입니다.",
}

const mockRequests = [] as any[];

const DoctorDashboard = () => {
  const navigate = useNavigate()
  const [activeNav, setActiveNav] = useState("calendar")
  const [currentDate, setCurrentDate] = useState(new Date())
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showProfileDialog, setShowProfileDialog] = useState(false)
  const [profile, setProfile] = useState<DoctorProfile>(mockProfile)

  useEffect(() => {
    fetchSchedules()
  }, [currentDate]) // currentDate가 변경될 때마다 다시 fetch

  const fetchSchedules = async () => {
    try {
      // Need to pass token
      const token = localStorage.getItem("token")
      const userId = localStorage.getItem("userId")
      const data = await api.get(`/schedules?doctorId=${userId}`, token || "")

      // Filter by current date and transform to TimeSlot
      const transformed = data
        .filter((s: any) => {
          const slotDate = new Date(s.startTime)
          return (
            slotDate.getFullYear() === currentDate.getFullYear() &&
            slotDate.getMonth() === currentDate.getMonth() &&
            slotDate.getDate() === currentDate.getDate()
          )
        })
        .map((s: any) => ({
          id: s.id.toString(),
          startTime: new Date(s.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }), // hour12: false for 24h format
          endTime: new Date(s.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
          type: s.status === 'AVAILABLE' ? "availability_free" : "confirmed_shift",
          title: s.status === 'AVAILABLE' ? "가용 시간" : (s.hospital?.name || "예약됨"),
          status: s.status === 'AVAILABLE' ? undefined : "confirmed"
        }))
      setSlots(transformed)
    } catch (e) {
      console.error(e)
    }
  }

  const handleAccept = (id: string) => {
    toast.success("요청을 수락했습니다", {
      description: "병원에서 확정 처리를 진행합니다.",
    })
  }

  const handleViewDetail = (id: string) => {
    toast.info("상세 정보를 확인합니다")
  }

  const handleAddSlot = async (hour: number) => {
    const start = new Date(currentDate)
    start.setHours(hour, 0, 0, 0)
    const end = new Date(start)
    end.setHours(hour + 1)

    try {
      const token = localStorage.getItem("token")
      await api.post("/schedules", {
        startTime: start.toISOString(),
        endTime: end.toISOString()
      }, token || "")
      toast.success(`${hour}:00에 가용 시간을 추가했습니다`)
      fetchSchedules()
    } catch (e) {
      toast.error("추가 실패")
    }
  }

  const handleAddAvailability = async (startTime: Date, endTime: Date) => {
    try {
      const token = localStorage.getItem("token")
      await api.post("/schedules", {
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString()
      }, token || "")
      fetchSchedules()
    } catch (e) {
      throw new Error("추가 실패")
    }
  }

  const handleSlotClick = (slot: TimeSlot) => {
    toast.info(`${slot.title || "일정"} 상세보기`)
  }

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    )
  }

  const handleMarkAllAsRead = () => {
    setNotifications(prev =>
      prev.map(n => ({ ...n, read: true }))
    )
  }

  const handleNotificationClick = (notification: Notification) => {
    toast.info(`알림: ${notification.title}`)
    // TODO: Navigate to related page based on notification type
  }

  const handleSaveProfile = async (updatedProfile: DoctorProfile) => {
    try {
      // TODO: API call to save profile
      // const token = localStorage.getItem("token")
      // await api.put("/profile", updatedProfile, token || "")
      setProfile(updatedProfile)
    } catch (error) {
      throw new Error("저장 실패")
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="flex h-14 items-center justify-between px-4">
          <button
            onClick={() => window.location.href = '/'}
            className="flex items-center gap-2 rounded-lg px-2 py-1 -ml-2 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            aria-label="메인 화면으로 이동"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Stethoscope className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">MedShift</span>
          </button>
          <div className="flex items-center gap-2">
            <TrustBadge type="license" size="sm" />
            <NotificationDropdown
              notifications={notifications}
              onMarkAsRead={handleMarkAsRead}
              onMarkAllAsRead={handleMarkAllAsRead}
              onNotificationClick={handleNotificationClick}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-14">
        {activeNav === "calendar" && (
          <div className="h-[calc(100vh-56px-64px)]">
            <CalendarDayView
              date={currentDate}
              slots={slots}
              onDateChange={setCurrentDate}
              onSlotClick={handleSlotClick}
              onAddSlot={handleAddSlot}
            />
            {/* FAB for adding availability */}
            <Button
              variant="hero"
              size="lg"
              className="fixed bottom-24 right-4 h-14 w-14 rounded-full shadow-e3 p-0"
              aria-label="가용 시간 추가"
              onClick={() => setShowAddDialog(true)}
            >
              <Plus className="h-6 w-6" />
            </Button>

            {/* Add Availability Dialog */}
            <AddAvailabilityDialog
              open={showAddDialog}
              onOpenChange={setShowAddDialog}
              onAdd={handleAddAvailability}
              currentDate={currentDate}
            />
          </div>
        )}

        {activeNav === "requests" && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-xl font-bold text-foreground">받은 요청</h1>
              <span className="text-sm text-muted-foreground">
                {mockRequests.length}건
              </span>
            </div>

            {mockRequests.map((request) => (
              <ShiftCard
                key={request.id}
                {...request}
                onPrimaryAction={() => handleAccept(request.id)}
                onSecondaryAction={() => handleViewDetail(request.id)}
                primaryActionLabel="수락하기"
              />
            ))}

            {mockRequests.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 mb-4">
                  <Bell className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  새 요청이 없습니다
                </h3>
                <p className="text-sm text-muted-foreground mb-6">
                  가용 시간을 추가하면 더 많은 요청을 받을 수 있습니다
                </p>
                <Button onClick={() => setActiveNav("calendar")}>
                  가용 시간 추가
                </Button>
              </div>
            )}
          </div>
        )}

        {activeNav === "profile" && (
          <div className="p-4">
            <h1 className="text-xl font-bold text-foreground mb-6">내 프로필</h1>

            <div className="bg-card rounded-2xl border border-border p-6 shadow-e1 mb-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-100">
                  <Stethoscope className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-foreground">{profile.name}</h2>
                  <p className="text-sm text-muted-foreground">{profile.specialty} 전문의</p>
                </div>
              </div>

              <div className="flex gap-2 mb-6">
                <TrustBadge type="license" />
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    희망 진료과
                  </label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {profile.specialties.map((dept) => (
                      <span
                        key={dept}
                        className="inline-flex items-center rounded-full bg-primary-50 px-3 py-1 text-sm text-primary-700"
                      >
                        {dept}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    희망 지역
                  </label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {profile.regions.map((region) => (
                      <span
                        key={region}
                        className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700"
                      >
                        {region}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    최소 희망 급여
                  </label>
                  <p className="text-foreground font-semibold font-numeric mt-1">
                    ₩{new Intl.NumberFormat("ko-KR").format(profile.minPay)} / 일
                  </p>
                </div>
              </div>
            </div>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => setShowProfileDialog(true)}
            >
              프로필 수정
            </Button>

            {/* Profile Edit Dialog */}
            <ProfileEditDialog
              open={showProfileDialog}
              onOpenChange={setShowProfileDialog}
              profile={profile}
              onSave={handleSaveProfile}
            />
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <MobileNav
        role="doctor"
        activeItem={activeNav}
        onNavigate={(route) => {
          // If route is '/', navigate to home page
          if (route === "/") {
            navigate("/")
          } else {
            const item = route.split("/").pop() || "calendar"
            setActiveNav(item)
          }
        }}
      />
    </div>
  )
}

export default DoctorDashboard
