import { NextRequest } from "next/server";
import { getMemberTypes, createMemberType } from "@/features/owner/member/api/service";
import { apiSuccess, apiCreated, apiBadRequest, apiError } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  try {
    const data = await getMemberTypes();
    return apiSuccess(data);
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Gagal mengambil tipe member");
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  try {
    const body = await req.json();
    if (!body.name?.trim()) return apiBadRequest("Nama tipe member wajib diisi");
    const data = await createMemberType({
      name: body.name.trim(),
      canCredit: Boolean(body.canCredit),
      tenorDays: body.tenorDays ? Number(body.tenorDays) : 0,
      description: body.description?.trim() || undefined,
    });
    return apiCreated(data);
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Gagal membuat tipe member");
  }
}
