import type { AuthUser } from "@/types/auth";

export const founderEmail = "vermaas.henning@gmail.com";

export function normalizeAccountEmail(email: string) {
  return email.trim().toLowerCase();
}

export function isFounderEmail(email: string) {
  return normalizeAccountEmail(email) === founderEmail;
}

export function isFounderUser(user: Pick<AuthUser, "email"> | null | undefined) {
  return Boolean(user && isFounderEmail(user.email));
}

export function hasUnlimitedUsage(user: Pick<AuthUser, "email"> | null | undefined) {
  return isFounderUser(user);
}
