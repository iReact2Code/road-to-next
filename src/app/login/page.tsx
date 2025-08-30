"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/store/authStore";
import type { User } from "@/types/user";
import toast from "react-hot-toast";

// 登录表单类型
type LoginForm = {
  email: string;
  password: string;
  role: "student" | "teacher";
};

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuthStore();

  // 表单初始化
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>({
    defaultValues: { role: "student", email: "", password: "" },
  });
  const selectedRole = watch("role");

  // 模拟登录逻辑（实际对接后端API）
  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      // 模拟后端返回的用户数据（根据角色生成）
      const mockUser: User =
        selectedRole === "student"
          ? {
              id: "student-001",
              name: "张三",
              email: data.email,
              role: "student",
              serviceLevel: "level1",
              monthlyMeetingsUsed: 1,
              enrolledSubjects: ["数学", "英语"],
            }
          : {
              id: "teacher-001",
              name: "李老师",
              email: data.email,
              role: "teacher",
              subjects: ["数学"],
              maxDailyMeetings: 6,
            };

      login(mockUser, "mock-jwt-token-123");
      router.push(
        selectedRole === "student" ? "/student/dashboard" : "/teacher/dashboard"
      );
    } catch {
      toast.error("登录失败，请检查账号密码");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold text-center mb-6">
          教育会议调度系统
        </h1>

        {/* 角色切换 */}
        <div className="flex mb-6">
          <button
            className={`flex-1 py-2 rounded-l-md ${
              selectedRole === "student"
                ? "bg-blue-600 text-white"
                : "bg-gray-200"
            }`}
            onClick={() => setValue("role", "student")}
          >
            学生登录
          </button>
          <button
            className={`flex-1 py-2 rounded-r-md ${
              selectedRole === "teacher"
                ? "bg-blue-600 text-white"
                : "bg-gray-200"
            }`}
            onClick={() => setValue("role", "teacher")}
          >
            教师登录
          </button>
        </div>

        {/* 登录表单 */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1">
              邮箱
            </label>
            <input
              id="email"
              type="email"
              {...register("email", { required: "邮箱不能为空" })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              aria-required="true"
            />
            {errors.email && (
              <span className="text-red-500">{errors.email.message}</span>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium mb-1"
            >
              密码
            </label>
            <input
              id="password"
              type="password"
              {...register("password", { required: "密码不能为空" })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              aria-required="true"
            />
          </div>

          <Button type="submit" isLoading={isLoading}>
            登录
          </Button>
        </form>

        {/* 测试账号提示 */}
        <div className="mt-6 text-xs text-gray-500 text-center">
          <p>测试账号：</p>
          <p>学生：student1@test.com / 123456（level1，已用1次）</p>
          <p>教师：teacher1@test.com / 123456（教数学）</p>
        </div>
      </div>
    </div>
  );
}
