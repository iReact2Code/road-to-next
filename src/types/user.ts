// Centralized user-related types for the project

export type UserRole = "student" | "teacher" | "admin" | null;

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  serviceLevel: "level1" | "level2" | "premium";
  monthlyMeetingsUsed: number;
  enrolledSubjects: string[];
}

export interface TeacherProfile {
  id: string;
  name: string;
  email: string;
  subjects: string[];
  maxDailyMeetings: number;
}

export type User = (StudentProfile | TeacherProfile) & { role: UserRole };
