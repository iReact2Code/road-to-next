"use client";
import { useState, useEffect } from "react";
import { format, addHours, isWithinInterval } from "date-fns";
import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { mockAppointments } from "@/mocks/data";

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
  approvalRequired: boolean;
}

export default function TeacherApprovalsPage() {
  // Use centralized TeacherProfile type
  // const teacher = user as TeacherProfile; // Uncomment and use if needed
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [action, setAction] = useState<"approve" | "reject" | null>(null);

  // 拒绝原因表单
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<{ reason: string }>({
    defaultValues: { reason: "" },
    mode: "onSubmit",
  });

  useEffect(() => {
    // 模拟获取数据 - 实际项目中应从API获取
    const formattedAppointments = mockAppointments.map((apt) => ({
      ...apt,
      studentName: apt.studentId === "student-001" ? "张三" : "李四",
      scheduledTime: new Date(apt.scheduledTime),
    }));

    // 筛选需要审批的预约
    const pendingApts = formattedAppointments
      .filter((apt) => apt.status === "pending" && apt.approvalRequired)
      .sort((a, b) => a.scheduledTime.getTime() - b.scheduledTime.getTime());

    setAppointments(pendingApts);
  }, []);

  // 处理审批动作
  const handleApprovalAction = (formData?: { reason: string }) => {
    if (!selectedAppointment || !action) return;

    setIsProcessing(true);

    // 模拟API请求延迟
    setTimeout(() => {
      const updatedAppointments = appointments.map((apt) => {
        if (apt.id === selectedAppointment.id) {
          return {
            ...apt,
            status:
              action === "approve"
                ? ("approved" as AppointmentStatus)
                : ("rejected" as AppointmentStatus),
            rejectionReason: action === "reject" ? formData?.reason : undefined,
          };
        }
        return apt;
      });

      setAppointments(updatedAppointments as Appointment[]);
      setIsDialogOpen(false);
      setSelectedAppointment(null);
      setAction(null);
      reset();
      setIsProcessing(false);
    }, 800);
  };

  // 打开审批对话框
  const openDialog = (
    appointment: Appointment,
    actionType: "approve" | "reject"
  ) => {
    setSelectedAppointment(appointment);
    setAction(actionType);
    setIsDialogOpen(true);
    reset({ reason: "" });
  };

  // 计算审批剩余时间
  const getExpirationTime = (appointment: Appointment) => {
    const submissionTime = new Date(
      appointment.scheduledTime.getTime() - 24 * 60 * 60 * 1000
    ); // 假设提前24小时提交
    const expirationTime = addHours(submissionTime, 48); // 48小时后过期
    const now = new Date();

    if (isWithinInterval(now, { start: submissionTime, end: expirationTime })) {
      const hoursLeft = Math.ceil(
        (expirationTime.getTime() - now.getTime()) / (60 * 60 * 1000)
      );
      return `${hoursLeft}小时内`;
    }

    return "已过期";
  };

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">会议审批</h1>
        <p className="text-sm text-gray-500">
          待审批: {appointments.length} 个请求
        </p>
      </div>

      {appointments.length === 0 ? (
        <div className="bg-gray-50 p-8 rounded-lg text-center border border-dashed">
          <p className="text-gray-500 mb-4">当前没有需要审批的会议请求</p>
          <Button
            variant="secondary"
            onClick={() => (window.location.href = "/teacher/dashboard")}
          >
            返回操作台
          </Button>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  学生
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  科目
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  预约时间
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  备注
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  剩余审批时间
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {appointments.map((appointment) => (
                <tr key={appointment.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {appointment.studentName}
                    </div>
                    <div className="text-xs text-gray-500">
                      {appointment.studentId}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {appointment.subject}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {format(appointment.scheduledTime, "yyyy-MM-dd HH:mm")}
                    </div>
                    <div className="text-xs text-gray-500">
                      {appointment.durationMinutes} 分钟
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div
                      className="text-sm text-gray-900 max-w-xs truncate"
                      title={appointment.notes}
                    >
                      {appointment.notes || "无"}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                      {getExpirationTime(appointment)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => openDialog(appointment, "approve")}
                      className="text-green-600 hover:text-green-900 mr-4"
                    >
                      批准
                    </button>
                    <button
                      onClick={() => openDialog(appointment, "reject")}
                      className="text-red-600 hover:text-red-900"
                    >
                      拒绝
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 审批对话框 */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {action === "approve" ? "批准会议预约" : "拒绝会议预约"}
            </DialogTitle>
          </DialogHeader>
          {selectedAppointment && (
            <div className="py-4">
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-medium">学生:</span>{" "}
                  {selectedAppointment.studentName}
                </p>
                <p>
                  <span className="font-medium">科目:</span>{" "}
                  {selectedAppointment.subject}
                </p>
                <p>
                  <span className="font-medium">预约时间:</span>{" "}
                  {format(
                    selectedAppointment.scheduledTime,
                    "yyyy-MM-dd HH:mm"
                  )}{" "}
                  ({selectedAppointment.durationMinutes} 分钟)
                </p>
                {selectedAppointment.notes && (
                  <p>
                    <span className="font-medium">备注:</span>{" "}
                    {selectedAppointment.notes}
                  </p>
                )}
                {action === "reject" && (
                  <form
                    onSubmit={handleSubmit(handleApprovalAction)}
                    className="mt-4"
                  >
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      拒绝原因 (必填)
                    </label>
                    <Textarea
                      {...register("reason", { required: "请输入拒绝原因" })}
                      placeholder="请说明拒绝此预约的原因..."
                      rows={3}
                      className="w-full"
                    />
                    {errors?.reason && (
                      <span className="text-red-500 text-xs">
                        {errors.reason.message}
                      </span>
                    )}
                    <DialogFooter className="mt-4">
                      <Button
                        variant="secondary"
                        type="button"
                        onClick={() => {
                          setIsDialogOpen(false);
                          setAction(null);
                        }}
                      >
                        取消
                      </Button>
                      <Button type="submit" isLoading={isProcessing}>
                        {isProcessing ? "处理中..." : "确认拒绝"}
                      </Button>
                    </DialogFooter>
                  </form>
                )}
                {action === "approve" && (
                  <DialogFooter className="mt-4">
                    <Button
                      variant="secondary"
                      type="button"
                      onClick={() => {
                        setIsDialogOpen(false);
                        setAction(null);
                      }}
                    >
                      取消
                    </Button>
                    <Button
                      onClick={handleApprovalAction}
                      isLoading={isProcessing}
                    >
                      {isProcessing ? "处理中..." : "确认批准"}
                    </Button>
                  </DialogFooter>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
