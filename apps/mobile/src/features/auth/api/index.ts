import { env } from "@/src/config/env";
import { loginMock } from "./auth.mock";
import { loginHttp } from "./auth.http";

/** Switch mock|http berdasarkan env (lihat docs/architecture.md §4). */
export const authApi = {
  login: env.useMock ? loginMock : loginHttp,
};
