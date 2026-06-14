import type { ExpenseFormValues } from "@/features/owner/keuangan/types";
import { createExpense, getExpenses } from "@/features/owner/keuangan/api/service";
import { apiCreated, apiSuccess } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const data = await getExpenses();
  return apiSuccess(data, req);
}

export async function POST(req: Request) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  const body = (await req.json()) as ExpenseFormValues;
  const expense = await createExpense(body);
  return apiCreated(expense, req);
}
