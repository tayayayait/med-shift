import { useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  Stethoscope,
  Building2,
  ShieldCheck,
  Calendar,
  Users,
  Clock,
  ChevronRight,
  BadgeCheck,
  Zap
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const Index = () => {
  const navigate = useNavigate()
  const [selectedRole, setSelectedRole] = useState<string | null>(null)

  const roles = [
    {
      id: "doctor",
      title: "의사",
      subtitle: "대진 근무를 찾고 계신가요?",
      description: "가용 시간을 등록하고 원하는 조건의 대진을 받아보세요",
      icon: Stethoscope,
      color: "primary",
      features: ["일정 기반 매칭", "희망 조건 설정", "실시간 알림"],
      route: "/doctor",
    },
    {
      id: "hospital",
      title: "병·의원",
      subtitle: "대진 의사가 필요하신가요?",
      description: "인증된 의사에게 빠르게 대진을 요청하세요",
      icon: Building2,
      color: "secondary",
      features: ["후보 추천", "간편 슬롯 등록", "확정 보장"],
      route: "/hospital",
    },
  ]

  const stats = [
    { label: "인증된 의사", value: "2,400+", icon: BadgeCheck },
    { label: "등록 병원", value: "580+", icon: Building2 },
    { label: "평균 매칭 시간", value: "4시간", icon: Clock },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2 rounded-lg px-2 py-1 -ml-2 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            aria-label="페이지 상단으로 이동"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary shadow-e1">
              <Stethoscope className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">MedShift</span>
          </button>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              서비스 소개
            </a>
            <a href="#how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              이용 방법
            </a>
          </nav>
          <Button variant="outline" size="sm" onClick={() => navigate("/login")}>
            로그인
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-5xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-4 py-1.5 text-sm font-medium text-primary mb-6 animate-fade-in">
            <Zap className="h-4 w-4" />
            폐쇄형 인증 플랫폼
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 animate-slide-up">
            스케줄 기반<br className="md:hidden" />
            <span className="text-primary"> 의료 대진 매칭</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 animate-slide-up" style={{ animationDelay: "100ms" }}>
            단기/일자별 대진이 필요한 병·의원과<br className="hidden md:block" />
            근무 가능한 의사를 빠르고 안전하게 연결합니다
          </p>

          {/* Stats */}
          <div className="flex flex-wrap justify-center gap-8 md:gap-12 mb-16 animate-slide-up" style={{ animationDelay: "200ms" }}>
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <div key={stat.label} className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <Icon className="h-5 w-5 text-primary" />
                    <span className="text-2xl md:text-3xl font-bold text-foreground font-numeric">
                      {stat.value}
                    </span>
                  </div>
                  <span className="text-sm text-muted-foreground">{stat.label}</span>
                </div>
              )
            })}
          </div>

          {/* Role Selection */}
          <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {roles.map((role, index) => {
              const Icon = role.icon
              const isSelected = selectedRole === role.id

              return (
                <button
                  key={role.id}
                  onClick={() => {
                    setSelectedRole(role.id)
                    navigate(role.route)
                  }}
                  className={cn(
                    "group relative bg-card rounded-2xl p-6 text-left border-2 transition-all duration-300 shadow-e1 hover:shadow-e3",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                    "animate-slide-up",
                    isSelected
                      ? role.color === "primary"
                        ? "border-primary bg-primary-50"
                        : "border-secondary bg-secondary-50"
                      : "border-transparent hover:border-gray-200"
                  )}
                  style={{ animationDelay: `${300 + index * 100}ms` }}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={cn(
                        "flex h-14 w-14 shrink-0 items-center justify-center rounded-xl transition-colors",
                        role.color === "primary"
                          ? "bg-primary-100 text-primary group-hover:bg-primary group-hover:text-primary-foreground"
                          : "bg-secondary-100 text-secondary group-hover:bg-secondary group-hover:text-secondary-foreground"
                      )}
                    >
                      <Icon className="h-7 w-7" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-foreground mb-1">
                        {role.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        {role.subtitle}
                      </p>
                      <p className="text-sm text-foreground/80 mb-4">
                        {role.description}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {role.features.map((feature) => (
                          <span
                            key={feature}
                            className={cn(
                              "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                              role.color === "primary"
                                ? "bg-primary-50 text-primary-700"
                                : "bg-secondary-50 text-secondary-700"
                            )}
                          >
                            {feature}
                          </span>
                        ))}
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-300 group-hover:text-gray-500 transition-colors shrink-0" />
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-background">
        <div className="container mx-auto max-w-5xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              왜 MedShift인가요?
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              의료 대진의 모든 과정을 안전하고 효율적으로
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: ShieldCheck,
                title: "인증된 회원만",
                description: "면허/기관 인증을 완료한 회원만 이용할 수 있는 폐쇄형 플랫폼입니다",
                color: "primary",
              },
              {
                icon: Calendar,
                title: "중복 근무 0%",
                description: "1분 단위 일정 충돌 감지로 이중 스케줄링을 완벽하게 차단합니다",
                color: "secondary",
              },
              {
                icon: Users,
                title: "스마트 매칭",
                description: "진료과, 지역, 시간대를 고려한 최적의 후보를 추천해 드립니다",
                color: "accent",
              },
            ].map((feature, index) => {
              const Icon = feature.icon
              return (
                <div
                  key={feature.title}
                  className="bg-card rounded-2xl p-6 border border-border shadow-e1 hover:shadow-e2 transition-shadow"
                >
                  <div
                    className={cn(
                      "flex h-12 w-12 items-center justify-center rounded-xl mb-4",
                      feature.color === "primary" && "bg-primary-100 text-primary",
                      feature.color === "secondary" && "bg-secondary-100 text-secondary",
                      feature.color === "accent" && "bg-cyan-100 text-cyan-600"
                    )}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-primary-50">
        <div className="container mx-auto max-w-3xl text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            지금 바로 시작하세요
          </h2>
          <p className="text-muted-foreground mb-8">
            간단한 가입 절차 후 바로 대진 매칭을 이용할 수 있습니다
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="hero" onClick={() => navigate("/doctor")}>
              의사로 가입하기
            </Button>
            <Button size="lg" variant="hero-outline" onClick={() => navigate("/hospital")}>
              병원으로 가입하기
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 bg-gray-900 text-gray-400">
        <div className="container mx-auto max-w-5xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-gray-500" />
              <span className="font-semibold text-gray-300">MedShift</span>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <a href="#" className="hover:text-gray-200 transition-colors">이용약관</a>
              <a href="#" className="hover:text-gray-200 transition-colors">개인정보처리방침</a>
              <a href="#" className="hover:text-gray-200 transition-colors">고객센터</a>
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-gray-800 text-center text-xs">
            <p>본 서비스는 인증된 회원만 이용 가능한 폐쇄형 플랫폼입니다.</p>
            <p className="mt-1">© 2024 MedShift. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Index
