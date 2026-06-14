import { NextRequest } from "next/server";
import { getMembers, createMember } from "@/features/owner/member/api/service";
import { apiSuccess, apiCreated, apiBadRequest, apiError, pageOf } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(0, Number(searchParams.get("page") ?? 0));
    const size = Math.max(1, Number(searchParams.get("size") ?? 10));
    const memberTypeId = searchParams.get("memberTypeId") ?? undefined;
    const status = (searchParams.get("status") ?? undefined) as "active" | "inactive" | undefined;
    const list = await getMembers({ memberTypeId, status });
    const content = list.slice(page * size, page * size + size);
    return apiSuccess(pageOf(content, page, size, list.length));
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Gagal mengambil daftar member");
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  try {
    const body = await req.json();
    if (!body.name?.trim()) return apiBadRequest("Nama member wajib diisi");
    if (!body.phone?.trim()) return apiBadRequest("Nomor telepon wajib diisi");
    if (!body.memberTypeId) return apiBadRequest("Tipe member wajib dipilih");
    const data = await createMember({
      name: body.name.trim(),
      phone: body.phone.trim(),
      email: body.email?.trim() || undefined,
      address: body.address?.trim() || undefined,
      memberTypeId: body.memberTypeId,
      status: body.status === "inactive" ? "inactive" : "active",
    });
    return apiCreated(data);
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Gagal membuat member");
  }
}
