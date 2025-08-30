"use client";
import { useEffect, useState } from "react";
import { format, isPast, isToday, isFuture } from "date-fns";
import {
  Calendar,
  Clock,
  CheckCircle,
  Clock8,
  XCircle,
  ChevronRight,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import Link from "next/link";
import { QuotaIndicator } from "@/components/student/QuotaIndicator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/Dialog";
import { mockAppointments } from "@/mocks/data";
import { StudentProfile } from "@/types/user";
import { useRouter } from "next/navigation";

// 类型定义
type AppointmentStatus = "pending" | "approved" | "rejected" | "expired";

interface Appointment {
  id: string;
  teacherId: string;
  teacherName: string;
  subject: string;
  scheduledTime: Date;
  durationMinutes: number;
  status: AppointmentStatus;
  notes?: string;
  rejectionReason?: string;
}

export default function StudentDashboard() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [upcomingAppointments, setUpcomingAppointments] = useState<
    Appointment[]
  >([]);
  const [pastAppointments, setPastAppointments] = useState<Appointment[]>([]);
  const [pendingAppointments, setPendingAppointments] = useState<Appointment[]>(
    []
  );

  // TODO: Replace with actual StudentProfile type
  // const student = user as {
  //   serviceLevel?: "level1" | "level2" | "premium";
  //   monthlyMeetingsUsed?: number;
  // };
  const student = user as StudentProfile;

  useEffect(() => {
    if (!user) {
      router.replace("/login");
    }
  }, [router, user]);

  useEffect(() => {
    // 模拟获取数据 - 实际项目中应从API获取
    const formattedAppointments = mockAppointments.map((apt) => ({
      ...apt,
      teacherName: "李老师", // 简化处理，实际应从教师数据获取
      scheduledTime: new Date(apt.scheduledTime),
    }));

    // 分类预约
    const upcoming = formattedAppointments
      .filter((apt) => isFuture(apt.scheduledTime) && apt.status === "approved")
      .sort((a, b) => a.scheduledTime.getTime() - b.scheduledTime.getTime());

    const past = formattedAppointments
      .filter((apt) => isPast(apt.scheduledTime) && apt.status === "approved")
      .sort((a, b) => b.scheduledTime.getTime() - a.scheduledTime.getTime());

    const pending = formattedAppointments
      .filter((apt) => apt.status === "pending")
      .sort((a, b) => a.scheduledTime.getTime() - b.scheduledTime.getTime());

    setUpcomingAppointments(upcoming);

    setPastAppointments(past);
    setPendingAppointments(pending);
  }, []);

  if (!user) {
    // Show loading or fallback UI while user is being hydrated
    return (
      <div className="flex items-center justify-center min-h-screen text-lg text-gray-500">
        正在加载...
      </div>
    );
  }

  // 状态图标映射
  const statusIcons = {
    pending: <Clock8 className="h-4 w-4 mr-1" />,
    approved: <CheckCircle className="h-4 w-4 mr-1" />,
    rejected: <XCircle className="h-4 w-4 mr-1" />,
    expired: <Clock className="h-4 w-4 mr-1" />,
  };

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">学生操作台</h1>
        <div className="flex gap-2">
          <Link
            href="/student/book"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          >
            新建会议预约
          </Link>
          <button
            onClick={() => setLogoutDialogOpen(true)}
            className="bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300 transition"
          >
            退出登录
          </button>
        </div>
      </div>

      {/* 退出登录确认对话框 */}
      <Dialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认退出登录</DialogTitle>
          </DialogHeader>
          <div className="py-4 text-gray-700">确定要退出登录吗？</div>
          <DialogFooter>
            <button
              className="bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300 transition"
              onClick={() => setLogoutDialogOpen(false)}
            >
              取消
            </button>
            <button
              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition"
              onClick={() => {
                setLogoutDialogOpen(false);
                logout();
              }}
            >
              确认退出
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 配额显示 */}
      <QuotaIndicator
        serviceLevel={student?.serviceLevel ?? "level1"}
        usedCount={student?.monthlyMeetingsUsed || 0}
        monthlyLimit={student?.serviceLevel === "level1" ? 2 : Infinity}
      />

      {/* 待处理预约提醒 */}
      {pendingAppointments.length > 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-6 rounded">
          <div className="flex items-center">
            <Clock8 className="h-5 w-5 text-yellow-500 mr-2" />
            <div>
              <h3 className="font-medium text-yellow-800">
                有 {pendingAppointments.length} 个预约待审批
              </h3>
              <p className="text-sm text-yellow-700">
                教师将在48小时内回复，请耐心等待
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 即将到来的会议 */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">即将到来的会议</h2>
          {upcomingAppointments.length > 3 && (
            <Link
              href="/student/appointments?type=upcoming"
              className="bg-gray-200 text-gray-800 px-2 py-1 rounded text-sm inline-flex items-center hover:bg-gray-300 transition"
            >
              查看全部 <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          )}
        </div>

        {upcomingAppointments.length === 0 ? (
          <div className="bg-gray-50 p-6 rounded-lg text-center border border-dashed">
            <Calendar className="h-10 w-10 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">暂无即将到来的会议</p>
            <Link
              href="/student/book"
              className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition inline-block"
            >
              立即预约
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingAppointments.slice(0, 3).map((appointment) => (
              <div
                key={appointment.id}
                className="bg-white p-4 rounded-lg shadow-sm border border-gray-100"
              >
                <div className="flex justify-between">
                  <div>
                    <p className="font-medium">{appointment.teacherName}</p>
                    <p className="text-sm text-gray-600">
                      {appointment.subject}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {isToday(appointment.scheduledTime) ? "今天 " : ""}
                      {format(appointment.scheduledTime, "MM月dd日 EEEE HH:mm")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs inline-flex items-center px-2 py-0.5 rounded {statusStyles[appointment.status]}">
                      {statusIcons[appointment.status]}
                      {appointment.status === "pending"
                        ? "待审批"
                        : appointment.status === "approved"
                        ? "已批准"
                        : appointment.status === "rejected"
                        ? "已拒绝"
                        : "已过期"}
                    </p>
                    {appointment.notes && (
                      <p className="text-xs text-gray-500 mt-2">有备注</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 最近的历史会议 */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">历史会议</h2>
          {pastAppointments.length > 3 && (
            <Link
              href="/student/appointments?type=past"
              className="bg-gray-200 text-gray-800 px-2 py-1 rounded text-sm inline-flex items-center hover:bg-gray-300 transition"
            >
              查看全部 <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          )}
        </div>

        {pastAppointments.length === 0 ? (
          <div className="bg-gray-50 p-6 rounded-lg text-center border border-dashed">
            <Calendar className="h-10 w-10 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">暂无历史会议记录</p>
          </div>
        ) : (
          <div className="space-y-3">
            {pastAppointments.slice(0, 3).map((appointment) => (
              <div
                key={appointment.id}
                className="bg-white p-4 rounded-lg shadow-sm border border-gray-100"
              >
                <div className="flex justify-between">
                  <div>
                    <p className="font-medium">{appointment.teacherName}</p>
                    <p className="text-sm text-gray-600">
                      {appointment.subject}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {format(appointment.scheduledTime, "MM月dd日 EEEE HH:mm")}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs inline-flex items-center px-2 py-0.5 rounded {statusStyles[appointment.status]}">
                      {statusIcons[appointment.status]}
                      {appointment.status === "pending"
                        ? "待审批"
                        : appointment.status === "approved"
                        ? "已完成"
                        : appointment.status === "rejected"
                        ? "已拒绝"
                        : "已过期"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
