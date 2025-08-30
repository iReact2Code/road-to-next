import { ReactNode } from "react";
import { Loader2 } from "lucide-react"; // Next.js 14自带lucide图标

type ButtonVariant = "primary" | "secondary" | "destructive";

interface ButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  isLoading?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  className?: string;
}

export function Button({
  children,
  variant = "primary",
  isLoading = false,
  onClick,
  disabled = false,
  type = "button",
  className,
}: ButtonProps) {
  // 样式映射（Tailwind）
  const variantStyles = {
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    secondary: "bg-gray-200 text-gray-800 hover:bg-gray-300",
    destructive: "bg-red-600 text-white hover:bg-red-700",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`px-4 py-2 rounded-md font-medium transition-colors ${
        variantStyles[variant]
      } ${isLoading ? "opacity-70 cursor-not-allowed" : ""} ${className ?? ""}`}
      aria-disabled={disabled || isLoading}
    >
      {isLoading && <Loader2 className="inline h-4 w-4 mr-2 animate-spin" />}
      {children}
    </button>
  );
}
