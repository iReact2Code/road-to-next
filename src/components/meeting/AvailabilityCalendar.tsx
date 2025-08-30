import { format, addDays } from "date-fns";
import { Button } from "../ui/Button";
import type { TeacherProfile } from "@/types/user";

// 类型定义：可用时间/已预约时间/阻塞时间
type TimeSlot = {
  start: Date;
  end: Date;
  type: "available" | "booked" | "blocked";
};

interface AvailabilityCalendarProps {
  teacherId: TeacherProfile["id"]; // 教师ID（用于匹配可用性）
  selectedDate: Date; // 当前选中日期
  onDateChange: (date: Date) => void; // 日期切换回调
  onSlotSelect: (slot: TimeSlot) => void; // 时间段选择回调
  timeSlots: TimeSlot[]; // 该教师的所有时间槽
}

export function AvailabilityCalendar({
  // teacherId is not used, so remove from destructuring
  selectedDate,
  onDateChange,
  onSlotSelect,
  timeSlots,
}: AvailabilityCalendarProps) {
  // 生成当前周的日期（周日为第一天）
  // Removed unused weekDays variable

  // 筛选当前日期的时间槽
  const currentDaySlots = timeSlots.filter(
    (slot) =>
      format(slot.start, "yyyy-MM-dd") === format(selectedDate, "yyyy-MM-dd")
  );

  return (
    <div className="w-full max-w-md mx-auto">
      {/* 日期切换栏 */}
      <div className="flex items-center justify-between mb-4">
        <Button
          variant="secondary"
          onClick={() => onDateChange(addDays(selectedDate, -1))}
        >
          前一天
        </Button>
        <h3 className="font-medium">
          {format(selectedDate, "yyyy年MM月dd日 EEEE")}
        </h3>
        <Button
          variant="secondary"
          onClick={() => onDateChange(addDays(selectedDate, 1))}
        >
          后一天
        </Button>
      </div>

      {/* 时间槽列表 */}
      <div className="space-y-2">
        {currentDaySlots.length === 0 ? (
          <p className="text-gray-500 text-center py-4">该日期无可用时间段</p>
        ) : (
          currentDaySlots.map((slot) => {
            // 样式映射：可用（绿）、已预约（蓝）、阻塞（红）
            const slotStyles = {
              available:
                "bg-green-100 text-green-800 hover:bg-green-200 cursor-pointer",
              booked: "bg-blue-100 text-blue-800 cursor-not-allowed",
              blocked: "bg-red-100 text-red-800 cursor-not-allowed",
            };

            return (
              <div
                key={`${slot.start.getTime()}-${slot.end.getTime()}`}
                className={`px-4 py-3 rounded-md ${slotStyles[slot.type]}`}
                onClick={() => slot.type === "available" && onSlotSelect(slot)}
                aria-label={
                  slot.type === "available"
                    ? `选择时间段：${format(slot.start, "HH:mm")}-${format(
                        slot.end,
                        "HH:mm"
                      )}`
                    : `${format(slot.start, "HH:mm")}-${format(
                        slot.end,
                        "HH:mm"
                      )}，不可预约`
                }
              >
                <div className="font-medium">
                  {format(slot.start, "HH:mm")} - {format(slot.end, "HH:mm")}
                </div>
                <div className="text-xs mt-1">
                  {slot.type === "booked" && "已被预约"}
                  {slot.type === "blocked" && "教师已阻塞（假期/会议）"}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
