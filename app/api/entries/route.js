import { entries } from "@/lib/db";
import { isAdmin, tooMany, clean, fail, publicShape } from "@/lib/server";
import { CHAPTERS, GIFTS } from "@/lib/config";

export const dynamic = "force-dynamic";
const TYPES = ["wish", "dream", "photo"];

export async function GET(req) {
  const params = new URL(req.url).searchParams;
  const type = params.get("type");
  const chapter = params.get("chapter");
  if (!TYPES.includes(type)) return fail("Loại không hợp lệ");

  const query = { type };
  if (chapter) {
    if (!Object.hasOwn(CHAPTERS, chapter)) return fail("Chương không hợp lệ");
    query.chapter = chapter;
  }
  if (!isAdmin(req)) query.private = { $ne: true };

  try {
    const list = await (await entries()).find(query).sort({ createdAt: -1 }).limit(300).toArray();
    return Response.json(list.map(publicShape));
  } catch (err) {
    console.error(err);
    return fail("Chưa kết nối được dữ liệu", 500);
  }
}

export async function POST(req) {
  if (tooMany(req)) return fail("Gửi nhanh quá, đợi một chút nhé", 429);
  const body = await req.json().catch(() => null);
  if (!body || !["wish", "dream"].includes(body.type)) return fail("Dữ liệu không hợp lệ");

  const doc = {
    type: body.type,
    name: clean(body.name, 40),
    message: clean(body.message, 300),
    createdAt: new Date(),
  };
  if (!doc.name || !doc.message) return fail("Điền tên và nội dung nhé");
  if (body.type === "wish") doc.gift = Object.hasOwn(GIFTS, body.gift) ? body.gift : "phongbao";
  else doc.private = body.private === true;

  try {
    await (await entries()).insertOne(doc);
    return Response.json(publicShape(doc), { status: 201 });
  } catch (err) {
    console.error(err);
    return fail("Chưa lưu được, thử lại nhé", 500);
  }
}
