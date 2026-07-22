import { NextRequest } from "next/server";
import { getMemberById, updateMember, deleteMember } from "@/features/owner/member/api/service";
import {
  apiSuccess,
  apiNoContent,
  apiBadRequest,
  apiNotFound,
  apiError,
} from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  try {
    const { id } = await params;
    const data = await getMemberById(id);
    return apiSuccess(data);
  } catch (e) {
    if (e instanceof Error && e.message.includes("tidak ditemukan")) return apiNotFound(e.message);
    return apiError(e instanceof Error ? e.message : "Gagal mengambil member");
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  try {
    const { id } = await params;
    const body = await req.json();
    if (!body.name?.trim()) return apiBadRequest("Nama member wajib diisi");
    if (!body.phone?.trim()) return apiBadRequest("Nomor telepon wajib diisi");
    if (!body.memberTypeId) return apiBadRequest("Tipe member wajib dipilih");
    const data = await updateMember(id, {
      name: body.name.trim(),
      phone: body.phone.trim(),
      email: body.email?.trim() || undefined,
      address: body.address?.trim() || undefined,
      memberTypeId: body.memberTypeId,
      status: body.status === "inactive" ? "inactive" : "active",
    });
    return apiSuccess(data);
  } catch (e) {
    if (e instanceof Error && e.message.includes("tidak ditemukan")) return apiNotFound(e.message);
    return apiError(e instanceof Error ? e.message : "Gagal mengupdate member");
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  try {
    const { id } = await params;
    await deleteMember(id);
    return apiNoContent();
  } catch (e) {
    if (e instanceof Error && e.message.includes("tidak ditemukan")) return apiNotFound(e.message);
    if (e instanceof Error && e.message.includes("piutang aktif")) return apiBadRequest(e.message);
    return apiError(e instanceof Error ? e.message : "Gagal menghapus member");
  }
}
