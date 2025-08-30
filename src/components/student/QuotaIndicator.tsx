import type { StudentProfile } from "@/types/user";

interface QuotaIndicatorProps {
  serviceLevel: StudentProfile["serviceLevel"]; // 学生服务级别
  usedCount: StudentProfile["monthlyMeetingsUsed"]; // 已用次数
  monthlyLimit: number; // 月度上限（level1=2，level2=无限制但需审批，premium=无限制）
}

export function QuotaIndicator({
  serviceLevel,
  usedCount,
  monthlyLimit,
}: QuotaIndicatorProps) {
  // 服务级别文案映射
  const levelText = {
    level1: "一级学生（每月2次自动批准，额外需审批）",
    level2: "二级学生（所有会议需教师审批）",
    premium: "高级学生（所有会议自动批准，优先预约）",
  };

  const progress =
    serviceLevel === "level1" ? (usedCount / monthlyLimit) * 100 : 0;

  return (
    <div className="mb-4 p-3 bg-gray-50 rounded-md border border-gray-200">
      <h4 className="text-sm font-medium text-gray-700 mb-1">
        {levelText[serviceLevel]}
      </h4>
      <div className="flex items-center justify-between">
        <p className="text-sm">
          月度会议使用情况：{usedCount}/
          {monthlyLimit === Infinity ? "无上限" : monthlyLimit}
        </p>
        {/* 进度条 */}
        <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all"
            style={{ width: `${progress}%` }}
            aria-label={`使用进度：${Math.round(progress)}%`}
          ></div>
        </div>
      </div>
    </div>
  );
}
