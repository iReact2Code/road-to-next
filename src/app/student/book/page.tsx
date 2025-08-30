"use client";
import { useState } from "react";
import type { StudentProfile } from "@/types/user";
type TimeSlot = {
  start: Date;
  end: Date;
  type: "available" | "booked" | "blocked";
};
import { format, startOfDay } from "date-fns";
import { useForm } from "react-hook-form";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/Button";
import { QuotaIndicator } from "@/components/student/QuotaIndicator";
import { AvailabilityCalendar } from "@/components/meeting/AvailabilityCalendar";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

// 预约表单类型
type BookingForm = {
  subject: string;
  teacherId: string;
  notes: string;
};

// 模拟教师列表（实际对接后端API）
const mockTeachers = [
  { id: "teacher-001", name: "李老师", subjects: ["数学"] },
  { id: "teacher-002", name: "王老师", subjects: ["英语"] },
];

// 模拟时间槽生成（根据教师ID和日期）
const generateMockTimeSlots = (teacherId: string, date: Date): TimeSlot[] => {
  // 教师1（数学）：周一至周五 9:00-17:00，每30分钟一个槽
  if (teacherId === "teacher-001") {
    const slots: TimeSlot[] = [];
    const startHour = 9;
    const endHour = 17;

    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const slotStart = new Date(date);
        slotStart.setHours(hour, minute, 0);
        const slotEnd = new Date(slotStart);
        slotEnd.setMinutes(slotEnd.getMinutes() + 30);

        // 模拟冲突：10:00-10:30已预约，14:00-15:00教师阻塞
        const isBooked = format(slotStart, "HH:mm") === "10:00";
        const isBlocked =
          format(slotStart, "HH:mm") === "14:00" ||
          format(slotStart, "HH:mm") === "14:30";

        slots.push({
          start: slotStart,
          end: slotEnd,
          type: isBooked ? "booked" : isBlocked ? "blocked" : "available",
        });
      }
    }
    return slots;
  }

  // 教师2（英语）：简化返回空（示例）
  return [];
};

export default function StudentBookingPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const student = user as StudentProfile; // 断言为学生类型（路由守卫已确保角色）
  const [selectedDate, setSelectedDate] = useState(startOfDay(new Date())); // 默认今天
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 表单初始化（默认选中学生已注册的第一个科目）
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BookingForm>({
    defaultValues: {
      subject: student?.enrolledSubjects[0] || "",
      teacherId: "",
      notes: "",
    },
  });
  const selectedSubject = watch("subject");
  const selectedTeacherId = watch("teacherId");

  // 筛选能教当前科目的教师
  const filteredTeachers = mockTeachers.filter((t) =>
    t.subjects.includes(selectedSubject)
  );

  // 生成当前教师的时间槽
  const timeSlots = selectedTeacherId
    ? generateMockTimeSlots(selectedTeacherId, selectedDate)
    : [];

  // 预约提交逻辑
  const onSubmit = async (data: BookingForm) => {
    if (!selectedSlot) {
      toast.error("请选择一个可用的时间段");
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. 判断是否需要审批（业务规则）
      const isLevel1 = student?.serviceLevel === "level1";
      const needApproval = isLevel1
        ? student?.monthlyMeetingsUsed >= 2
        : student?.serviceLevel === "level2";

      // 2. 模拟提交（实际对接后端API）
      const bookingData = {
        studentId: student?.id,
        teacherId: data.teacherId,
        subject: data.subject,
        scheduledTime: selectedSlot.start,
        durationMinutes: 30,
        notes: data.notes,
        needApproval,
        status: needApproval ? "pending" : "approved",
      };

      console.log("提交预约：", bookingData);
      toast.success(
        needApproval
          ? "预约已提交，等待教师审批（48小时内回复）"
          : "预约成功，已自动批准！"
      );

      // 3. 提交成功后重置
      setSelectedSlot(null);
      setValue("notes", "");
      router.push("/student/dashboard");
    } catch {
      toast.error("预约失败，请重试");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">新建会议预约</h1>

      {/* 配额显示 */}
      <QuotaIndicator
        serviceLevel={student?.serviceLevel}
        usedCount={student?.monthlyMeetingsUsed}
        monthlyLimit={student?.serviceLevel === "level1" ? 2 : Infinity}
      />

      {/* 预约表单 */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6 max-w-2xl mx-auto"
      >
        {/* 科目选择 */}
        <div>
          <label htmlFor="subject" className="block text-sm font-medium mb-1">
            预约科目（仅显示您已注册的科目）
          </label>
          <select
            id="subject"
            {...register("subject", { required: "请选择科目" })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            aria-required="true"
          >
            {student?.enrolledSubjects.map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </select>
          {errors.subject && (
            <span className="text-red-500 text-xs">
              {errors.subject.message}
            </span>
          )}
        </div>

        {/* 教师选择（根据科目筛选） */}
        <div>
          <label htmlFor="teacherId" className="block text-sm font-medium mb-1">
            选择教师（仅显示教授该科目的教师）
          </label>
          {filteredTeachers.length === 0 ? (
            <p className="text-gray-500 py-2">暂无可选教师</p>
          ) : (
            <select
              id="teacherId"
              {...register("teacherId", { required: "请选择教师" })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              aria-required="true"
            >
              <option value="">-- 请选择教师 --</option>
              {filteredTeachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.name}（{teacher.subjects.join("、")}）
                </option>
              ))}
            </select>
          )}
          {errors.teacherId && (
            <span className="text-red-500 text-xs">
              {errors.teacherId.message}
            </span>
          )}
        </div>

        {/* 时间段选择（日历） */}
        <div>
          <h3 className="text-sm font-medium mb-2">选择时间段</h3>
          {selectedTeacherId ? (
            <AvailabilityCalendar
              teacherId={selectedTeacherId}
              selectedDate={selectedDate}
              onDateChange={setSelectedDate}
              onSlotSelect={setSelectedSlot}
              timeSlots={timeSlots}
            />
          ) : (
            <p className="text-gray-500 py-4 border border-dashed rounded-md text-center">
              请先选择教师
            </p>
          )}

          {/* 已选时间段提示 */}
          {selectedSlot && (
            <div className="mt-3 p-2 bg-blue-50 rounded-md border border-blue-200">
              <p className="text-sm font-medium">
                已选时间段：{format(selectedSlot.start, "yyyy-MM-dd HH:mm")} -{" "}
                {format(selectedSlot.end, "HH:mm")}
              </p>
            </div>
          )}
        </div>

        {/* 备注 */}
        <div>
          <label htmlFor="notes" className="block text-sm font-medium mb-1">
            预约备注（可选）
          </label>
          <textarea
            id="notes"
            {...register("notes")}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            placeholder="请输入需要和教师沟通的内容..."
          ></textarea>
        </div>

        {/* 提交按钮 */}
        <Button
          type="submit"
          isLoading={isSubmitting}
          disabled={!selectedSlot || isSubmitting}
        >
          提交预约
        </Button>
      </form>
    </div>
  );
}
