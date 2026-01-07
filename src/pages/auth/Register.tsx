import React, { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Stethoscope, Building2, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

import { api } from "@/lib/api"

const Register = () => {
  const navigate = useNavigate()
  const [role, setRole] = useState<"doctor" | "hospital">("doctor")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const email = (document.getElementById("email") as HTMLInputElement).value
      const password = (document.getElementById("password") as HTMLInputElement).value

      const data = await api.post("/auth/register", { email, password, role })

      localStorage.removeItem("token") // Do not auto-login? Or auto-login?
      // MVP: Let's redirect to login page.
      toast.success("회원가입 되었습니다. 로그인해주세요.")
      navigate("/login")
      return

      // Force reload or redirect based on role

    } catch (error: any) {
      toast.error(error.message || "회원가입 실패")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="py-6 px-4">
        <div className="container mx-auto max-w-md">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary shadow-e1">
              <Stethoscope className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">MedShift</span>
          </button>
        </div>
      </header>

      {/* Login Form */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          <div className="bg-card rounded-2xl border border-border p-8 shadow-e2">
            <h1 className="text-2xl font-bold text-foreground text-center mb-2">
              회원가입
            </h1>
            <p className="text-muted-foreground text-center mb-8">
              새 계정을 만드세요
            </p>

            {/* Role Toggle */}
            <div className="flex p-1 bg-gray-100 rounded-lg mb-6">
              <button
                type="button"
                onClick={() => setRole("doctor")}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-medium transition-all",
                  role === "doctor"
                    ? "bg-background text-foreground shadow-e1"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Stethoscope className="h-4 w-4" />
                의사
              </button>
              <button
                type="button"
                onClick={() => setRole("hospital")}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-medium transition-all",
                  role === "hospital"
                    ? "bg-background text-foreground shadow-e1"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Building2 className="h-4 w-4" />
                병·의원
              </button>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">이메일</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="example@email.com"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">비밀번호</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">

              </div>

              <Button
                type="submit"
                variant="hero"
                size="lg"
                className="w-full"
                loading={isLoading}
              >
                회원가입
              </Button>
            </form>

            <div className="mt-6 text-center">
              <span className="text-sm text-muted-foreground">
                이미 계정이 있으신가요?{" "}
              </span>
              <a
                href="/login"
                className="text-sm text-primary font-medium hover:underline"
              >
                로그인
              </a>
            </div>
          </div>

          {/* Security Notice */}
          <p className="mt-6 text-center text-xs text-muted-foreground">
            본 서비스는 인증된 회원만 이용 가능한 폐쇄형 플랫폼입니다.
          </p>
        </div>
      </main>
    </div>
  )
}

export default Register
