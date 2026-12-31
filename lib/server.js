import { timingSafeEqual } from "node:crypto";

export function isAdmin(req) {
  const given = Buffer.from(req.headers.get("x-admin-key") || "");
  const key = Buffer.from(process.env.ADMIN_KEY || "");
  return key.length > 0 && given.length === key.length && timingSafeEqual(given, key);
}

// Chặn gửi dồn dập. Đếm trong bộ nhớ nên chỉ là rào sơ bộ.
// Ngưỡng để rộng vì khách ở tiệc thường dùng chung một wifi.
const hits = new Map();
export function tooMany(req, limit = 60) {
  const ip = (req.headers.get("x-forwarded-for") || "local").split(",")[0];
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > limit;
}

export const clean = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

export const fail = (message, status = 400) => Response.json({ error: message }, { status });

export const publicShape = ({ _id, key, ...rest }) => ({ id: String(_id), ...rest });
