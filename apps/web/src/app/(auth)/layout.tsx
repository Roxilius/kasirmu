import { redirect } from "next/navigation";
import { getSessionUser } from "@/features/auth/api/session";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (user) {
    redirect(user.role === "SUPER_ADMIN" ? "/admin" : "/owner/dashboard");
  }

  return (
    <div className="grid min-h-screen w-full place-items-center bg-gray-50 px-4">
      <div className="w-full max-w-xl rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        {children}
      </div>
    </div>
  );
}
