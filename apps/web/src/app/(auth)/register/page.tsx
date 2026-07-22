import { RegisterForm } from "@/features/auth";

export default function RegisterPage() {
  // Mode mock BFF (API_BASE_URL kosong) → tampilkan catatan "data demo di memori".
  return <RegisterForm isMock={!process.env.API_BASE_URL} />;
}
