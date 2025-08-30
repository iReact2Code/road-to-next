import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ShieldAlert } from "lucide-react";

export default function ForbiddenPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-50">
      <div className="text-center max-w-md">
        <div className="bg-red-100 p-4 rounded-full inline-flex items-center justify-center mb-6">
          <ShieldAlert className="h-12 w-12 text-red-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">无权访问</h1>
        <p className="text-gray-600 mb-4">抱歉，您没有权限访问此页面。</p>
        <ul className="text-gray-500 text-sm mb-8 list-disc list-inside text-left mx-auto max-w-xs">
          <li>请检查您的登录状态，确保已正确登录。</li>
          <li>如需访问更多功能，请联系管理员申请权限。</li>
        </ul>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild>
            <Link href="/login">返回</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
