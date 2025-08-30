"use client";
import { useEffect, useState } from "react";
import { format, isSameDay } from "date-fns";
import {
  Calendar,
  Clock,
  Bell,
  CheckCircle,
  Clock8,
  XCircle,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { mockAppointments } from "@/mocks/data";
import { TeacherProfile } from "@/types/user";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/Dialog";

// 类型定义
type AppointmentStatus = "pending" | "approved" | "rejected" | "expired";

interface Appointment {
  id: string;
  studentId: string;
  studentName: string;
  subject: string;
  scheduledTime: Date;
  durationMinutes: number;
  status: AppointmentStatus;
  notes?: string;
}

export default function TeacherDashboard() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const teacher = user as TeacherProfile; // 实际项目中应使用正确的TeacherProfile类型
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<Appointment[]>([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState<
    Appointment[]
  >([]);

  useEffect(() => {
    if (!user) {
      router.replace("/login");
    }
  }, [router, user]);

  useEffect(() => {
    // 模拟获取数据 - 实际项目中应从API获取
    const formattedAppointments = mockAppointments.map((apt) => ({
      ...apt,
      studentName: apt.studentId === "student-001" ? "张三" : "李四",
      scheduledTime: new Date(apt.scheduledTime),
    }));

    // 筛选今日会议
    const today = new Date();
    const todayApts = formattedAppointments
      .filter(
        (apt) =>
          isSameDay(new Date(apt.scheduledTime), today) &&
          apt.status === "approved"
      )
      .sort((a, b) => a.scheduledTime.getTime() - b.scheduledTime.getTime());

    // 筛选待审批请求
    const pendingApts = formattedAppointments
      .filter((apt) => apt.status === "pending")
      .sort((a, b) => a.scheduledTime.getTime() - b.scheduledTime.getTime());

    // 筛选即将到来的会议（未来7天）
    const upcomingApts = formattedAppointments
      .filter(
        (apt) =>
          new Date(apt.scheduledTime) > today &&
          new Date(apt.scheduledTime).getTime() <
            today.getTime() + 7 * 24 * 60 * 60 * 1000 &&
          apt.status === "approved"
      )
      .sort((a, b) => a.scheduledTime.getTime() - b.scheduledTime.getTime());

    setTodayAppointments(todayApts);
    setPendingApprovals(pendingApts);
    setUpcomingAppointments(upcomingApts);
  }, []);

  // 状态标签样式映射
  // const statusStyles = {
  //   pending: "bg-yellow-100 text-yellow-800",
  //   approved: "bg-green-100 text-green-800",
  //   rejected: "bg-red-100 text-red-800",
  //   expired: "bg-gray-100 text-gray-800",
  // };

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
        <h1 className="text-2xl font-bold">教师操作台</h1>
        <div className="flex space-x-2">
          <Link href="/teacher/availability">
            <Button variant="secondary">设置可用性</Button>
          </Link>
          <Link href="/teacher/approvals">
            <Button>处理审批</Button>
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
                try {
                  logout();
                  toast.success("已成功退出登录");
                  router.replace("/login");
                } catch (err) {
                  toast.error("退出登录失败，请重试。");
                }
              }}
            >
              确认退出
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 教师信息卡片 */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold">
              {teacher?.name || "教师名称"}
            </h2>
            <p className="text-gray-600">
              教授科目: {teacher?.subjects?.join("、") || "未设置"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">今日最多可预约</p>
            <p className="text-2xl font-bold">
              {teacher?.maxDailyMeetings || 6} 场会议
            </p>
            <p className="text-sm text-green-600">
              今日已用: {todayAppointments.length}/
              {teacher?.maxDailyMeetings || 6}
            </p>
          </div>
        </div>
      </div>

      {/* 待审批提醒 */}
      {pendingApprovals.length > 0 && (
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6 rounded">
          <div className="flex items-center">
            <Bell className="h-5 w-5 text-blue-500 mr-2" />
            <div>
              <h3 className="font-medium text-blue-800">
                有 {pendingApprovals.length} 个待审批请求
              </h3>
              <p className="text-sm text-blue-700">
                请及时处理，48小时未处理将自动过期
              </p>
            </div>
            <Link href="/teacher/approvals" className="ml-auto">
              <Button>查看全部</Button>
            </Link>
          </div>
        </div>
      )}

      {/* 今日会议 */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">今日会议</h2>
          <span className="text-sm text-gray-500">
            {format(new Date(), "yyyy年MM月dd日 EEEE")}
          </span>
        </div>

        {todayAppointments.length === 0 ? (
          <div className="bg-gray-50 p-6 rounded-lg text-center border border-dashed">
            <Calendar className="h-10 w-10 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">今日暂无已批准的会议</p>
          </div>
        ) : (
          <div className="space-y-3">
            {todayAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="bg-white p-4 rounded-lg shadow-sm border border-gray-100"
              >
                <div className="flex justify-between">
                  <div>
                    <p className="font-medium">{appointment.studentName}</p>
                    <p className="text-sm text-gray-600">
                      {appointment.subject}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">
                      {format(appointment.scheduledTime, "HH:mm")}
                    </p>
                    <p className="text-xs inline-flex items-center px-2 py-0.5 rounded mt-1">
                      {statusIcons[appointment.status]}
                      {appointment.status === "pending"
                        ? "待审批"
                        : appointment.status === "approved"
                        ? "已批准"
                        : appointment.status === "rejected"
                        ? "已拒绝"
                        : "已过期"}
                    </p>
                  </div>
                </div>
                {appointment.notes && (
                  <div className="mt-2 text-sm text-gray-600 italic">
                    备注: {appointment.notes}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 即将到来的会议 */}
      <div>
        <h2 className="text-xl font-semibold mb-4">即将到来的会议</h2>

        {upcomingAppointments.length === 0 ? (
          <div className="bg-gray-50 p-6 rounded-lg text-center border border-dashed">
            <Calendar className="h-10 w-10 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">未来7天内暂无已批准的会议</p>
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
                    <p className="font-medium">{appointment.studentName}</p>
                    <p className="text-sm text-gray-600">
                      {appointment.subject}
                    </p>
                    <p className="text-sm text-gray-500">
                      {format(appointment.scheduledTime, "MM月dd日 EEEE HH:mm")}
                    </p>
                  </div>
                  <div className="flex items-center">
                    <p className="text-xs inline-flex items-center px-2 py-0.5 rounded">
                      {statusIcons[appointment.status]}
                      {appointment.status === "pending"
                        ? "待审批"
                        : appointment.status === "approved"
                        ? "已批准"
                        : appointment.status === "rejected"
                        ? "已拒绝"
                        : "已过期"}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {upcomingAppointments.length > 3 && (
              <div className="text-center mt-4">
                <Link href="/teacher/schedule">
                  <Button variant="secondary">查看全部日程</Button>
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
