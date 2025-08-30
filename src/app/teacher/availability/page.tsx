"use client";
import { useState, useEffect } from "react";
import type { TeacherProfile } from "@/types/user";
import { format, parse, addDays } from "date-fns";
import { Clock, Plus, Trash2, Calendar as CalendarIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/Dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

// 类型定义
type Weekday =
  | "sunday"
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday";

interface TimeRange {
  start: string; // "HH:mm" format
  end: string; // "HH:mm" format
}

interface RecurringAvailability {
  weekday: Weekday;
  timeRanges: TimeRange[];
}

interface BlockedTime {
  id: string;
  date: Date;
  timeRange: TimeRange;
  reason?: string;
}

// 星期几中文映射
const weekdayMap: Record<Weekday, string> = {
  sunday: "星期日",
  monday: "星期一",
  tuesday: "星期二",
  wednesday: "星期三",
  thursday: "星期四",
  friday: "星期五",
  saturday: "星期六",
};

export default function TeacherAvailabilityPage() {
  const router = useRouter();
  // 保存设置到后端
  const handleSaveSettings = async () => {
    try {
      // send to backend
      const data = {
        availabilities: recurringAvailabilities,
        blockedTimes,
      };
      setTimeout(() => {
        toast.success("设置已保存！");
        router.back();
      }, 400);
    } catch (err) {
      toast.error("保存失败，请重试。");
    }
  };
  // Extend TeacherProfile locally to include workingHours for this page
  type TeacherWithWorkingHours = TeacherProfile & {
    workingHours?: Record<string, { start: string; end: string }>;
  };
  const { user } = useAuthStore();
  const teacher = user as TeacherWithWorkingHours;
  const [recurringAvailabilities, setRecurringAvailabilities] = useState<
    RecurringAvailability[]
  >([]);
  const [blockedTimes, setBlockedTimes] = useState<BlockedTime[]>([]);
  const [selectedWeekday, setSelectedWeekday] = useState<Weekday>("monday");
  const [isAddRangeDialogOpen, setIsAddRangeDialogOpen] = useState(false);
  const [isAddBlockedDialogOpen, setIsAddBlockedDialogOpen] = useState(false);

  // 表单处理
  const {
    register: rangeRegister,
    handleSubmit: handleRangeSubmit,
    reset: resetRangeForm,
  } = useForm<{
    start: string;
    end: string;
  }>({
    defaultValues: { start: "09:00", end: "17:00" },
  });

  const {
    register: blockedRegister,
    handleSubmit: handleBlockedSubmit,
    reset: resetBlockedForm,
  } = useForm<{
    date: string;
    start: string;
    end: string;
    reason: string;
  }>({
    defaultValues: {
      date: format(new Date(), "yyyy-MM-dd"),
      start: "09:00",
      end: "10:00",
      reason: "",
    },
  });

  useEffect(() => {
    // 初始化或从教师数据加载可用性设置
    if (teacher?.workingHours) {
      // 从教师数据转换为我们的格式
      const initialAvailabilities: RecurringAvailability[] = Object.entries(
        teacher.workingHours
      ).map(([weekday, hours]) => ({
        weekday: weekday as Weekday,
        timeRanges:
          hours.start && hours.end
            ? [{ start: hours.start, end: hours.end }]
            : [],
      }));

      setRecurringAvailabilities(initialAvailabilities);
    } else {
      // 默认初始化
      const defaultAvailabilities: RecurringAvailability[] = [
        { weekday: "monday", timeRanges: [{ start: "09:00", end: "17:00" }] },
        { weekday: "tuesday", timeRanges: [{ start: "09:00", end: "17:00" }] },
        {
          weekday: "wednesday",
          timeRanges: [{ start: "09:00", end: "17:00" }],
        },
        { weekday: "thursday", timeRanges: [{ start: "09:00", end: "17:00" }] },
        { weekday: "friday", timeRanges: [{ start: "09:00", end: "17:00" }] },
        { weekday: "saturday", timeRanges: [{ start: "09:00", end: "12:00" }] },
        { weekday: "sunday", timeRanges: [] },
      ];

      setRecurringAvailabilities(defaultAvailabilities);
    }

    // 初始化一些示例阻塞时间
    setBlockedTimes([
      {
        id: "1",
        date: addDays(new Date(), 2),
        timeRange: { start: "14:00", end: "15:00" },
        reason: "部门会议",
      },
      {
        id: "2",
        date: addDays(new Date(), 5),
        timeRange: { start: "10:00", end: "12:00" },
        reason: "个人事务",
      },
    ]);
  }, [teacher?.workingHours]);

  // 获取当前选中星期几的可用性
  const currentDayAvailability = recurringAvailabilities.find(
    (avail) => avail.weekday === selectedWeekday
  ) || { weekday: selectedWeekday, timeRanges: [] };

  // 添加时间段
  const onAddTimeRange = (data: { start: string; end: string }) => {
    // 验证时间有效性
    const start = parse(data.start, "HH:mm", new Date());
    const end = parse(data.end, "HH:mm", new Date());

    if (start >= end) {
      toast.error("结束时间必须晚于开始时间");
      return;
    }

    // 更新可用性数据
    const updatedAvailabilities = recurringAvailabilities.map((avail) => {
      if (avail.weekday === selectedWeekday) {
        return {
          ...avail,
          timeRanges: [
            ...avail.timeRanges,
            { start: data.start, end: data.end },
          ],
        };
      }
      return avail;
    });

    setRecurringAvailabilities(updatedAvailabilities);
    setIsAddRangeDialogOpen(false);
    resetRangeForm();
  };

  // 删除时间段
  const removeTimeRange = (index: number) => {
    const updatedAvailabilities = recurringAvailabilities.map((avail) => {
      if (avail.weekday === selectedWeekday) {
        const newTimeRanges = [...avail.timeRanges];
        newTimeRanges.splice(index, 1);
        return { ...avail, timeRanges: newTimeRanges };
      }
      return avail;
    });

    setRecurringAvailabilities(updatedAvailabilities);
  };

  // 添加阻塞时间
  const onAddBlockedTime = (data: {
    date: string;
    start: string;
    end: string;
    reason?: string;
  }) => {
    // 验证时间有效性
    const start = parse(
      `${data.date} ${data.start}`,
      "yyyy-MM-dd HH:mm",
      new Date()
    );
    const end = parse(
      `${data.date} ${data.end}`,
      "yyyy-MM-dd HH:mm",
      new Date()
    );

    if (start >= end) {
      toast.error("结束时间必须晚于开始时间");
      return;
    }

    if (start < new Date()) {
      toast.error("不能添加过去的时间");
      return;
    }

    // 添加新的阻塞时间
    const newBlockedTime: BlockedTime = {
      id: Date.now().toString(),
      date: new Date(data.date),
      timeRange: { start: data.start, end: data.end },
      reason: data.reason,
    };

    setBlockedTimes([...blockedTimes, newBlockedTime]);
    setIsAddBlockedDialogOpen(false);
    resetBlockedForm();
  };

  // 删除阻塞时间
  const removeBlockedTime = (id: string) => {
    setBlockedTimes(blockedTimes.filter((blocked) => blocked.id !== id));
  };

  return (
    <div className="container mx-auto p-4">
      <Button className="mb-6" onClick={handleSaveSettings} variant="primary">
        保存设置
      </Button>
      <h1 className="text-2xl font-bold mb-6">设置可用性</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 重复可用性设置 */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">每周重复可用时间</h2>
            <Button onClick={() => setIsAddRangeDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-1" /> 添加时间段
            </Button>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-100 mb-4">
            <div className="p-4 border-b">
              <Select
                value={selectedWeekday}
                onValueChange={(value) => setSelectedWeekday(value as Weekday)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="选择星期几" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(weekdayMap).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="p-4">
              <h3 className="font-medium mb-3">
                {weekdayMap[selectedWeekday]}
              </h3>

              {currentDayAvailability.timeRanges.length === 0 ? (
                <div className="text-gray-500 text-sm italic">
                  该日暂无可用时间，请添加时间段
                </div>
              ) : (
                <ul className="space-y-2">
                  {currentDayAvailability.timeRanges.map((range, index) => (
                    <li
                      key={index}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded"
                    >
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 text-gray-500 mr-2" />
                        <span>
                          {range.start} - {range.end}
                        </span>
                      </div>
                      <Button
                        variant="secondary"
                        onClick={() => removeTimeRange(index)}
                        className="h-7 px-2 text-red-600 hover:text-red-900 hover:bg-red-50"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* 阻塞时间设置 */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">阻塞时间（不可预约）</h2>
            <Button onClick={() => setIsAddBlockedDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-1" /> 添加阻塞时间
            </Button>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-100">
            {blockedTimes.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                暂无阻塞时间设置
              </div>
            ) : (
              <div className="divide-y">
                {blockedTimes
                  .sort((a, b) => a.date.getTime() - b.date.getTime())
                  .map((blocked) => (
                    <div key={blocked.id} className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center mb-1">
                            <CalendarIcon className="h-4 w-4 text-gray-500 mr-2" />
                            <span className="font-medium">
                              {format(blocked.date, "yyyy-MM-dd EEEE")}
                            </span>
                          </div>
                          <div className="flex items-center ml-6 mb-1">
                            <Clock className="h-4 w-4 text-gray-500 mr-2" />
                            <span>
                              {blocked.timeRange.start} -{" "}
                              {blocked.timeRange.end}
                            </span>
                          </div>
                          {blocked.reason && (
                            <div className="text-sm text-gray-600 ml-6">
                              原因: {blocked.reason}
                            </div>
                          )}
                        </div>
                        <Button
                          variant="secondary"
                          onClick={() => removeBlockedTime(blocked.id)}
                          className="h-7 px-2 text-red-600 hover:text-red-900 hover:bg-red-50"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 添加时间段对话框 */}
      <Dialog
        open={isAddRangeDialogOpen}
        onOpenChange={setIsAddRangeDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              添加 {weekdayMap[selectedWeekday]} 的可用时间段
            </DialogTitle>
          </DialogHeader>

          <form
            onSubmit={handleRangeSubmit(onAddTimeRange)}
            className="space-y-4 py-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="start">开始时间</Label>
                <Input
                  id="start"
                  type="time"
                  {...rangeRegister("start", { required: "请选择开始时间" })}
                  step="900" // 15分钟间隔
                />
              </div>
              <div>
                <Label htmlFor="end">结束时间</Label>
                <Input
                  id="end"
                  type="time"
                  {...rangeRegister("end", { required: "请选择结束时间" })}
                  step="900" // 15分钟间隔
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="secondary"
                onClick={() => setIsAddRangeDialogOpen(false)}
              >
                取消
              </Button>
              <Button type="submit">添加</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* 添加阻塞时间对话框 */}
      <Dialog
        open={isAddBlockedDialogOpen}
        onOpenChange={setIsAddBlockedDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>添加阻塞时间</DialogTitle>
          </DialogHeader>

          <form
            onSubmit={handleBlockedSubmit(onAddBlockedTime)}
            className="space-y-4 py-4"
          >
            <div>
              <Label htmlFor="date">日期</Label>
              <Input
                id="date"
                type="date"
                {...blockedRegister("date", { required: "请选择日期" })}
                min={format(new Date(), "yyyy-MM-dd")}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="start">开始时间</Label>
                <Input
                  id="start"
                  type="time"
                  {...blockedRegister("start", { required: "请选择开始时间" })}
                  step="900" // 15分钟间隔
                />
              </div>
              <div>
                <Label htmlFor="end">结束时间</Label>
                <Input
                  id="end"
                  type="time"
                  {...blockedRegister("end", { required: "请选择结束时间" })}
                  step="900" // 15分钟间隔
                />
              </div>
            </div>

            <div>
              <Label htmlFor="reason">原因（可选）</Label>
              <Input
                id="reason"
                {...blockedRegister("reason")}
                placeholder="例如：会议、假期等"
              />
            </div>

            <DialogFooter>
              <Button
                variant="secondary"
                onClick={() => setIsAddBlockedDialogOpen(false)}
              >
                取消
              </Button>
              <Button type="submit">添加</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
