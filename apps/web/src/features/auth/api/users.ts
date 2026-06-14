import "server-only";
import type { PublicUser, RegisterInput, User } from "@/features/auth/types";
import { MOCK_USERS, type MockUser } from "@kasirmu/mock";
import { mockStore, setAll } from "@/server/mock-store";

/**
 * Gerbang platform (DB-SCHEMA §1.1): web hanya melihat akun role web (super_admin|owner).
 * Kasir tak punya permukaan web → disaring dari registry akun terpusat (master.accounts).
 */
const isWebAccount = (u: MockUser): u is User =>
  u.role === "SUPER_ADMIN" || u.role === "OWNER";

const store = mockStore("auth:users", () => ({ users: MOCK_USERS.filter(isWebAccount) }));
const users = store.users;

function toPublic(u: User): PublicUser {
  const { password: _password, ...rest } = u;
  void _password;
  return rest;
}

export async function findByEmail(email: string): Promise<User | null> {
  const normalized = email.trim().toLowerCase();
  return users.find((u) => u.email.toLowerCase() === normalized) ?? null;
}

export async function findById(id: string): Promise<PublicUser | null> {
  const user = users.find((u) => u.id === id);
  return user ? toPublic(user) : null;
}

export async function verifyCredentials(
  email: string,
  password: string,
): Promise<PublicUser | null> {
  const user = await findByEmail(email);
  if (!user || user.password !== password) return null;
  return toPublic(user);
}

export async function createOwnerUser(input: RegisterInput): Promise<PublicUser> {
  const id = `usr-owner-${Date.now()}`;
  const user: User = {
    id,
    name: input.name,
    email: input.email.trim().toLowerCase(),
    password: input.password,
    role: "OWNER",
    phone: input.phone,
    business: input.business,
    biz_type: input.biz_type,
    city: input.city,
    createdAt: new Date().toISOString(),
  };
  setAll(users, [...users, user]);
  return toPublic(user);
}
