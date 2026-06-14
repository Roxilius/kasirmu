import type { OtherIncomeFormValues } from "@/features/owner/keuangan/types";
import { createOtherIncome, getOtherIncomes } from "@/features/owner/keuangan/api/service";
import { apiCreated, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const data = await getOtherIncomes();
  return apiSuccess(data, req);
}

export async function POST(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const body = (await req.json()) as OtherIncomeFormValues;
  const income = await createOtherIncome(body);
  return apiCreated(income, req);
}
