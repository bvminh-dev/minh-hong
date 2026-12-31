import { UTApi, UTFile } from "uploadthing/server";
import { entries } from "@/lib/db";
import { isAdmin, tooMany, clean, fail, publicShape } from "@/lib/server";
import { CHAPTERS } from "@/lib/config";

const MAX_BYTES = 4 * 1024 * 1024;

export async function POST(req) {
  if (tooMany(req)) return fail("Gửi nhanh quá, đợi một chút nhé", 429);
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || typeof file === "string") return fail("Chưa có ảnh");
  if (file.size > MAX_BYTES) return fail("Ảnh lớn quá (tối đa 4MB)", 413);

  // Trình duyệt luôn gửi JPEG đã nén; kiểm tra chữ ký file để chặn file khác.
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return fail("Chỉ nhận ảnh JPEG", 415);

  // Chỉ chủ tiệc được gắn ảnh vào từng chương của cuộn truyện.
  const chapter = clean(form.get("chapter"), 20);
  if (chapter && (!isAdmin(req) || !Object.hasOwn(CHAPTERS, chapter))) return fail("Không được phép", 401);

  try {
    const col = await entries();
    const { data, error } = await new UTApi().uploadFiles(
      new UTFile([bytes], `meo-ruoc-de-${Date.now()}.jpg`, { type: "image/jpeg" })
    );
    if (error) throw new Error(error.message);

    const doc = {
      type: "photo",
      name: clean(form.get("name"), 40) || "Khách giấu tên",
      url: data.ufsUrl,
      key: data.key,
      createdAt: new Date(),
      ...(chapter && { chapter }),
    };
    await col.insertOne(doc);
    return Response.json(publicShape(doc), { status: 201 });
  } catch (err) {
    console.error(err);
    return fail("Chưa tải lên được, thử lại nhé", 500);
  }
}
