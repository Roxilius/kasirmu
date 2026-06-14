import { NextRequest } from "next/server";
import { getDebtRecords } from "@/features/owner/debtor/api/service";
import { apiSuccess, apiError, pageOf } from "@/shared/api/response";
import { requireRole } from "@/features/auth/api/guard";

export async function GET(req: NextRequest, { params }: { params: Promise<{ memberId: string }> }) {
  const auth = await requireRole(req, "OWNER");
  if (auth instanceof Response) return auth;
  try {
    const { memberId } = await params;
    const url = new URL(req.url);
    const page = Math.max(0, Number(url.searchParams.get("page") ?? 0));
    const size = Math.max(1, Number(url.searchParams.get("size") ?? 10));
    const type = url.searchParams.get("type") ?? undefined;

    let list = await getDebtRecords(memberId);
    if (type === "debt" || type === "payment") list = list.filter((r) => r.type === type);

    const content = list.slice(page * size, page * size + size);
    return apiSuccess(pageOf(content, page, size, list.length), req);
  } catch (e) {
    return apiError(e instanceof Error ? e.message : "Gagal mengambil riwayat piutang", req);
  }
}
