import { NextRequest } from "next/server";
import { updateMemberType, deleteMemberType } from "@/features/owner/member/api/service";
import {
  apiSuccess,
  apiNoContent,
  apiBadRequest,
  apiNotFound,
  apiError,
} from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  try {
    const { id } = await params;
    const body = await req.json();
    if (!body.name?.trim()) return apiBadRequest("Nama tipe member wajib diisi");
    const data = await updateMemberType(id, {
      name: body.name.trim(),
      canCredit: Boolean(body.canCredit),
      tenorDays: body.tenorDays ? Number(body.tenorDays) : 0,
      description: body.description?.trim() || undefined,
    });
    return apiSuccess(data);
  } catch (e) {
    if (e instanceof Error && e.message.includes("tidak ditemukan")) return apiNotFound(e.message);
    return apiError(e instanceof Error ? e.message : "Gagal mengupdate tipe member");
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  try {
    const { id } = await params;
    await deleteMemberType(id);
    return apiNoContent();
  } catch (e) {
    if (e instanceof Error && e.message.includes("tidak ditemukan")) return apiNotFound(e.message);
    if (e instanceof Error && e.message.includes("masih digunakan"))
      return apiBadRequest(e.message);
    return apiError(e instanceof Error ? e.message : "Gagal menghapus tipe member");
  }
}
