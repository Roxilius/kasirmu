import { getPublicPakets } from "@/server/public/paket";
import { apiSuccess } from "@/shared/api/response";

export async function GET(req: Request) {
  const data = await getPublicPakets();
  return apiSuccess(data, req);
}
