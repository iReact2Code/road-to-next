// 学生模拟数据
export const mockStudents = [
  {
    id: "student-001",
    name: "张三",
    email: "student1@test.com",
    role: "student" as const,
    serviceLevel: "level1" as const,
    monthlyMeetingsUsed: 1,
    enrolledSubjects: ["数学", "英语"],
  },
  {
    id: "student-002",
    name: "李四",
    email: "student2@test.com",
    role: "student" as const,
    serviceLevel: "level2" as const,
    monthlyMeetingsUsed: 3,
    enrolledSubjects: ["英语"],
  },
];

// 教师模拟数据
export const mockTeachers = [
  {
    id: "teacher-001",
    name: "李老师",
    email: "teacher1@test.com",
    role: "teacher" as const,
    subjects: ["数学"],
    maxDailyMeetings: 6,
    bufferMinutes: 15,
    workingHours: {
      monday: { start: "09:00", end: "17:00" },
      tuesday: { start: "09:00", end: "17:00" },
      wednesday: { start: "09:00", end: "17:00" },
      thursday: { start: "09:00", end: "17:00" },
      friday: { start: "09:00", end: "17:00" },
      saturday: { start: "09:00", end: "12:00" },
      sunday: { start: "", end: "" }, // 周日休息
    },
  },
];

// 预约模拟数据
export const mockAppointments = [
  {
    id: "booking-001",
    studentId: "student-001",
    teacherId: "teacher-001",
    subject: "数学",
    scheduledTime: new Date("2024-09-10T10:00:00"),
    durationMinutes: 30,
    status: "approved" as const,
    approvalRequired: false,
    notes: "请教微积分题目",
  },
  {
    id: "booking-002",
    studentId: "student-001",
    teacherId: "teacher-001",
    subject: "数学",
    scheduledTime: new Date("2024-09-11T14:30:00"),
    durationMinutes: 30,
    status: "pending" as const,
    approvalRequired: true,
    notes: "请教线性代数",
  },
];
