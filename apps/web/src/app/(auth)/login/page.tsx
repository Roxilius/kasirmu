import { LoginForm } from "@/features/auth";

export default function LoginPage() {
  // Mode mock BFF (API_BASE_URL kosong) → tampilkan kredensial demo di form.
  return <LoginForm isMock={!process.env.API_BASE_URL} />;
}
