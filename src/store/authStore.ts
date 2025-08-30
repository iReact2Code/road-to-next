import { create } from "zustand";
import type { User } from "@/types/user";

interface AuthState {
  user: User | null;
  token: string | null;
  isLoggedIn: boolean;
  // 登录（传入用户信息+token）
  login: (userData: User, token: string) => void;
  // 登出
  logout: () => void;
}

// 创建zustand存储（本地存储持久化）
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: typeof window !== "undefined" ? localStorage.getItem("token") : null,
  isLoggedIn:
    typeof window !== "undefined" ? !!localStorage.getItem("token") : false,

  login: (userData, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    document.cookie = `userRole=${userData.role}; path=/`;
    set({ user: userData, token, isLoggedIn: true });
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    set({ user: null, token: null, isLoggedIn: false });
  },
}));
