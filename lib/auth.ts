import "server-only";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";

// One shared editor password (ADMIN_PASSWORD). A signed cookie keeps the editor signed in for 30 days.
const COOKIE = "qp_editor";
const MAX_AGE = 60 * 60 * 24 * 30;
const secret = () => process.env.AUTH_SECRET || process.env.ADMIN_PASSWORD || "";

const sign = (value: string) => createHmac("sha256", secret()).update(value).digest("base64url");
const same = (a: string, b: string) => {
  const A = Buffer.from(a), B = Buffer.from(b);
  return A.length === B.length && timingSafeEqual(A, B);
};

export const editingEnabled = () => Boolean(process.env.ADMIN_PASSWORD);

export async function isEditor() {
  if (!editingEnabled()) return false;
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return false;
  const [exp, sig] = raw.split(".");
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  return same(sig, sign(exp));
}

export async function checkPassword(pw: string) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || !same(sign(pw), sign(real))) return false;
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: MAX_AGE, path: "/" });
  return true;
}

export async function signOutEditor() {
  (await cookies()).delete(COOKIE);
}
